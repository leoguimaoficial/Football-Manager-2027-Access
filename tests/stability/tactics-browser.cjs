const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('../companion/node_modules/playwright');
const { default: AxeBuilder } = require('../companion/node_modules/@axe-core/playwright');

const source = fs.readFileSync(require.resolve('../../FM27Access.Plugin/Server/app.js'), 'utf8');
const modules = ['core', 'ti', 'spmove'].map(name => {
  const start = source.indexOf('FM.' + name + ' = {');
  const end = source.indexOf('\n};', start);
  assert.ok(start >= 0 && end > start);
  return source.slice(start, end + 3);
});
const renderer = fs.readFileSync(require.resolve('../../FM27Access.Plugin/Server/HtmlRenderer.cs'), 'utf8');
const style = renderer.match(/button,select\{[^}]+\}/)[0];
const screen = `<!doctype html><html lang="en"><title>Tactics</title><style>${style}</style>
  <main id="fmroot">
    <button id="similar">Box Threats Extra, (1/9)</button>
    <button id="category">Box Threats, (1/9)</button>
    <select id="instruction" aria-label="Pressing" data-ti="1" data-ti-cur="0"
      data-ti-names='["Hold","Press"]' data-ti-longs='["Hold","Press"]'><option>Hold</option></select>
    <select data-spmove="1" aria-label="Move player"><option value="">Outside</option>
      <option data-h="Box Threats" value="move-id">Box Threats</option></select>
    <button id="next">Next</button>
  </main></html>`;

async function run() {
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.abort());
    await page.setContent(screen);
    await page.evaluate(() => { window.FM = {}; window.FMTOKEN = 'tactics'; });
    await page.addScriptTag({ content: modules.join('\n') });
    await page.evaluate(() => {
      window.calls = [];
      window.announcements = [];
      FM.tablepager = {};
      Object.assign(FM.core, {
        say: text => announcements.push(text),
        refresh: () => { FM.core.fetchSeq++; FM.spmove.afterRefresh(); },
        command: (url, result, failed) => calls.push({url, result, failed})
      });
      document.addEventListener('keydown', e => FM.ti.key(e) || FM.spmove.key(e));
      document.addEventListener('focusout', e => {
        const s = e.target;
        if (FM.ti.is(s) && FM.ti.committing?.id !== s.id && s.hasAttribute('data-loaded')) FM.ti.restore(s);
        if (FM.spmove.is(s) && FM.spmove.committing !== s) FM.spmove.reset(s);
      });
    });
    const keyboard = page.keyboard;
    await page.locator('#instruction').focus();
    await keyboard.down('Enter');
    await keyboard.down('Enter');
    await keyboard.up('Enter');
    assert.equal(await page.evaluate(() => calls.length), 0, 'Holding Enter must not commit the preview');
    assert.equal(await page.locator('#instruction').getAttribute('data-loaded'), '1');
    await page.evaluate(() => FM.core.refreshOrDefer(true));
    await keyboard.press('Escape');
    assert.deepEqual(await page.evaluate(() => [FM.core.dd, FM.core.ddpend, FM.core.fetchSeq]), [null, false, 1]);
    await keyboard.press('Enter');
    await page.evaluate(() => FM.core.refreshOrDefer(true));
    await page.locator('#next').focus();
    assert.deepEqual(await page.evaluate(() => [FM.core.dd, FM.core.ddpend, FM.core.fetchSeq]), [null, false, 2]);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'next');
    for (const kind of ['instruction', 'move']) {
      const outcomes = ['success', 'refused', 'navigation'];
      if (kind === 'instruction') outcomes.push('moved-success', 'moved-refused');
      if (kind === 'move') outcomes.push('moved-success');
      for (const outcome of outcomes) {
        await page.evaluate(screen => {
          document.querySelector('main').replaceChildren(...new DOMParser().parseFromString(screen, 'text/html').querySelector('main').children);
          FM.core.abandonInteractionForScreenChange();
          FMTOKEN = 'tactics';
          calls.length = announcements.length = 0;
        }, screen);
        const select = page.getByRole('combobox', {name: kind === 'instruction' ? 'Pressing' : 'Move player'});
        await select.focus();
        if (kind === 'instruction') await keyboard.press('Enter');
        await keyboard.press('ArrowDown');
        assert.equal(await select.evaluate(s => s.selectedIndex), 1);
        await keyboard.down('Enter');
        await keyboard.down('Enter');
        await keyboard.up('Enter');
        await keyboard.press('Enter');
        await keyboard.press('Escape');
        assert.equal(await page.evaluate(() => calls.length), 1);
        if (outcome === 'navigation') {
          await page.evaluate(() => {
            FMTOKEN = 'new';
            FM.core.abandonInteractionForScreenChange();
            document.getElementById('next').focus();
          });
        }
        if (outcome.startsWith('moved-')) await page.locator('#next').focus();
        await page.evaluate(({kind, outcome}) => {
          const reply = outcome.endsWith('refused') ? 'Unavailable' : kind === 'instruction' ? 'ok' : 'Moved player to Box Threats';
          calls[0].result(reply);
        }, {kind, outcome});
        const focus = await page.evaluate(() => document.activeElement.id);
        const expected = outcome === 'navigation' || outcome.startsWith('moved-') ? 'next'
          : kind === 'instruction' ? 'instruction' : outcome === 'success' ? 'category' : '';
        assert.equal(focus, expected, kind + ' ' + outcome);
        if (outcome.endsWith('refused')) assert.equal(await select.evaluate(s => s.selectedIndex), 0);
        const audit = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
        assert.deepEqual(audit.violations.map(item => item.id), []);
        console.log(kind, outcome, 'one request', focus);
      }
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
