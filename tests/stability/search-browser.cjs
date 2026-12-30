const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('../companion/node_modules/playwright');
const { default: AxeBuilder } = require('../companion/node_modules/@axe-core/playwright');

const source = fs.readFileSync(require.resolve('../../FM27Access.Plugin/Server/app.js'), 'utf8');
const modules = ['core', 'dropdown', 'player', 'search'].map(name => {
  const start = source.indexOf('FM.' + name + ' = {');
  const end = source.indexOf('\n};', start);
  assert.ok(start >= 0 && end > start);
  return source.slice(start, end + 3);
});
const pageMarkup = `<!doctype html><html lang="en"><title>Search</title>
  <main id="fmroot"><p><input role="combobox" id="picker" data-sdd="1" aria-expanded="false"
    aria-autocomplete="list" aria-controls="picker-lb" aria-label="City">
    <ul role="listbox" id="picker-lb" data-sdd-lb hidden></ul></p>
    <p><input role="combobox" id="country" data-sdd="1" aria-expanded="false"
      aria-autocomplete="list" aria-controls="country-lb" aria-label="Country">
      <ul role="listbox" id="country-lb" data-sdd-lb hidden></ul></p>
    <button id="next" style="min-height:24px">Next</button></main></html>`;

async function run() {
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.abort());
    await page.setContent(pageMarkup);
    await page.evaluate(() => { window.FM = {}; window.FMTOKEN = 'profile'; });
    await page.addScriptTag({ content: modules.join('\n') });
    await page.evaluate(() => {
      window.calls = [];
      window.speech = [];
      window.reads = [];
      FM.tablepager = {};
      FM.dialog = { rememberOrigin() {} };
      Object.assign(FM.core, {
        rememberRow() {}, clog() {}, say: text => speech.push(text), refresh: hard => reads.push(hard)
      });
      window.fetch = url => new Promise((resolve, reject) => calls.push({
        url, reject, reply: text => resolve({ok: true, text: () => text})
      }));
      document.addEventListener('keydown', FM.search.key);
      document.addEventListener('input', e => FM.search.onInput(e.target));
      document.addEventListener('focusout', e => { if (FM.search.is(e.target)) FM.search.cancel(e.target); });
    });
    const input = page.getByRole('combobox', {name:'City'});
    const reply = async (index, text) => {
      await page.waitForFunction(index => calls.length > index, index, {timeout: 2000});
      await page.evaluate(({index,text}) => calls[index].reply(text), {index, text});
    };
    await input.fill('Por');
    await page.keyboard.press('ArrowDown');
    await reply(0, '');
    await page.waitForFunction(() => calls.length === 2);
    await input.fill('Sã');
    await page.keyboard.press('ArrowDown');
    await reply(1, '<li role="option" data-index="0">Porto</li>');
    await page.waitForFunction(() => calls.length === 3);
    assert.equal(await page.getByRole('option').count(), 0);
    await reply(2, '<li role="option" data-index="0">São Paulo</li><li role="option" data-index="1">São Luís</li>');
    await page.waitForFunction(() => document.activeElement.getAttribute('aria-activedescendant') === 'picker-lb-o0');
    await page.keyboard.press('ArrowDown');
    assert.equal(await input.getAttribute('aria-activedescendant'), 'picker-lb-o1');
    assert.equal(await input.getAttribute('aria-expanded'), 'true');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'picker');
    const audit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    assert.deepEqual(audit.violations.map(item => item.id), []);
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await reply(3, 'São Luís selected');
    await page.waitForFunction(() => !FM.search.committing);
    assert.equal(await input.inputValue(), 'São Luís');
    assert.equal(await input.getAttribute('aria-expanded'), 'false');
    assert.equal(await input.getAttribute('aria-activedescendant'), null);
    assert.equal(await page.evaluate(() => calls.length), 4);
    assert.deepEqual(await page.evaluate(() => speech), ['São Luís selected']);
    assert.match(await page.evaluate(() => calls[3].url), /select\?index=1/);
    await input.fill('Lis');
    await page.keyboard.down('Enter');
    await reply(4, '');
    await reply(5, '<li role="option" data-index="0">Lisboa</li>');
    await page.waitForFunction(() => document.activeElement.getAttribute('aria-activedescendant') === 'picker-lb-o0');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    assert.equal(await page.evaluate(() => calls.length), 6);
    await page.keyboard.press('Enter');
    await reply(6, 'Lisboa selected');
    await page.waitForFunction(() => !FM.search.committing);
    assert.equal(await input.inputValue(), 'Lisboa');
    await input.fill('Port');
    await page.keyboard.press('ArrowDown');
    await reply(7, '');
    await page.waitForFunction(() => calls.length === 9);
    const before = await page.evaluate(() => [speech.length, reads.length]);
    await input.fill('Rio');
    await page.keyboard.press('ArrowDown');
    await page.evaluate(() => calls[8].reject(Error('Lost old filter reply')));
    await reply(9, 'Search closed.');
    await reply(10, '');
    await reply(11, '<li role="option" data-index="0">Rio</li>');
    await page.waitForFunction(() => document.activeElement.getAttribute('aria-activedescendant') === 'picker-lb-o0');
    assert.deepEqual(await page.evaluate(() => [speech.length, reads.length]), before);
    assert.equal(await page.getByRole('option').innerText(), 'Rio');
    assert.equal(await page.evaluate(() => FM.core.dd), 'picker');
    await input.fill('Braga');
    await page.keyboard.press('ArrowDown');
    await page.waitForFunction(() => calls.length === 13);
    await page.locator('#next').focus();
    await page.evaluate(() => calls[12].reject(Error('Lost filter during blur')));
    await reply(13, 'Search closed.');
    await page.waitForFunction(() => !FM.search.closing || calls.length > 14);
    assert.equal(await page.evaluate(() => calls.length), 14);
    assert.equal(await page.evaluate(() => FM.core.dd), null);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'next');
    await input.fill('Lima');
    await page.keyboard.press('ArrowDown');
    await reply(14, '');
    await page.waitForFunction(() => calls.length === 16);
    const country = page.getByRole('combobox', {name:'Country'});
    await country.fill('Bra');
    await page.keyboard.press('ArrowDown');
    await reply(15, '<li role="option" data-index="0">Lima</li>');
    await reply(16, 'Search closed.');
    await reply(17, '');
    await reply(18, '<li role="option" data-index="0">Brazil</li>');
    await page.waitForFunction(() => document.activeElement.getAttribute('aria-activedescendant') === 'country-lb-o0');
    assert.deepEqual(await page.getByRole('option').allTextContents(), ['Brazil']);
    assert.equal(await page.evaluate(() => FM.core.dd), 'country');
    assert.equal(await input.getAttribute('aria-expanded'), 'false');
    assert.equal(await country.getAttribute('aria-expanded'), 'true');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => calls.length === 20);
    await page.evaluate(() => calls[19].reject(Error('Lost current selection reply')));
    await reply(20, 'Search closed.');
    await page.waitForFunction(() => !FM.search.committing);
    assert.equal(await page.evaluate(() => calls.length), 21);
    assert.equal(await page.evaluate(() => FM.core.dd), null);
    assert.equal(await page.evaluate(() => speech.at(-1)), 'The action could not be confirmed. Check the current game state before trying again.');
    assert.equal(await page.evaluate(() => reads.at(-1)), true);
    await input.fill('Madrid');
    await page.keyboard.press('ArrowDown');
    await reply(21, '');
    await reply(22, '<li role="option" data-index="0">Madrid</li>');
    await page.waitForFunction(() => document.activeElement.getAttribute('aria-activedescendant') === 'picker-lb-o0');
    await page.keyboard.press('Escape');
    await reply(23, 'Search closed.');
    await page.waitForFunction(() => !FM.search.closing);
    assert.equal(await input.inputValue(), 'Madrid');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => calls.length), 25);
    await reply(24, '');
    await reply(25, '<li role="option" data-index="0">Madrid</li>');
    await page.waitForFunction(() => document.activeElement.getAttribute('aria-activedescendant') === 'picker-lb-o0');
    assert.equal(await input.getAttribute('aria-expanded'), 'true');
    assert.equal(await page.evaluate(() => calls.filter(r => r.url.includes('/select?')).length), 3);
    await input.fill('Missing');
    await page.keyboard.press('Enter');
    await reply(26, 'No results for Missing');
    await page.waitForFunction(() => !FM.search.filtering);
    assert.equal(await input.getAttribute('data-search-query'), 'Missing');
    assert.equal(await input.getAttribute('aria-expanded'), 'false');
    assert.equal(await input.getAttribute('aria-activedescendant'), null);
    await page.keyboard.press('Escape');
    await reply(27, 'Search closed.');
    await page.waitForFunction(() => !FM.search.closing);
    assert.equal(await input.getAttribute('data-search-query'), null);
    assert.equal(await input.inputValue(), 'Missing');
    await input.fill('Old');
    await page.keyboard.press('ArrowDown');
    await reply(28, '');
    await page.waitForFunction(() => calls.length === 30);
    await page.evaluate(() => {
      FM.core.abandonInteractionForScreenChange();
      FMTOKEN = 'elsewhere';
      FM.core.screenEventRevision++;
      const main = document.querySelector('#fmroot');
      main.replaceChildren(...main.cloneNode(true).childNodes);
      FM.core.abandonInteractionForScreenChange();
      FMTOKEN = 'profile';
      FM.core.screenEventRevision++;
    });
    await input.fill('New');
    await page.keyboard.press('ArrowDown');
    await page.evaluate(() => calls[29].reject(Error('Previous visit failed')));
    await page.waitForFunction(() => calls.length === 31);
    assert.match(await page.evaluate(() => calls[30].url), /^\/searchdropdown\/open\?id=picker/);
    await reply(30, '');
    await reply(31, '<li role="option" data-index="0">New</li>');
    await page.waitForFunction(() => !FM.search.filtering);
    assert.equal(await page.getByRole('option').innerText(), 'New');
    assert.equal(await page.evaluate(() => FM.core.dd), 'picker');
    await input.fill('Another');
    await page.keyboard.press('ArrowDown');
    await page.waitForFunction(() => calls.length === 33);
    await page.keyboard.press('Escape');
    await page.evaluate(() => {
      FM.core.abandonInteractionForScreenChange();
      FM.core.screenEventRevision += 2;
    });
    await reply(32, '<li role="option" data-index="0">Another</li>');
    await page.evaluate(() => FM.search.tail);
    assert.equal(await page.evaluate(() => calls.length), 33);
    assert.equal(await page.getByRole('option').count(), 0);
    assert.equal(await page.evaluate(() => FM.core.dd), null);
    await input.fill('Coim');
    await page.keyboard.press('ArrowDown');
    await reply(33, '');
    await reply(34, '<li role="option" data-index="0">Coimbra</li>');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => calls.length === 36);
    await country.fill('Por');
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.evaluate(() => calls.length), 36);
    await reply(35, 'Coimbra selected');
    await page.waitForFunction(() => !FM.search.committing);
    assert.equal(await input.inputValue(), 'Coimbra');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'country');
    assert.match(await page.evaluate(() => calls[36]?.url || ''), /^\/searchdropdown\/open\?id=country/);
    await reply(36, '');
    await reply(37, '<li role="option" data-index="0">Portugal</li>');
    assert.equal(await country.getAttribute('aria-activedescendant'), 'country-lb-o0');
    assert.equal(await page.getByRole('option').innerText(), 'Portugal');
    await page.keyboard.press('Escape');
    await reply(38, 'Search closed.');
    await page.waitForFunction(() => !FM.search.closing);
    for (const cancel of ['Escape', 'Tab']) {
      const start = await page.evaluate(() => calls.length);
      await input.fill('Rio');
      await page.keyboard.press('ArrowDown');
      await reply(start, '');
      await reply(start + 1, '<li role="option" data-index="0">Rio</li>');
      await page.keyboard.press('Enter');
      await country.fill('Arg');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press(cancel);
      await reply(start + 2, 'Rio selected');
      await page.waitForFunction(() => !FM.search.committing);
      assert.equal(await page.evaluate(() => calls.length), start + 3);
      assert.equal(await page.evaluate(() => FM.core.dd), null);
      assert.equal(await page.evaluate(() => FM.search.timer), null);
    }
    assert.deepEqual(errors, []);
    console.log('PASS: stale response, Unicode, active descendant, single selection, focus and axe');
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
