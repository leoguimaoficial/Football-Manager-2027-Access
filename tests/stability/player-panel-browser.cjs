const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('../companion/node_modules/playwright');
const { default: AxeBuilder } = require('../companion/node_modules/@axe-core/playwright');

const source = fs.readFileSync(require.resolve('../../FM27Access.Plugin/Server/app.js'), 'utf8');
const renderer = fs.readFileSync(require.resolve('../../FM27Access.Plugin/Server/HtmlRenderer.cs'), 'utf8');
const controlStyle = renderer.match(/button,select\{[^}]+\}/)[0];
const modules = ['core', 'dropdown', 'player'].map(name => {
  const start = source.indexOf('FM.' + name + ' = {');
  const end = source.indexOf('\n};', start);
  assert.ok(start >= 0 && end > start);
  return source.slice(start, end + 3);
});

async function run() {
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.abort());
    for (const scenario of ['confirmed', 'lost', 'navigation', 'moved-focus', 'refused', 'moved-confirmed']) {
      await page.setContent(`<!doctype html><html lang="en"><title>Player panel</title>
        <style>${controlStyle}</style>
        <main><button id="card" aria-expanded="true">Player</button>
        <div id="card-panel" class="fm-player-panel">
        <select aria-label="Role" data-player-sub data-loaded><option value="1">Role</option></select>
        </div><button id="next">Next player</button></main></html>`);
      await page.evaluate(() => {
        window.FM = {};
        window.FMTOKEN = '42';
      });
      await page.addScriptTag({ content: modules.join('\n') });
      await page.evaluate(() => {
        window.calls = [];
        window.speech = [];
        window.refreshes = 0;
        window.fetch = url => new Promise((resolve, reject) => calls.push({
          url, reject, reply: text => resolve({ ok: true, text: () => text })
        }));
        FM.dialog = { rememberOrigin() {} };
        FM.tablepager = {};
        Object.assign(FM.core, {
          dd: 'card', player: 'card', rememberRow() {}, rememberNativeAction() {},
          say: text => speech.push(text), clog() {}, refresh: () => refreshes++
        });
      });
      await page.getByRole('combobox').focus();
      await page.evaluate(async () => {
        FM.dropdown.resolve(document.activeElement);
        calls[0].reply('Role selected');
        await FM.dropdown.committing.promise;
      });
      if (['navigation', 'moved-focus', 'moved-confirmed'].includes(scenario)) await page.locator('#next').focus();
      await page.evaluate(scenario => {
        if (scenario === 'navigation') {
          FMTOKEN = '43';
          FM.core.abandonInteractionForScreenChange();
          document.getElementById('card-panel').replaceChildren();
        }
        if (scenario === 'confirmed' || scenario === 'moved-confirmed') calls[1].reply('<p>Role</p>');
        else if (scenario === 'refused') calls[1].reply('Menu unavailable');
        else calls[1].reject(Error('Lost response'));
      }, scenario);
      const result = await page.evaluate(() => ({
        focus: document.activeElement.id, speech, urls: calls.map(call => call.url),
        expanded: document.getElementById('card').getAttribute('aria-expanded'),
        menu: document.getElementById('card-panel').textContent.trim()
      }));
      const lost = scenario === 'lost' || scenario === 'moved-focus';
      assert.equal(result.focus, ['confirmed', 'lost', 'refused'].includes(scenario) ? 'card' : 'next');
      assert.equal(result.urls.filter(url => url.startsWith('/dropdown/select')).length, 1);
      assert.equal(result.urls.length, lost ? 3 : 2);
      assert.equal(result.menu, ['confirmed', 'moved-confirmed'].includes(scenario) ? 'Role' : '');
      if (scenario === 'refused') {
        assert.equal(result.expanded, 'false');
        assert.equal(result.speech.at(-1), 'Menu unavailable');
        assert.equal(await page.evaluate(() => refreshes), 1);
      }
      if (lost) {
        assert.equal(result.expanded, 'false');
        assert.equal(result.speech.at(-1), 'The player menu could not be confirmed.');
        await page.evaluate(() => calls[2].reply(''));
        assert.equal(await page.evaluate(() => refreshes), 1);
      }
      const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      assert.deepEqual(audit.violations.map(item => item.id), []);
      console.log(scenario, result.focus, result.urls.length);
    }
    await page.evaluate(() => {
      FM.player.collapse('card');
      FM.core.abandonInteractionForScreenChange();
      FMTOKEN = '43';
      FM.core.player = FM.core.dd = 'card';
      document.getElementById('card-panel').innerHTML = '<p>New role</p>';
      document.getElementById('next').focus();
      calls.at(-1).reply('');
    });
    assert.equal(await page.locator('#card-panel').innerText(), 'New role');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'next');
    assert.equal(await page.evaluate(() => FM.core.dd), 'card');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
