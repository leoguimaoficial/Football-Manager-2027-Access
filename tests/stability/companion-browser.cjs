const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('../companion/node_modules/playwright');
const { default: AxeBuilder } = require('../companion/node_modules/@axe-core/playwright');

const root = '../../FM27Access.Plugin/Server/';
const read = name => fs.readFileSync(require.resolve(root + name), 'utf8');
const client = read('app.js');
const morph = read('idiomorph.min.js');
const style = read('HtmlRenderer.cs').match(/button,select\{[^}]+\}/)[0];
const inbox = `<main><h1>Inbox</h1><button id="open" type="button" onclick="act('open')">Open</button>
  <button id="next" type="button">Next</button><input id="query" aria-label="Search"></main>`;
const modal = `<main><section role="dialog" aria-modal="true" data-fm-native-dialog="confirm" aria-labelledby="title">
  <h2 id="title">Confirm</h2><button id="yes" type="button">Yes</button>
  <button id="no" type="button">No</button></section></main>`;

async function run() {
  const browser = await chromium.launch({headless:true});
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.abort());
    await page.setContent(`<!doctype html><html lang="en" data-fm-development="false"><title>Inbox</title>
      <style>${style}</style><p id="fmlive" aria-live="polite"></p><div id="fmroot">${inbox}</div></html>`);
    await page.evaluate(() => {
      window.FMTOKEN = 'inbox';
      window.FM_CAPABILITIES = { matchAudio:false };
      window.requests = [];
      window.EventSource = class extends EventTarget {
        constructor(url) { super(); this.url = url; }
      };
      window.fetch = (url, options) => new Promise((resolve, reject) => {
        requests.push({ url, method:options.method, reject, reply: (body, headers={}) => resolve({
          ok:true, headers:new Headers(headers), text:async () => body
        }) });
      });
    });
    await page.addScriptTag({content:morph});
    await page.addScriptTag({content:client});
    assert.deepEqual(errors, []);
    assert.equal(await page.evaluate(() => FMES.url), '/events');
    const stream = (type, data) => page.evaluate(({type,data}) =>
      FMES.dispatchEvent(new MessageEvent(type, {data})), {type,data});
    const reply = async (path, text, headers) => {
      await page.waitForFunction(path => requests.some(r => r.url.startsWith(path) && !r.finished), path, {timeout:3000});
      await page.evaluate(({path,text,headers}) => {
        const item = requests.find(r => r.url.startsWith(path) && !r.finished);
        item.finished = true;
        item.reply(text,headers);
      }, {path,text,headers});
    };
    const focus = () => page.evaluate(() => document.activeElement.id);
    async function body(html, token) {
      await reply('/body', html, {'X-FM-Token':token,'X-FM-History-Index':'4','X-FM-Language':'en'});
      await page.waitForFunction(() => !FM.core.refreshing, null, {timeout:3000});
    }
    await stream('open', '');
    await stream('screen', 'inbox');
    await body(inbox, 'inbox');
    await page.locator('#open').focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await reply('/activate', 'Activated Open');
    await body(modal, 'confirm');
    assert.equal(await focus(), 'title');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await focus(), 'no');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'yes');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'no');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'yes');
    const dialogAudit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    assert.deepEqual(dialogAudit.violations.map(item => item.id), []);
    await stream('screen','inbox');
    await body(inbox,'inbox');
    assert.equal(await focus(),'open');
    await page.locator('#query').fill('São Paulo');
    await stream('values', JSON.stringify({query:'old text'}));
    assert.equal(await page.locator('#query').inputValue(), 'São Paulo');
    assert.equal(await focus(),'query');
    await page.keyboard.press('Alt+1');
    await page.keyboard.press('Alt+1');
    await page.waitForFunction(() => requests.filter(r => r.url.startsWith('/matchchord')).length === 2);
    await reply('/matchchord?digit=1&taps=2', 'Detailed ratings');
    await reply('/matchchord?digit=1&taps=1', 'Earlier ratings');
    const spoken = await page.evaluate(() => requests.filter(r => r.url.startsWith('/speak'))
      .map(r => new URL(r.url, 'http://localhost').searchParams.get('text')));
    assert.deepEqual(spoken, ['Detailed ratings']);
    await reply('/speak', '');
    await page.keyboard.press('Alt+i');
    await page.keyboard.press('Alt+i');
    await page.waitForFunction(() => requests.filter(r => r.url.startsWith('/describe')).length === 2);
    await page.evaluate(() => {
      const descriptions = requests.filter(r => r.url.startsWith('/describe'));
      descriptions[1].reply('Current description');
    });
    await reply('/speak', '');
    await page.evaluate(() => requests.find(r => r.url.startsWith('/describe')).reject(Error('Old reply failed')));
    const speech = await page.evaluate(() => requests.filter(r => r.url.startsWith('/speak'))
      .map(r => new URL(r.url, 'http://localhost').searchParams.get('text')));
    assert.deepEqual(speech, ['Detailed ratings', 'Current description']);
    await page.keyboard.press('Alt+i');
    await page.waitForFunction(() => requests.filter(r => r.url.startsWith('/describe')).length === 3);
    await page.evaluate(() => requests.filter(r => r.url.startsWith('/describe')).at(-1).reply('Another description'));
    await page.waitForFunction(() => requests.filter(r => r.url.startsWith('/speak')).length === 3);
    await page.evaluate(() => requests.filter(r => r.url.startsWith('/speak')).at(-1).reject(Error('Speech unavailable')));
    await page.locator('#fm_speech_notice').waitFor({timeout:2000});
    assert.equal(await focus(), 'query');
    assert.equal(await page.locator('#fm_speech_notice').innerText(), 'Speech could not be confirmed.');
    await page.keyboard.press('Alt+i');
    await page.waitForFunction(() => requests.filter(r => r.url.startsWith('/describe')).length === 4);
    await page.evaluate(() => requests.filter(r => r.url.startsWith('/describe')).at(-1).reply('Recovered'));
    await page.waitForFunction(() => requests.filter(r => r.url.startsWith('/speak')).length === 4);
    await page.evaluate(() => requests.filter(r => r.url.startsWith('/speak')).at(-1).reply(''));
    await page.locator('#fm_speech_notice').waitFor({state:'detached',timeout:2000});
    await page.keyboard.press('Alt+p');
    await stream('screen', 'other');
    await body('<main><h1>Other</h1><select id="open" data-dd="1" aria-label="Other"><option>Item</option></select></main>', 'other');
    await reply('/matchchord?digit=p', 'dropdown:open');
    assert.equal(await page.evaluate(() => requests.some(r => r.url.startsWith('/dropdown/open'))), false);
    const controls = (at, checked, caption) => `<main><h1>Controls</h1>
      <input id="row" type="checkbox" aria-label="Select" data-fm-value-at="${at}" ${checked ? 'checked' : ''}>
      <button id="continue" type="button" data-fm-continue data-fm-value-at="${at}"
        data-fm-command-context="${caption}" ${checked ? 'disabled' : ''}>${caption}</button></main>`;
    for (const hard of [false, true]) {
      await page.evaluate(hard => FM.core.refresh(hard), hard);
      await body(controls(12, true, 'Processing'), 'old');
      await page.evaluate(hard => FM.core.refresh(hard), hard);
      await body(controls(11, false, 'Continue'), 'new');
      assert.equal(await page.locator('#row').isChecked(), false);
      assert.equal(await page.locator('#continue').innerText(), 'Continue');
      assert.equal(await page.locator('#continue').isEnabled(), true);
    }
    const requests = await page.evaluate(() => window.requests.map(r => [r.url,r.method]));
    assert.equal(requests.filter(([url]) => url.startsWith('/activate')).length, 1);
    assert.ok(requests.every(([url]) => !url.startsWith('/rendered/report')));
    assert.deepEqual(errors, []);
    console.log('PASS: full client, single activation, modal keyboard trap, exact return, focused edit and axe');
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode=1; });
