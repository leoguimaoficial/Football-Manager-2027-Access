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
    const input = page.getByRole('combobox');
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
    assert.deepEqual(errors, []);
    console.log('PASS: stale response, Unicode, active descendant, single selection, focus and axe');
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
