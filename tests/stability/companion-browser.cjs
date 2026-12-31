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
    const stream = (type, data, lastEventId = '') => page.evaluate(({type,data,lastEventId}) =>
      FMES.dispatchEvent(new MessageEvent(type, {data, lastEventId})), {type,data,lastEventId});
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
      await reply('/body', html, {'X-FM-Token':encodeURIComponent(token),'X-FM-History-Index':'4','X-FM-Language':'en'});
      await page.waitForFunction(() => !FM.core.refreshing, null, {timeout:3000});
    }
    await stream('open', '');
    await stream('screen', 'inbox');
    await body(inbox, 'inbox');
    // The page shell stays in place. Repeated bodies should change its
    // language only when a new language actually arrives.
    await page.evaluate(() => {
      window.languages = [];
      const observer = new MutationObserver(records => {
        for (const record of records) languages.push(record.oldValue);
      });
      observer.observe(document.documentElement, {attributeFilter:['lang'], attributeOldValue:true});
    });
    for (const [language, expected, writes] of [
      ['en', 'en', 0], ['pt', 'pt', 1], ['pt', 'pt', 1], [null, 'pt', 1],
      ['pt-BR', 'pt-BR', 2], ['pt-BR', 'pt-BR', 2], ['en', 'en', 3]
    ]) {
      await page.evaluate(() => FM.core.refresh());
      const headers = {'X-FM-Token':'inbox', 'X-FM-History-Index':'4'};
      if (language !== null) headers['X-FM-Language'] = language;
      await reply('/body', inbox, headers);
      await page.waitForFunction(() => !FM.core.refreshing);
      const state = await page.evaluate(() => [document.documentElement.lang, languages.length]);
      assert.deepEqual(state, [expected, writes], 'Language changes for ' + language);
    }
    assert.deepEqual(await page.evaluate(() => languages), ['en','pt','pt-BR']);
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
    const settings = `<main><h1>Sound</h1>
      <p><label for="fmsnd_master">Master</label><input type="range" id="fmsnd_master"
        min="0" max="100" step="5" value="100" aria-valuetext="100 percent"
        oninput="FM.soundsettings.setLevel('master', this)"></p>
      <p><label><input type="checkbox" id="fmsnd_pressureon"
        onchange="FM.soundsettings.setToggle('pressureon', this)">Pressure</label></p></main>`;
    await stream('screen', 'sound');
    await body(settings, 'sound');
    await page.locator('#fmsnd_master').press('ArrowLeft');
    await page.locator('#fmsnd_pressureon').press('Space');
    await page.waitForFunction(() => requests.some(r => r.url.startsWith('/soundsetting?key=master')));
    await page.evaluate(() => { window.readSettings = FM.soundsettings.load(); });
    await reply('/soundsettings', JSON.stringify({master:100, pressureon:false, events:60}));
    await page.evaluate(() => window.readSettings);
    assert.deepEqual(await page.evaluate(() => [FM.soundsettings.levels.master,
      FM.soundsettings.pressureon, FM.soundsettings.levels.events]), [95, true, 60]);
    for (const hard of [false, true]) {
      await page.evaluate(hard => FM.core.refresh(hard), hard);
      await body(settings, 'sound');
      assert.equal(await page.locator('#fmsnd_master').inputValue(), '95');
      assert.equal(await page.locator('#fmsnd_master').getAttribute('aria-valuetext'), '95 percent');
      assert.equal(await page.locator('#fmsnd_pressureon').isChecked(), true);
    }
    await reply('/soundsetting?key=master&value=95', 'ok');
    await page.evaluate(() => FM.core.refresh(false, true));
    await reply('/soundsetting?key=pressureon&value=1', 'The sound setting applies to this session, but could not be saved for the next session.');
    await page.locator('#fmsnd_save_notice').waitFor({timeout:2000});
    await reply('/speak', '');
    await body(settings, 'sound');
    const warning = 'The sound setting applies to this session, but could not be saved for the next session.';
    const warningAfterBody = await page.locator('#fmsnd_save_notice').allTextContents();
    await page.locator('#fmsnd_master').press('ArrowLeft');
    const write = '/soundsetting?key=master&value=90';
    await page.waitForFunction(path => requests.some(r => r.url === path), write);
    await page.evaluate(() => FM.core.refresh(true));
    await reply(write, 'ok');
    const oldSettings = settings.replace('<h1>Sound</h1>', '<h1>Sound</h1><p id="fmsnd_save_notice">' + warning + '</p>');
    await body(oldSettings, 'sound');
    assert.deepEqual([warningAfterBody, await page.locator('#fmsnd_save_notice').count()], [[warning], 0]);
    assert.equal(await focus(), 'fmsnd_master');
    // A later authoritative read can still report a new persistence failure.
    await page.evaluate(() => FM.core.refresh(false, true));
    await body(oldSettings, 'sound');
    assert.deepEqual(await page.locator('#fmsnd_save_notice').allTextContents(), [warning]);
    assert.equal(await focus(), 'fmsnd_master');
    await page.evaluate(() => FM.core.refresh(false));
    await body(inbox, 'inbox');
    await page.evaluate(() => FM.core.refresh(false));
    await body(settings, 'sound');
    assert.equal(await page.locator('#fmsnd_pressureon').isChecked(), true);
    assert.equal(await page.locator('#fmsnd_master').inputValue(), '90');
    // All requests go to the in-memory transport. No game or save file is involved.
    await page.keyboard.down('Alt');
    await page.keyboard.down('s');
    await page.keyboard.down('s');
    await page.keyboard.down('s');
    await page.keyboard.up('s');
    await page.keyboard.up('Alt');
    const saveCount = () => page.evaluate(() => requests.filter(r => r.url === '/save').length);
    assert.equal(await saveCount(), 1);
    await page.keyboard.press('Alt+s');
    assert.equal(await saveCount(), 1);
    await reply('/save', 'Saving');
    await reply('/speak', '');
    await page.keyboard.press('Alt+s');
    assert.equal(await saveCount(), 2);
    await page.evaluate(() => requests.find(r => r.url === '/save' && !r.finished).reject(Error('Lost reply')));
    await reply('/speak', '');
    await body(settings, 'sound');
    assert.equal(await saveCount(), 2);
    await page.keyboard.press('Alt+s');
    assert.equal(await saveCount(), 3);
    await reply('/save', 'saving not available right now');
    await reply('/speak', '');
    const navigator = `<main><h1>Navigator</h1>
      <p><input id="fmnavq" type="text" data-nav="1" data-home="page" aria-label="Search"
        aria-controls="fmnav-tree" oninput="FM.navigator.filter(this)" autocomplete="off"></p>
      <ul role="tree" id="fmnav-tree" aria-label="Destinations">
        <li role="treeitem" id="fmnav-t0" tabindex="0" aria-level="1" data-uid="1" data-filter="squad">Squad</li>
        <li role="treeitem" id="fmnav-t1" tabindex="-1" aria-level="1" data-uid="2" data-filter="inbox">Inbox</li>
      </ul></main>`;
    await stream('screen', 'navigator');
    await body(navigator, 'navigator');
    await page.locator('#fmnav-t0').press('z');
    assert.equal(await page.locator('#fmnavq').inputValue(), 'z');
    assert.deepEqual(await page.evaluate(() => FM.navigator.treeItems().map(item => item.id)), []);
    assert.equal(await focus(), 'fmnavq');
    await reply('/speak?text=No%20matches', '');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#fmnavq').inputValue(), '');
    await page.keyboard.press('ArrowDown');
    assert.equal(await focus(), 'fmnav-t0');
    await page.keyboard.press('i');
    assert.equal(await focus(), 'fmnav-t1');
    await page.keyboard.press('Escape');
    assert.equal(await focus(), 'fmnav-t1');
    const speechCount = () => page.evaluate(() => requests.filter(r => r.url.startsWith('/speak')).length);
    const beforeSearch = await speechCount();
    await page.keyboard.press('z');
    await stream('screen', 'inbox');
    await body(inbox, 'inbox');
    await page.waitForFunction(() => FM.navigator.sayTimer === null, null, {timeout:2000});
    assert.equal(await speechCount(), beforeSearch);
    await stream('screen', 'navigator');
    await body(navigator, 'navigator');
    await page.locator('#fmnavq').press('Escape');
    await page.locator('#fmnav-t0').focus();
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await page.keyboard.press('Enter');
    const navigations = () => page.evaluate(() => requests.filter(r => r.url.startsWith('/navigator/go')).map(r => r.url));
    assert.deepEqual(await navigations(), ['/navigator/go?uid=1']);
    await reply('/navigator/go?uid=1', 'Not found');
    await reply('/speak', '');
    await body(navigator, 'navigator');
    await page.locator('#fmnavq').fill('inbox');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    assert.deepEqual(await navigations(), ['/navigator/go?uid=1','/navigator/go?uid=2']);
    await reply('/navigator/go?uid=2', 'Opening Inbox');
    await body(inbox, 'inbox');
    await stream('screen', 'navigator');
    await body(navigator, 'navigator');
    await page.locator('#fmnav-t1').press('Enter');
    await page.evaluate(() => requests.find(r => r.url.startsWith('/navigator/go') && !r.finished).reject(Error('Lost reply')));
    await reply('/speak', '');
    await body(navigator, 'navigator');
    assert.equal(await page.evaluate(() => FM.navigator.pendingGo), false);
    assert.equal((await navigations()).length, 3);
    const historyRequests = () => page.evaluate(() => requests.filter(r => r.url.startsWith('/history?dir=')).map(r => r.url));
    await page.keyboard.down('Alt');
    await page.keyboard.down('BracketLeft');
    await page.keyboard.down('BracketLeft');
    await page.keyboard.down('BracketLeft');
    await page.keyboard.up('BracketLeft');
    await page.keyboard.up('Alt');
    assert.deepEqual(await historyRequests(), ['/history?dir=back']);
    assert.equal(await page.evaluate(() => FM.core.historyMove?.inFlight), true);
    await reply('/history?dir=back', '');
    await body(inbox, 'inbox');
    await page.keyboard.press('Alt+BracketRight');
    assert.deepEqual(await historyRequests(), ['/history?dir=back','/history?dir=forward']);
    await reply('/history?dir=forward', '');
    const history = '<main><h1>History</h1><button id="back" data-fm-history="back" onclick="act(\'back\')">Back</button>'
      + '<button id="return" onclick="fmback()">Return</button></main>';
    await body(history, 'history');
    for (const [id, path] of [['back','/activate?id=back'], ['return','/history?dir=back']]) {
      const count = () => page.evaluate(path => requests.filter(r => r.url.startsWith(path)).length, path);
      const before = await count();
      await page.locator('#' + id).focus();
      await page.keyboard.down('Enter');
      await page.keyboard.down('Enter');
      await page.keyboard.up('Enter');
      assert.equal(await count(), before + 1);
      assert.equal(await page.evaluate(() => FM.core.historyMove?.inFlight), true);
      await reply(path, '');
      await body(history, 'history');
    }
    const heldCounts = {};
    for (const [modifier, key, path] of [
      ['Alt','h','/holiday'], ['Alt','c','/nav?target=calendar'], ['Control','1','/bookmark?slot=1']
    ]) {
      await page.keyboard.down(modifier);
      await page.keyboard.down(key);
      await page.keyboard.down(key);
      await page.keyboard.down(key);
      await page.keyboard.up(key);
      await page.keyboard.up(modifier);
      heldCounts[path] = await page.evaluate(path => requests.filter(r => r.url === path).length, path);
      await reply(path, path.startsWith('/bookmark') ? 'Opening Inbox' : '');
      await body(inbox, 'inbox');
    }
    assert.deepEqual(heldCounts, {'/holiday':1, '/nav?target=calendar':1, '/bookmark?slot=1':1});
    await stream('screen', 'picker');
    await body('<main><h1>Picker</h1><select id="picker" data-dd="1" aria-label="Choice"><option>Current</option></select></main>', 'picker');
    await page.locator('#picker').focus();
    await page.keyboard.down('Enter');
    await reply('/dropdown/open', '<option value="1">Current</option><option value="2">Other</option>');
    await reply('/speak', '');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    assert.equal(await page.evaluate(() => requests.filter(r => r.url.startsWith('/dropdown/select')).length), 0);
    await stream('values', JSON.stringify({__fm_value_at:50, picker:'Changed externally'}));
    await stream('values', JSON.stringify({__fm_value_at:49, picker:'Earlier option'}));
    assert.equal(await page.locator('#picker').inputValue(), '1');
    assert.equal(await page.locator('#picker option').count(), 2);
    await page.keyboard.press('Escape');
    await reply('/dropdown/close', '');
    assert.equal(await page.locator('#picker').innerText(), 'Changed externally');
    assert.equal(await focus(), 'picker');
    await page.keyboard.press('Enter');
    await reply('/dropdown/open', '<option value="1">Current</option><option value="2">Other</option>');
    await reply('/speak', '');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await reply('/dropdown/select', 'Other selected');
    await reply('/speak', '');
    await body('<main><h1>Picker</h1><select id="picker" data-dd="1" aria-label="Choice"><option>Other</option></select></main>', 'picker');
    assert.equal(await page.evaluate(() => requests.filter(r => r.url.startsWith('/dropdown/select')).length), 1);
    const instructions = value => '<main><h1>Tactics</h1><select id="instruction" data-ti="1" aria-label="Pressing" ' +
      'data-ti-cur="' + (value === 'Hold' ? 0 : 1) + '" data-ti-names=\'["Hold","Press"]\' ' +
      'data-ti-longs=\'["Hold, remain in position","Press, close down"]\'><option>' + value +
      '</option></select><button id="next">Next</button></main>';
    await stream('screen', 'tactics');
    await body(instructions('Hold'), 'tactics');
    await page.locator('#instruction').press('Enter');
    await reply('/speak', '');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await reply('/teaminstructions/set', 'ok');
    await reply('/speak', '');
    await body(instructions('Press'), 'tactics');
    assert.deepEqual(await page.locator('#instruction option').allTextContents(), ['Press']);
    assert.equal(await page.locator('#instruction').getAttribute('data-loaded'), null);
    assert.equal(await focus(), '');
    await page.locator('#instruction').press('Enter');
    await reply('/speak', '');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    await reply('/teaminstructions/set', 'ok');
    await reply('/speak', '');
    await page.locator('#next').focus();
    await body(instructions('Hold'), 'tactics');
    assert.equal(await focus(), 'next');
    assert.deepEqual(await page.locator('#instruction option').allTextContents(), ['Hold']);
    const remoteInstruction = instructions('Hold').replace('data-ti-cur="0"', 'data-ti-remote="1"')
      .replace('<option>Hold</option>', '<option selected>check or change</option>');
    await page.evaluate(() => FM.core.refresh());
    await body(remoteInstruction, 'tactics');
    await page.locator('#instruction').press('Enter');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => requests.some(r => r.url.startsWith('/teaminstructions/remotestate')));
    const beforeFailure = await page.evaluate(() => requests.filter(r => r.url.startsWith('/speak')).length);
    await page.evaluate(() => {
      const state = requests.find(r => r.url.startsWith('/teaminstructions/remotestate'));
      state.finished = true;
      state.reject(Error('Interrupted'));
    });
    assert.equal(await page.evaluate(() => requests.filter(r => r.url.startsWith('/speak')).length), beforeFailure);
    assert.equal(await page.evaluate(() => FM.core.dd), null);
    for (const invalid of ['idx:7', 'idx:1x', 'idx:']) {
      await page.keyboard.press('Enter');
      await reply('/teaminstructions/remotestate', invalid);
      assert.equal(await page.locator('#instruction').getAttribute('data-loaded'), null);
      assert.equal(await page.evaluate(() => FM.core.dd), null);
      await reply('/speak?text=The%20setting%20did%20not%20load.', '');
    }
    await page.keyboard.press('Enter');
    await page.locator('#next').focus();
    await reply('/teaminstructions/remotestate', 'idx:0');
    assert.equal(await focus(), 'next');
    assert.equal(await page.evaluate(() => FM.core.dd), null);
    await page.locator('#instruction').focus();
    await page.keyboard.press('Enter');
    await reply('/teaminstructions/remotestate', 'idx:1');
    await reply('/speak', '');
    assert.equal(await page.locator('#instruction').evaluate(s => s.selectedIndex), 1);
    await page.keyboard.press('Escape');
    const menu = '<main><h1>Actions</h1><ul role="menu" data-fm-menu aria-label="Actions">' +
      '<li role="none"><button type="button" role="menuitem" tabindex="0" data-fm-menu-first data-fm-menu-close id="close-menu" onclick="act(\'close-menu\')">Close</button></li>' +
      '<li role="none"><button type="button" role="menuitem" tabindex="-1" aria-disabled="true">Unavailable</button></li>' +
      '<li role="none"><button type="button" role="menuitemcheckbox" aria-checked="true" tabindex="-1" id="leaf" onclick="act(\'leaf\')">Compare</button></li></ul></main>';
    const menuToken = 'tactics\x1fmenu::';
    await stream('screen', menuToken);
    await body(menu, menuToken);
    assert.equal(await focus(), 'close-menu');
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-disabled')), 'true');
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowDown');
    assert.equal(await focus(), 'leaf');
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await page.keyboard.press('Enter');
    const leafCount = () => page.evaluate(() => requests.filter(r => r.url.startsWith('/activate?id=leaf')).length);
    assert.equal(await leafCount(), 1);
    await reply('/activate?id=leaf', 'Activated Compare');
    await body(menu, menuToken);
    assert.equal(await focus(), 'leaf');
    await page.keyboard.press('Escape');
    await reply('/activate?id=close-menu', 'Activated Close');
    await body(instructions('Hold'), 'tactics');
    const shortcut = label => '<main><h1>Shortcuts</h1><input id="shortcut" type="text" aria-label="' +
      label + '" data-keycapture="1" data-key-value="" onkeydown="FM.keycapture.press(event,this)"></main>';
    await stream('screen', 'keys');
    await body(shortcut('First'), 'keys');
    await page.locator('#shortcut').focus();
    await page.keyboard.down('Control');
    await page.keyboard.press('KeyK');
    await page.keyboard.up('Control');
    await page.waitForFunction(() => requests.some(r => r.url.startsWith('/settext?')));
    await stream('screen', 'other-keys');
    await body(shortcut('Second'), 'other-keys');
    await reply('/settext?id=shortcut&screen=keys&value=Control', 'Set to Control');
    await page.evaluate(() => FM.keycapture.queue);
    const captureUrls = () => page.evaluate(() => requests.filter(r => r.url.startsWith('/settext?')).map(r => r.url));
    assert.deepEqual(await captureUrls(), ['/settext?id=shortcut&screen=keys&value=Control']);
    await page.locator('#shortcut').focus();
    await page.keyboard.down('Control');
    await page.keyboard.press('KeyJ');
    await page.keyboard.up('Control');
    await reply('/settext?id=shortcut&screen=other-keys&value=Control', 'Set to Control');
    await reply('/settext?id=shortcut&screen=other-keys&value=KeyJ', 'Set to Control+J');
    await reply('/body', shortcut('Second'), {'X-FM-Token':'other-keys','X-FM-History-Index':'4'});
    await body(shortcut('Second'), 'other-keys');
    assert.deepEqual((await captureUrls()).slice(1), [
      '/settext?id=shortcut&screen=other-keys&value=Control',
      '/settext?id=shortcut&screen=other-keys&value=KeyJ'
    ]);
    await page.locator('#shortcut').press('Escape');
    await reply('/settext?id=shortcut&screen=other-keys&value=Escape', 'Shortcut capture cancelled.');
    await reply('/speak', '');
    await body(shortcut('Second').replace('data-key-value=""', 'readonly data-key-value="Old shortcut"'), 'other-keys');
    assert.equal(await page.locator('#shortcut').inputValue(), 'Old shortcut');
    assert.equal(await page.locator('#shortcut').isEditable(), false);
    assert.equal((await captureUrls()).length, 4);
    const form = (label, value) => `<main><h1>${label}</h1><p><input type="text" id="name"
      aria-label="${label}" value="${value}" onchange="settext('name',this.value)"></p></main>`;
    await stream('screen', 'first-form');
    await body(form('Manager', 'Original'), 'first-form');
    const name = page.locator('#name');
    await name.fill('São Paulo');
    await page.evaluate(() => FM.core.refresh());
    await body(form('Manager', 'Original'), 'first-form');
    assert.equal(await name.inputValue(), 'São Paulo');
    assert.equal(await focus(), 'name');
    await stream('screen', 'second-form');
    await body(form('Club', 'Porto'), 'second-form');
    assert.equal(await name.inputValue(), 'Porto');
    assert.equal(await name.getAttribute('aria-label'), 'Club');
    await name.focus();
    await page.keyboard.press('End');
    await page.keyboard.type(' FC');
    await page.keyboard.press('Tab');
    await reply('/settext?id=name&screen=second-form&value=Porto%20FC', 'Saved');
    await reply('/speak', '');
    await body(form('Club', 'Porto FC'), 'second-form');
    assert.deepEqual((await captureUrls()).slice(4), ['/settext?id=name&screen=second-form&value=Porto%20FC']);
    await name.fill('Temporary edit');
    await stream('screen', 'third-form');
    await body(form('Club', 'Porto FC'), 'third-form');
    assert.equal(await name.inputValue(), 'Porto FC');
    assert.equal((await captureUrls()).length, 5);
    await name.fill('Old club');
    await page.keyboard.press('Tab');
    await page.waitForFunction(() => requests.some(r => r.url.startsWith('/settext?id=name&screen=third-form')));
    await stream('screen', 'fourth-form');
    await body(form('Club', 'Braga'), 'fourth-form');
    const beforeReply = await page.evaluate(() => requests.length);
    await reply('/settext?id=name&screen=third-form&value=Old%20club', 'Set to Old club');
    assert.deepEqual(await page.evaluate(start => requests.slice(start).map(r => r.url), beforeReply), []);
    assert.equal(await name.inputValue(), 'Braga');
    await page.evaluate(() => {
      FM.core.setvalue('speed', 3);
      FM.core.step('limit', 1);
    });
    await stream('screen', 'fourth-form\x1fnames:1');
    await body(form('Club', 'Braga'), 'fourth-form\x1fnames:1');
    await reply('/setvalue?id=speed&value=3&screen=fourth-form', 'Set to 3');
    await reply('/speak?text=Set%20to%203', '');
    await body(form('Club', 'Braga'), 'fourth-form\x1fnames:1');
    await stream('screen', 'fifth-form');
    await body(form('Club', 'Lisbon'), 'fifth-form');
    const afterNavigation = await page.evaluate(() => requests.length);
    await reply('/step?id=limit&dir=1&screen=fourth-form', 'Set to 2');
    assert.equal(await page.evaluate(() => requests.length), afterNavigation);
    const panel = (key, label, controls) => `<main><div role="dialog" aria-modal="true"
      aria-labelledby="fmsec0-h" data-fm-native-dialog="${key}">
      <h2 id="fmsec0-h" tabindex="-1">${label}</h2>${controls}</div></main>`;
    const card = panel('card', 'Editor', '<button id="save" type="button" onclick="act(\'save\')">Save</button>');
    const prompt = panel('prompt', 'Save changes?', '<button id="cancel" type="button">Cancel</button>');
    const base = '<main><h1 id="fmsec0-h" tabindex="-1">Team</h1><button id="edit" type="button">Edit</button></main>';
    await stream('screen', 'team');
    await body(base, 'team');
    await page.locator('#edit').focus();
    await stream('screen', 'team\x1fcard');
    await body(card, 'team\x1fcard');
    assert.equal(await focus(), 'fmsec0-h');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'save');
    await page.keyboard.press('Enter');
    await reply('/activate?id=save', 'Activated Save');
    await body('<main><div data-fm-native-loading><h2 id="fmsec0-h" tabindex="-1">Waiting</h2></div></main>', 'loading');
    await stream('screen', 'team\x1fcard\x1fprompt');
    await body(prompt, 'team\x1fcard\x1fprompt');
    assert.equal(await focus(), 'fmsec0-h');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'cancel');
    await stream('screen', 'team\x1fcard');
    await body(card, 'team\x1fcard');
    assert.equal(await focus(), 'save');
    await stream('screen', 'team');
    await body(base, 'team');
    assert.equal(await focus(), 'edit');
    const waitingPage = '<main><h1>Waiting for the game to load</h1>' +
      '<p id="status" role="status" aria-live="polite" data-fm-surface-waiting>Connected. Waiting for the game to be ready.</p></main>';
    for (const mode of ['return', 'recycled', 'keyboard', 'pointer', 'other history']) {
      await page.locator('#edit').focus();
      for (let attempt = 0; attempt < 2; attempt++) {
        await page.evaluate(() => FM.core.refresh());
        await reply('/body', waitingPage);
        await page.waitForFunction(() => !FM.core.refreshing, null, {timeout:3000});
        assert.equal(await page.getByRole('status').innerText(), 'Connected. Waiting for the game to be ready.');
        assert.equal(await page.evaluate(() => FM.core.historyReady), false);
      }
      if (mode === 'keyboard') await page.keyboard.press('Tab');
      if (mode === 'pointer') await page.getByRole('status').click();
      await stream('screen', 'team', '0');
      const pageHtml = mode === 'recycled' ? base.replace('>Edit<', '>Delete<') : base;
      await reply('/body', pageHtml, {'X-FM-Token':'team', 'X-FM-History-Index':mode === 'other history' ? '5' : '4'});
      await page.waitForFunction(() => !FM.core.refreshing, null, {timeout:3000});
      assert.equal(await focus(), mode === 'return' ? 'edit' : '', mode);
      assert.equal(await page.getByRole('status').count(), 0);
    }
    await page.locator('#edit').focus();
    await stream('screen', 'team\x1fcard');
    await body(card, 'team\x1fcard');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'save');
    const changedCard = panel('card', 'Editor', '<button id="done" type="button">Done</button>');
    await page.evaluate(() => FM.core.refresh(false, true));
    await body(changedCard, 'team\x1fcard');
    assert.equal(await focus(), 'fmsec0-h');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'done');
    await page.evaluate(() => FM.core.refresh(false, true));
    await body(changedCard, 'team\x1fcard');
    assert.equal(await focus(), 'done');
    await page.locator('#done').blur();
    await page.evaluate(() => FM.core.refresh(false, true));
    await body(changedCard, 'team\x1fcard');
    assert.equal(await focus(), '');
    await page.locator('#done').focus();
    await page.evaluate(() => FM.core.refresh(false, true));
    await body(changedCard.replace('type="button"', 'type="button" disabled'), 'team\x1fcard');
    assert.equal(await focus(), 'fmsec0-h');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement === FM.dialog.current()), true);
    await page.keyboard.press('Shift+Tab');
    assert.equal(await page.evaluate(() => document.activeElement === FM.dialog.current()), true);
    await page.evaluate(() => FM.core.refresh(true, true));
    await body(card, 'team\x1fcard');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'save');
    await page.keyboard.press('Enter');
    await reply('/activate?id=save', 'Could not save.');
    await reply('/speak?text=Could%20not%20save.', '');
    await body(card, 'team\x1fcard');
    assert.equal(await focus(), 'save');
    await page.evaluate(() => FM.core.refresh(true, true));
    await body(changedCard, 'team\x1fcard');
    assert.equal(await focus(), 'fmsec0-h');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await focus(), 'done');
    const options = text => `<main><h1>${text}</h1><button type="button" id="change" onclick="act('change')">Change</button>
      <input type="radio" id="option" aria-label="Option" onchange="actradio('option')"></main>`;
    await stream('screen', 'old-options');
    await body(options('Old'), 'old-options');
    await page.locator('#change').press('Enter');
    await page.locator('#option').press('Space');
    await page.waitForFunction(() => requests.filter(r => r.url.startsWith('/activate?') && !r.finished).length === 2);
    await stream('screen', 'new-options');
    await body(options('New'), 'new-options');
    await page.locator('#change').press('Enter');
    const requestsBeforeOldReplies = await page.evaluate(() => requests.length);
    await reply('/activate?id=change&screen=old-options', 'Change unavailable.');
    await reply('/activate?id=option&screen=old-options', 'Option unavailable.');
    assert.deepEqual(await page.evaluate(start => requests.slice(start).map(r => r.url), requestsBeforeOldReplies), []);
    assert.equal(await focus(), 'change');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => requests.filter(r => r.url.startsWith('/activate?id=change&screen=new-options')).length), 1);
    await reply('/activate?id=change&screen=new-options', 'Activated Change');
    await body(options('New'), 'new-options');
    await page.locator('#option').press('Space');
    await reply('/activate?id=option&screen=new-options', 'Option unavailable.');
    await reply('/speak?text=Option%20unavailable.', '');
    await body(options('New'), 'new-options');
    assert.equal(await page.locator('#option').isChecked(), false);
    assert.equal(await focus(), 'option');
    const selection = (value, at) => `<main><h1>Squad</h1><table><tbody><tr><td>
      <label><input id="selected" type="checkbox" onclick="act('selected')" data-fm-value-at="${at}"
        ${value ? 'checked' : ''}>Player</label></td></tr></tbody></table></main>`;
    await stream('screen', 'squad');
    await body(selection(false, 10), 'squad');
    const selected = page.locator('#selected');
    await selected.press('Space');
    assert.equal(await selected.isChecked(), true);
    await stream('values', JSON.stringify({__fm_value_at:11, selected:'unchecked'}));
    assert.equal(await selected.isChecked(), true);
    await reply('/activate?id=selected&screen=squad', 'Activated Player');
    await body(selection(true, 12), 'squad');
    assert.equal(await selected.isChecked(), true);
    await stream('values', JSON.stringify({__fm_value_at:13, selected:'unchecked'}));
    assert.equal(await selected.isChecked(), false);
    assert.equal(await focus(), 'selected');
    await selected.press('Space');
    await selected.press('Space');
    await reply('/activate?id=selected&screen=squad', 'Activated Player');
    await stream('values', JSON.stringify({__fm_value_at:14, selected:'checked'}));
    assert.equal(await selected.isChecked(), false);
    await body(selection(true, 15), 'squad');
    assert.equal(await selected.isChecked(), false);
    await reply('/activate?id=selected&screen=squad', 'Activated Player');
    await body(selection(false, 16), 'squad');
    assert.equal(await selected.isChecked(), false);
    await selected.press('Space');
    await reply('/activate?id=selected&screen=squad', 'Could not set this field.');
    await reply('/speak?text=Could%20not%20set%20this%20field.', '');
    await body(selection(false, 17), 'squad');
    assert.equal(await selected.isChecked(), false);
    assert.equal(await focus(), 'selected');
    const stats = `<main><h1>Report</h1><table id="attrs"><thead><tr>
      <th scope="col" aria-sort="none"><button type="button" onclick="fmattrs('attrs')">Stat</button></th>
      <th scope="col">Change this month</th></tr></thead><tbody>
      <tr><td id="pace">Pace 11</td><td><span id="pace-change"></span></td></tr>
      <tr><td id="passing">Passing 12</td><td><span id="passing-change"></span></td></tr>
      <tr><td id="vision">Vision 10</td><td><span id="vision-change"></span></td></tr>
      </tbody></table></main>`;
    await stream('screen', 'report');
    await body(stats, 'report');
    const sort = page.getByRole('button', {name:'Stat'});
    const rows = page.locator('#attrs tbody tr td:first-child');
    await sort.press('Enter');
    assert.deepEqual(await rows.allTextContents(), ['Passing 12','Pace 11','Vision 10']);
    await stream('values', JSON.stringify({__fm_value_at:18, pace:'Pace 13', 'pace-change':'Improved'}));
    assert.equal(await page.locator('#attrs th').first().getAttribute('aria-sort'), 'descending');
    assert.deepEqual(await rows.allTextContents(), ['Pace 13','Passing 12','Vision 10']);
    assert.equal(await page.locator('#attrs tbody tr').first().innerText(), 'Pace 13\tImproved');
    assert.equal(await sort.evaluate(el => el === document.activeElement), true);
    await sort.press('Space');
    assert.deepEqual(await rows.allTextContents(), ['Vision 10','Passing 12','Pace 13']);
    await stream('values', JSON.stringify({__fm_value_at:19, passing:'Passing 9'}));
    assert.deepEqual(await rows.allTextContents(), ['Passing 9','Vision 10','Pace 13']);
    await page.evaluate(() => FM.core.refresh());
    await body(stats, 'report');
    assert.equal(await page.locator('#attrs th').first().getAttribute('aria-sort'), 'none');
    assert.deepEqual(await rows.allTextContents(), ['Pace 11','Passing 12','Vision 10']);
    await sort.focus();
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    assert.equal(await page.locator('#attrs th').first().getAttribute('aria-sort'), 'descending');
    assert.deepEqual(await rows.allTextContents(), ['Passing 12','Pace 11','Vision 10']);
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#attrs th').first().getAttribute('aria-sort'), 'ascending');
    assert.equal(await sort.evaluate(el => el === document.activeElement), true);
    const cards = `<main><h1>Team</h1><button id="card" type="button" aria-expanded="false"
      onclick="fmplayer('card')">Player</button><div id="card-panel" class="fm-player-panel"></div>
      <button type="button" id="other">Other</button></main>`;
    await stream('screen', 'cards');
    await body(cards, 'cards');
    await page.locator('#card').focus();
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'other');
    await reply('/player/panel?id=card', '<p>Role</p>');
    assert.equal(await focus(), 'other');
    assert.equal(await page.locator('#card').getAttribute('aria-expanded'), 'true');
    await page.locator('#card').press('Escape');
    await reply('/dropdown/close?id=card', '');
    assert.equal(await page.locator('#card').getAttribute('aria-expanded'), 'false');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Enter');
    await reply('/player/panel?id=card', '<p>Old role</p>');
    await reply('/dropdown/close?id=card', '');
    assert.equal(await page.locator('#card-panel').innerText(), '');
    assert.equal(await focus(), 'card');
    assert.equal(await page.evaluate(() => FM.core.dd), null);
    await page.keyboard.press('Enter');
    await reply('/player/panel?id=card', '<p>New role</p>');
    assert.equal(await page.locator('#card-panel').innerText(), 'New role');
    assert.equal(await focus(), 'card');
    assert.equal(await page.evaluate(() => requests.filter(r => r.url.startsWith('/player/panel?id=card')).length), 3);
    await page.keyboard.press('Escape');
    await reply('/dropdown/close?id=card', '');
    await page.keyboard.press('Enter');
    const sub = (label, index) => `<p><select data-dd="1" data-player-sub="1" data-card="card"
      data-index="${index}" aria-label="${label}"><option selected>${label}</option></select></p>`;
    await reply('/player/panel?id=card', sub('Role', 2) + sub('Duty', 4));
    const role = page.getByRole('combobox', {name:'Role'});
    const duty = page.getByRole('combobox', {name:'Duty'});
    const priorSubmenu = await page.evaluate(() => requests.length);
    await role.press('Enter');
    await page.keyboard.press('Escape');
    await reply('/dropdown/expand?path=&index=2&id=card', 'No submenu here.');
    assert.equal(await page.evaluate(() => requests.length), priorSubmenu + 1);
    await role.press('Enter');
    await page.keyboard.press('Tab');
    await reply('/dropdown/expand?path=&index=2&id=card', '<option value="0">Forward</option>');
    assert.equal(await page.evaluate(() => requests.length), priorSubmenu + 2);
    assert.equal(await duty.evaluate(el => el === document.activeElement), true);
    assert.equal(await role.getAttribute('data-loaded'), null);
    await role.press('Enter');
    await reply('/dropdown/expand?path=&index=2&id=card', '<option value="0">Forward</option>');
    await reply('/speak?text=Forward', '');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await reply('/dropdown/expand?path=&index=4&id=card', '<option value="0">Support</option>');
    await reply('/speak?text=Support', '');
    assert.equal(await role.innerText(), 'Role');
    assert.equal(await role.getAttribute('data-player-sub'), '1');
    assert.equal(await role.getAttribute('data-card'), 'card');
    assert.equal(await role.getAttribute('data-index'), '2');
    await role.press('Enter');
    await reply('/dropdown/expand?path=&index=2&id=card', '<option value="0">Defender</option>');
    await reply('/speak?text=Defender', '');
    assert.equal(await role.innerText(), 'Defender');
    assert.equal(await duty.innerText(), 'Duty');
    assert.equal(await role.evaluate(el => el === document.activeElement), true);
    await page.keyboard.press('Enter');
    await reply('/dropdown/select?path=2&index=0&id=card', 'Defender selected');
    await reply('/speak?text=Defender%20selected', '');
    const refreshingCard = await page.evaluate(() => requests.length);
    await page.keyboard.press('Enter');
    await duty.press('Enter');
    await page.evaluate(() => FM.core.refresh());
    assert.deepEqual(await page.evaluate(start => requests.slice(start).map(r => r.url), refreshingCard), []);
    await reply('/player/panel?id=card', sub('Defender', 2) + sub('Duty', 4));
    assert.equal(await focus(), 'card');
    assert.equal(await page.evaluate(() => FM.core.dd), 'card');
    await duty.press('Enter');
    await reply('/dropdown/expand?path=&index=4&id=card', '<option value="0">Support</option>');
    await reply('/speak?text=Support', '');
    await page.keyboard.press('Escape');
    await reply('/dropdown/close?id=card', '');
    await body(cards, 'cards');
    await page.locator('#card').focus();
    await page.keyboard.down('Enter');
    await reply('/player/panel?id=card', '<p><button type="button" data-player-leaf="1" onclick="fmpselect(0)">Profile</button></p>');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    assert.equal(await page.evaluate(() => FM.core.player), 'card');
    assert.equal(await page.locator('#card').getAttribute('aria-expanded'), 'true');
    await page.getByRole('button', {name:'Profile'}).focus();
    const beforeLeaf = await page.evaluate(() => requests.length);
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    assert.deepEqual(await page.evaluate(start => requests.slice(start).map(r => r.url), beforeLeaf),
      ['/dropdown/select?path=&index=0&id=card']);
    assert.equal(await focus(), 'card');
    assert.equal(await page.evaluate(() => FM.dropdown.pending), null);
    await page.waitForFunction(() => requests.some(r => r.url.startsWith('/dropdown/select?path=&index=0&id=card')));
    await stream('screen', 'profile');
    await body('<main><h1>Profile</h1><button type="button" id="back">Back</button></main>', 'profile');
    await page.locator('#back').focus();
    const beforeProfileReply = await page.evaluate(() => requests.length);
    await reply('/dropdown/select?path=&index=0&id=card', 'Profile selected');
    assert.deepEqual(await page.evaluate(start => requests.slice(start).map(r => r.url), beforeProfileReply), []);
    assert.equal(await focus(), 'back');
    await stream('screen', 'cards');
    await body(cards, 'cards');
    await page.locator('#card').press('Enter');
    await reply('/player/panel?id=card', '<p><button type="button" data-player-leaf="1" onclick="fmpselect(1)">Instructions</button></p>');
    await page.getByRole('button', {name:'Instructions'}).press('Enter');
    const beforeCardReopen = await page.evaluate(() => requests.length);
    assert.equal(await page.locator('#card-panel button').count(), 0);
    assert.equal(await page.locator('#card').getAttribute('aria-expanded'), 'false');
    await page.locator('#card').press('Enter');
    assert.deepEqual(await page.evaluate(start => requests.slice(start).map(r => r.url), beforeCardReopen), []);
    await reply('/dropdown/select?path=&index=1&id=card', 'Menu unavailable');
    await reply('/speak?text=Menu%20unavailable', '');
    await body(cards, 'cards');
    assert.equal(await focus(), 'card');
    assert.equal(await page.locator('#card').getAttribute('aria-expanded'), 'false');
    const actions = '<main><h1>Squad</h1><button id="ana" type="button" aria-haspopup="menu">Ana</button>' +
      '<button type="button" aria-haspopup="menu" id="bia"><span>Bia</span></button><button type="button" id="plain">Plain</button></main>';
    await stream('screen', 'squad-menu');
    await body(actions, 'squad-menu');
    await page.locator('#ana').focus();
    const contextEvent = (selector, button) => page.locator(selector).evaluate((el, button) =>
      el.dispatchEvent(new MouseEvent('contextmenu', {button, bubbles:true, cancelable:true})), button);
    await contextEvent('#bia span', 2);
    const contextRequests = () => page.evaluate(() => requests.filter(r => r.url.startsWith('/contextmenu?')).map(r => r.url));
    assert.deepEqual(await contextRequests(), ['/contextmenu?id=bia&screen=squad-menu']);
    await reply('/contextmenu?id=bia', 'No context menu here.');
    await reply('/speak?text=No%20context%20menu%20here.', '');
    await body(actions, 'squad-menu');
    assert.equal(await contextEvent('#plain', 2), true);
    assert.equal((await contextRequests()).length, 1);
    await page.locator('#ana').press('Shift+F10');
    await contextEvent('#ana', 0);
    assert.deepEqual(await contextRequests(), ['/contextmenu?id=bia&screen=squad-menu','/contextmenu?id=ana&screen=squad-menu']);
    await reply('/contextmenu?id=ana', 'Opened menu');
    await body(menu, 'squad-menu\x1fmenu::');
    assert.equal(await focus(), 'close-menu');
    await page.keyboard.press('Escape');
    await reply('/activate?id=close-menu', 'Activated Close');
    await body(actions, 'squad-menu');
    assert.equal(await page.evaluate(() => FM.core.menuStash), null);
    assert.equal(await focus(), 'ana');
    await page.locator('#bia span').click({button:'right'});
    await reply('/contextmenu?id=bia', 'Opened menu');
    await body(menu, 'squad-menu\x1fmenu::');
    assert.equal(await focus(), 'close-menu');
    assert.equal((await contextRequests()).length, 3);
    await page.keyboard.press('Escape');
    await reply('/activate?id=close-menu', 'Activated Close');
    await body(actions, 'squad-menu');
    assert.equal(await focus(), 'bia');
    const rootMenu = menu.replace('<li role="none"><button type="button" role="menuitem" tabindex="-1" aria-disabled="true">Unavailable</button></li>',
      '<li role="none"><button type="button" role="menuitem" tabindex="-1" id="folder" data-fm-folder="3" onclick="act(\'folder\')">Reports</button></li>');
    const childMenu = menu.replace('id="leaf" onclick="act(\'leaf\')"','id="report" onclick="act(\'report\')"')
      .replace('<li role="none"><button type="button" role="menuitem" tabindex="-1" aria-disabled="true">Unavailable</button></li>', '');
    await stream('screen', 'squad-menu\x1fmenu::');
    await body(rootMenu, 'squad-menu\x1fmenu::');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    assert.equal(await leafCount(), 1);
    await reply('/activate?id=folder', 'Activated Reports');
    await body(childMenu, 'squad-menu\x1fmenu:3:');
    assert.equal(await focus(), 'report');
    await page.keyboard.press('Enter');
    await reply('/activate?id=report', 'Activated Compare');
    await body(childMenu, 'squad-menu\x1fmenu:3:');
    assert.equal(await focus(), 'report');
    await stream('screen', 'continue-old');
    await body(controls(51, false, 'Continue'), 'continue-old');
    await page.keyboard.press('Alt+Enter');
    await page.keyboard.press('Alt+Enter');
    const advances = () => page.evaluate(() => requests.filter(r => r.url.startsWith('/continue/press')).length);
    assert.equal(await advances(), 1);
    await stream('screen', 'continue-new');
    const pick = '<main><h1>Choose</h1><select id="choice" data-dd="1" aria-label="Choice"><option>Current</option></select></main>';
    await body(pick, 'continue-new');
    await page.locator('#choice').press('Enter');
    await reply('/dropdown/open?id=choice', '<option value="1">Current</option><option value="2">Other</option>');
    await reply('/speak?text=Current', '');
    const afterPick = await page.evaluate(() => requests.length);
    await reply('/continue/press?context=Continue', '');
    assert.equal(await page.evaluate(() => FM.core.dd), 'choice');
    assert.equal(await page.evaluate(() => requests.length), afterPick);
    assert.equal(await focus(), 'choice');
    await page.keyboard.press('Escape');
    await reply('/dropdown/close?id=choice', '');
    assert.equal(await page.evaluate(() => FM.core.dd), null);
    await page.keyboard.press('Alt+Enter');
    await page.locator('#choice').press('Enter');
    await reply('/dropdown/open?id=choice', '<option value="1">Current</option><option value="2">Other</option>');
    await reply('/speak?text=Current', '');
    await reply('/continue/press', '');
    assert.equal(await page.evaluate(() => FM.core.dd), 'choice');
    assert.equal(await page.evaluate(() => FM.core.ddpend), true);
    await page.keyboard.press('Escape');
    await reply('/dropdown/close?id=choice', '');
    await body(pick, 'continue-new');
    await page.locator('#choice').press('Enter');
    await reply('/dropdown/open?id=choice', '<option value="1">Current</option><option value="2">Other</option>');
    await reply('/speak?text=Current', '');
    await page.keyboard.press('Alt+Enter');
    await reply('/continue/press', '');
    await body(pick, 'continue-new');
    assert.equal(await page.evaluate(() => FM.core.dd), null);
    assert.equal(await advances(), 3);
    const squad = (role, player) => `<main><h1>Squad</h1><table><tbody><tr><td>${player}</td>
      <td><select id="slot" data-dd="1" aria-label="Role"><option>${role}</option></select></td></tr></tbody></table>
      <button id="next">Next</button></main>`;
    await page.evaluate(() => {
      const schedule = window.setTimeout;
      window.setTimeout = (fn, delay, ...args) => {
        if (delay === 2000) { window.finalRead = fn; return; }
        return schedule(fn, delay, ...args);
      };
    });
    async function commitRole() {
      await stream('screen', 'squad');
      await body(squad('Current', 'Alex'), 'squad');
      await page.locator('#slot').press('Enter');
      await reply('/dropdown/open?id=slot', '<option value="1">Current</option><option value="2">Other</option>');
      await reply('/speak?text=Current', '');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await reply('/dropdown/select', 'Other selected');
      await body(squad('Current', 'Alex'), 'squad');
      await page.locator('#next').focus();
      await page.keyboard.press('Shift+Tab');
      assert.equal(await focus(), 'slot');
    }
    await commitRole();
    await stream('screen', 'squad\x1fnames:1');
    await body(squad('Current', 'Alex'), 'squad\x1fnames:1');
    await page.evaluate(() => window.finalRead());
    await body(squad('Other', 'Maria'), 'squad\x1fnames:1');
    assert.equal(await focus(), 'slot');
    assert.equal(await page.locator('#slot').inputValue(), 'Other');
    assert.equal(await page.locator('td').first().textContent(), 'Maria');
    await commitRole();
    await stream('screen', 'elsewhere');
    await body(inbox, 'elsewhere');
    await stream('screen', 'squad');
    await body(squad('Current', 'Kim'), 'squad');
    await page.locator('#slot').focus();
    const beforeFinal = await page.evaluate(() => requests.length);
    await page.evaluate(() => window.finalRead());
    assert.equal(await page.evaluate(() => requests.length), beforeFinal);
    assert.equal(await focus(), 'slot');
    await commitRole();
    await page.evaluate(() => FM.core.refresh());
    await body(inbox, 'elsewhere');
    await page.evaluate(() => FM.core.refresh());
    await body(squad('Current', 'Kim'), 'squad');
    const returnedSquad = await page.evaluate(() => requests.length);
    await page.evaluate(() => window.finalRead());
    assert.equal(await page.evaluate(() => requests.length), returnedSquad);
    await stream('screen', 'status');
    await body(controls(61, false, 'Continue'), 'status');
    await page.keyboard.press('Alt+Backslash');
    await page.keyboard.press('Alt+Backslash');
    await page.waitForFunction(() => requests.filter(r => r.url === '/continue').length === 2);
    const statusReply = (index, text) => page.evaluate(({index,text}) => {
      const request = requests.filter(r => r.url === '/continue')[index];
      request.finished = true;
      request.reply(text);
    }, {index,text});
    const speechBefore = await speechCount();
    await statusReply(1, 'Continue 10:00');
    await statusReply(0, 'Continue 09:00');
    assert.equal(await speechCount(), speechBefore + 1);
    await reply('/speak?text=Continue%2010%3A00', '');
    await page.keyboard.press('Alt+Backslash');
    await stream('values', JSON.stringify({__fm_value_at:62, continue:JSON.stringify({
      text:'Processing',context:'processing',enabled:false
    })}));
    await statusReply(2, 'Continue 10:00');
    assert.equal(await speechCount(), speechBefore + 1);
    await page.keyboard.press('Alt+Backslash');
    await statusReply(3, 'Processing');
    await reply('/speak?text=Processing', '');
    assert.equal(await speechCount(), speechBefore + 2);
    await stream('values', JSON.stringify({__fm_value_at:63, continue:JSON.stringify({
      text:'Continue',context:'advance',enabled:true
    })}));
    await page.locator('#continue').press('Alt+i');
    await stream('values', JSON.stringify({__fm_value_at:64, continue:JSON.stringify({
      text:'Read message',context:'message',enabled:true
    })}));
    assert.equal(await focus(), 'continue');
    await reply('/describe?id=continue', 'Advance to tomorrow');
    assert.equal(await speechCount(), speechBefore + 2);
    await page.keyboard.press('Alt+i');
    await reply('/describe?id=continue', 'Open the next message');
    await reply('/speak?text=Open%20the%20next%20message', '');
    assert.equal(await speechCount(), speechBefore + 3);
    const sameButton = controls(65, false, 'Read message');
    await page.evaluate(() => FM.core.refresh());
    await body(sameButton, 'status');
    await page.locator('#continue').press('Alt+i');
    await page.keyboard.press('Alt+Backslash');
    await stream('screen', 'another-status');
    await body(sameButton, 'another-status');
    await stream('screen', 'status');
    await body(sameButton, 'status');
    assert.equal(await focus(), 'continue');
    await reply('/describe?id=continue', 'Old description');
    await statusReply(4, 'Read message 09:00');
    assert.equal(await speechCount(), speechBefore + 3);
    await page.keyboard.press('Alt+Backslash');
    await statusReply(5, 'Read message 11:00');
    await reply('/speak?text=Read%20message%2011%3A00', '');
    // A dropped stream cannot deliver the stop event. Record the requested
    // sounds without opening a device and check both possession channels.
    await page.evaluate(() => {
      window.ticks = [];
      FM.audio.play = name => ticks.push(name);
    });
    for (const channel of ['cue', 'oppcue']) {
      await stream(channel, 'attacking');
      assert.equal(await page.evaluate(channel => FM[channel].sound, channel), channel === 'cue' ? 'medium' : 'opptick');
      await stream('error', '');
      assert.equal(await page.evaluate(channel => FM[channel].timer, channel), null);
      assert.equal(await page.evaluate(channel => FM[channel].zone, channel), 'off');
    }
    await stream('open', '');
    await stream('cue', 'attacking');
    await stream('cue', 'off');
    assert.deepEqual(await page.evaluate(() => ticks), ['medium', 'opptick', 'medium']);
    const readoutCount = await speechCount();
    await page.keyboard.press('Alt+7');
    await page.keyboard.press('Alt+5');
    await reply('/matchchord?digit=5', 'Possession now');
    await reply('/speak?text=Possession%20now', '');
    await reply('/matchchord?digit=7', 'Earlier distance');
    assert.equal(await speechCount(), readoutCount + 1);
    await page.keyboard.press('Alt+7');
    await stream('screen', 'away');
    await body(inbox, 'away');
    await stream('screen', 'sound');
    await body(settings, 'sound');
    await reply('/matchchord?digit=7', 'Previous visit');
    assert.equal(await speechCount(), readoutCount + 1);
    const arrival = '<main><h1 id="fmsec1-h" tabindex="-1">Arrival</h1><button id="action">Next</button></main>';
    await stream('screen', 'first-arrival');
    await stream('simarrive', 'first-arrival');
    await body(arrival, 'first-arrival');
    assert.equal(await focus(), 'fmsec1-h');
    await stream('screen', 'sound');
    await body(settings, 'sound');
    await stream('screen', 'arrival');
    await stream('simarrive', 'arrival');
    await stream('screen', 'other');
    await reply('/body', arrival, {'X-FM-Token':'arrival'});
    await body(inbox, 'other');
    await stream('screen', 'arrival');
    await body(arrival, 'arrival');
    assert.notEqual(await focus(), 'fmsec1-h');
    await stream('screen', 'keyboard');
    await stream('simarrive', 'keyboard');
    await page.keyboard.press('Tab');
    await body(arrival, 'keyboard');
    assert.notEqual(await focus(), 'fmsec1-h');
    await stream('screen', 'updated');
    await stream('simarrive', 'updated');
    await stream('screen', 'updated\x1fnames:1');
    await reply('/body', arrival, {'X-FM-Token':'updated%1Fnames%3A1'});
    await body(arrival, 'updated\x1fnames:1');
    assert.equal(await focus(), 'fmsec1-h');
    await page.locator('#action').focus();
    await stream('simarrive', 'updated');
    assert.equal(await focus(), 'fmsec1-h');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'action');
    await stream('screen', 'interrupted');
    await stream('simarrive', 'interrupted');
    await stream('open', '');
    await body(arrival, 'interrupted');
    assert.equal(await focus(), 'action');
    const shortcutReads = await speechCount();
    await page.keyboard.press('Control+2');
    await page.keyboard.press('Alt+h');
    await stream('screen', 'home');
    await body(inbox, 'home');
    await reply('/bookmark?slot=2', 'No bookmark 2, only 1 set.');
    await reply('/holiday', 'vacation not available while simulating');
    assert.equal(await speechCount(), shortcutReads);
    assert.equal(await page.evaluate(() => FM.core.refreshing), false);
    await page.keyboard.press('Control+2');
    await reply('/bookmark?slot=2', 'No bookmark 2, only 1 set.');
    await reply('/speak?text=No%20bookmark', '');
    await body(inbox, 'home');
    assert.equal(await speechCount(), shortcutReads + 1);
    await page.keyboard.press('Alt+h');
    await stream('screen', 'away');
    await body(settings, 'away');
    await stream('screen', 'home');
    await body(inbox, 'home');
    await page.evaluate(() => {
      const holiday = requests.filter(r => r.url === '/holiday').at(-1);
      holiday.finished = true;
      holiday.reject(Error('Failed'));
    });
    assert.equal(await speechCount(), shortcutReads + 1);
    await page.keyboard.press('Alt+h');
    await reply('/holiday', 'vacation not available while simulating');
    await reply('/speak?text=vacation', '');
    await body(inbox, 'home');
    assert.equal(await speechCount(), shortcutReads + 2);
    const choices = '<fieldset role="radiogroup" aria-label="Choice">' +
      '<p><label><input type="radio" name="fmrg1" id="first" checked>First</label></p>' +
      '<p><label><input type="radio" name="fmrg1" id="second">Second</label></p></fieldset>';
    const radioDialog = panel('choices', 'Choose', '<button id="close">Close</button>' + choices);
    await stream('screen', 'choices');
    await body(radioDialog, 'choices');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'close');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'first');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'close');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await focus(), 'first');
    assert.equal(await page.locator('#first').isChecked(), true);
    await stream('screen', 'reversed');
    await body(panel('reversed', 'Choose', choices.replace(' checked','').replace('id="second"', 'id="second" checked') +
      '<button id="close">Close</button>'), 'reversed');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'second');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await focus(), 'close');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'second');
    await stream('screen', 'empty-choice');
    await body(panel('empty-choice', 'Choose', choices.replace(' checked','') +
      '<button id="close">Close</button>'), 'empty-choice');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'first');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await focus(), 'close');
    await page.keyboard.press('Shift+Tab');
    // Chromium returns to its last focused radio in an unchecked group.
    assert.equal(await focus(), 'first');
    assert.equal(await page.locator('input:checked').count(), 0);
    const takers = players => '<main><h1>Takers</h1><button id="done" onclick="act(\'done\')">Done</button>' +
      '<table id="left" aria-label="Left" data-takers="1"><thead><tr><th scope="col">Priority</th>' +
      '<th scope="col">Name</th><th scope="col">Remove</th></tr></thead><tbody>' +
      players.map((name, index) => {
        const button = action => {
          const id = action + index;
          return '<button id="' + id + '" data-taker="' + name + '" data-taker-section="left" ' +
            'data-taker-action="' + action + '" onclick="fmtaker(\'' + id + '\')">' + action + ', ' + name + ', Left</button>';
        };
        return '<tr data-taker-row="' + name + '" data-taker-section="left"><td>' + (index + 1) +
          ' ' + button('up') + ' ' + button('down') + '</td><th scope="row"><button>' + name +
          '</button></th><td>' + button('remove') + '</td></tr>';
      }).join('') + '</tbody></table><p role="status" data-taker-status="left"></p><button id="next">Next</button></main>';
    await stream('screen', 'takers');
    await body(takers(['Ana','Bia']), 'takers');
    await page.locator('#up1').press('Enter');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => requests.filter(r => r.url.startsWith('/activate?id=up1')).length), 1);
    await reply('/activate?id=up1', 'Activated Up');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => requests.filter(r => r.url.startsWith('/activate?id=up1')).length), 1);
    await body(takers(['Bia','Ana']), 'takers');
    assert.equal(await focus(), 'up0');
    assert.match(await page.locator('[data-taker-status]').innerText(), /^Bia, 1, Left/);
    await page.locator('#down0').press('Enter');
    await page.locator('#next').focus();
    await reply('/activate?id=down0', 'Activated Down');
    await body(takers(['Ana','Bia']), 'takers');
    assert.equal(await focus(), 'next');
    await page.locator('#remove1').press('Enter');
    await stream('screen', 'other');
    await body(inbox, 'other');
    const readCount = await page.evaluate(() => requests.length);
    await reply('/activate?id=remove1', 'Row changed.');
    assert.equal(await page.evaluate(() => requests.length), readCount);
    await stream('screen', 'takers');
    await body(takers(['Ana','Bia']), 'takers');
    await page.locator('#done').press('Enter');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => requests.filter(r => r.url.startsWith('/activate?id=done')).length), 1);
    await reply('/activate?id=done', 'Activated Done');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'up0');
    await body(takers(['Ana','Bia']), 'takers');
    assert.equal(await focus(), 'up0');
    await page.locator('#remove0').press('Enter');
    await reply('/activate?id=remove0','Activated Remove');
    await body(takers(['Bia']), 'takers');
    assert.equal(await page.locator(':focus').innerText(), 'Bia');
    const conditions = names => '<main><h1 id="fmsec0-h" tabindex="-1">Conditions</h1>' +
      '<table id="conditions"><thead><tr><th scope="col">Condition</th><th scope="col">Value</th>' +
      '<th scope="col">Actions</th></tr></thead><tbody>' + names.map((name, index) => {
        const command = kind => {
          const id = name + kind;
          if (kind === 'up' && !index) return '<button type="button" disabled>Move up</button>';
          return '<button type="button" id="' + id + '" data-fm-command-context="' + id + index +
            '" data-fm-row-action="' + kind + '" onclick="act(\'' + id + '\')">' + kind + '</button>';
        };
        return '<tr data-fm-row-context="' + name + '"><th scope="row">' + name + '</th>' +
          '<td><input type="text" id="' + name + 'Value" aria-label="' + name + ' value" value="1"></td><td>' +
          command('up') + command('delete') + '</td></tr>';
      }).join('') + '</tbody></table></main>';
    const originalRules = conditions(['Goals','Assists','Tackles']);
    await stream('screen', 'rules');
    await body(originalRules, 'rules');
    await page.locator('#Assistsup').press('Enter');
    await page.evaluate(() => FM.core.refresh(false, true));
    await body(originalRules, 'rules');
    assert.equal(await focus(), 'Assistsup');
    await reply('/activate?id=Assistsup', 'Activated Move up');
    await body(conditions(['Assists','Goals','Tackles']), 'rules');
    assert.equal(await focus(), 'AssistsValue');
    await page.locator('#Goalsdelete').press('Enter');
    await page.evaluate(() => FM.core.refresh(false, true));
    await body(conditions(['Assists','Goals','Tackles']), 'rules');
    assert.equal(await focus(), 'Goalsdelete');
    await reply('/activate?id=Goalsdelete','Activated Delete');
    await body(conditions(['Assists','Tackles']), 'rules');
    assert.equal(await focus(), 'TacklesValue');
    await page.locator('#Tacklesup').press('Enter');
    await page.evaluate(() => FM.core.refresh(false, true));
    await reply('/activate?id=Tacklesup', 'Activated Move up');
    await reply('/body', conditions(['Assists','Tackles']), {'X-FM-Token':'rules'});
    assert.equal(await focus(), 'Tacklesup');
    await body(conditions(['Tackles','Assists']), 'rules');
    assert.equal(await focus(), 'TacklesValue');
    const condition = (context, value) => `<main><h1>Player search</h1>
      <table><tbody><tr><th scope="row">Age</th><td><input type="text" id="age"
      data-fm-command-context="${context}" aria-label="Age value" value="${value}"
      onchange="settext('age',this.value)"></td></tr></tbody></table><button id="next">Next</button></main>`;
    await page.evaluate(() => FM.core.refresh());
    await body(condition('old', '18'), 'rules');
    await page.locator('#age').fill('22');
    await page.evaluate(() => FM.core.refresh());
    await body(condition('old', '18'), 'rules');
    assert.equal(await page.locator('#age').inputValue(), '22');
    await page.evaluate(() => FM.core.refresh());
    await body(condition('new', '30'), 'rules');
    assert.equal(await focus(), 'age');
    const visibleAge = await page.locator('#age').inputValue();
    const beforeBlur = await page.evaluate(() => requests.length);
    await page.keyboard.press('Tab');
    assert.deepEqual(await page.evaluate(start => requests.slice(start).map(r => r.url), beforeBlur), []);
    assert.equal(visibleAge, '30');
    await page.locator('#age').fill('25');
    await page.keyboard.press('Tab');
    await reply('/settext?id=age&screen=rules&value=25&context=new', 'Set to 25');
    await reply('/speak?text=Set%20to%2025', '');
    await body(condition('after', '25'), 'rules');
    const enabled = (context, checked) => `<main><h1>Player search</h1><input type="checkbox"
      id="enabled" aria-label="Age enabled" data-fm-command-context="${context}"
      onclick="act('enabled')" ${checked ? 'checked' : ''}></main>`;
    await page.evaluate(() => FM.core.refresh());
    await body(enabled('old', false), 'rules');
    const enabledBox = page.locator('#enabled');
    await enabledBox.press('Space');
    await page.evaluate(() => FM.core.refresh());
    await body(enabled('new', false), 'rules');
    assert.equal(await enabledBox.isChecked(), false);
    assert.equal(await focus(), 'enabled');
    await enabledBox.press('Space');
    await reply('/activate?id=enabled&screen=rules&context=old', 'Activated Age enabled');
    await body(enabled('new', false), 'rules');
    assert.equal(await enabledBox.isChecked(), true);
    await reply('/activate?id=enabled&screen=rules&context=new', 'Activated Age enabled');
    await body(enabled('done', true), 'rules');
    assert.equal(await enabledBox.isChecked(), true);
    const progress = (label, state, at) => `<main><h1>Loading</h1><span id="bar" role="progressbar"
      aria-label="${label}" aria-valuetext="${state}" data-fm-value-at="${at}">${label} ${state}</span></main>`;
    await stream('screen', 'load');
    await body(progress('Loading', '0%', 100), 'load');
    const bar = page.getByRole('progressbar');
    for (const hard of [false, true]) {
      const at = hard ? 120 : 110;
      await page.evaluate(hard => FM.core.refresh(hard), hard);
      await stream('values', JSON.stringify({__fm_value_at:at,
        bar:JSON.stringify({label:'Preparing', state:'70%', text:'Preparing 70%'})}));
      await body(progress('Loading', '25%', at - 1), 'load');
      assert.equal(await bar.innerText(), 'Preparing 70%');
      assert.equal(await bar.getAttribute('aria-label'), 'Preparing');
      assert.equal(await bar.getAttribute('aria-valuetext'), '70%');
      await stream('values', JSON.stringify({__fm_value_at:at - 2,
        bar:JSON.stringify({label:'Loading', state:'3%', text:'Loading 3%'})}));
      assert.equal(await bar.innerText(), 'Preparing 70%');
    }
    await page.evaluate(() => FM.core.refresh());
    await body(progress('Finishing', '95%', 130), 'load');
    assert.equal(await bar.innerText(), 'Finishing 95%');
    await stream('screen', 'other-load');
    await body(progress('Preparing', '0%', 10), 'other-load');
    assert.equal(await bar.innerText(), 'Preparing 0%');
    const match = (line, at) => `<main><h1 id="fmscore" data-fm-value-at="${at}">${line}</h1></main>`;
    const score = page.locator('#fmscore');
    await stream('screen', 'match');
    await stream('score', 'Porto 1–0 Braga', '205');
    await body(match('Porto 0–0 Braga', 200), 'match');
    assert.equal(await score.innerText(), 'Porto 1–0 Braga');
    await stream('commentary', 'Goal');
    for (const hard of [false, true]) {
      const at = hard ? 230 : 220;
      await page.evaluate(hard => FM.core.refresh(hard), hard);
      await stream('score', 'Porto 1–1 Braga', String(at));
      await body(match('Porto 1–0 Braga', at - 1), 'match');
      assert.equal(await score.innerText(), 'Porto 1–1 Braga');
      assert.equal(await page.locator('#fmlive').innerText(), 'Goal');
    }
    await page.evaluate(() => FM.core.refresh());
    await body(match('Porto 2–1 Braga', 250), 'match');
    await stream('score', 'Porto 1–1 Braga', '240');
    assert.equal(await score.innerText(), 'Porto 2–1 Braga');
    await stream('error', '');
    await stream('open', '');
    await stream('screen', 'match');
    await body(match('Porto 2–1 Braga', 251), 'match');
    assert.equal(await page.locator('#fmlive').innerText(), '');
    await stream('commentary', 'Second half');
    assert.equal(await page.locator('#fmlive').innerText(), 'Second half');
    await stream('score', '', '260');
    assert.equal(await score.innerText(), '');
    await stream('commentary', '__fm_commentary_clear__');
    assert.equal(await page.locator('#fmlive').innerText(), '');
    await stream('screen', 'other-match');
    await body(match('Rio Ave 0–0 Faro', 270), 'other-match');
    assert.equal(await score.innerText(), 'Rio Ave 0–0 Faro');
    const amount = (value, decrement, increment, presets) => `<main><h1>Offer</h1><p>Fee ${value}
      ${presets ? `<select id="fee" aria-label="Fee" data-dd="1"><option>${value}</option></select>` : ''}
      <button type="button" id="${presets ? 'fee_dn' : 'fee'}" ${decrement ? 'onclick="step(\'fee\',-1)"' : 'disabled'}>decrease</button>
      <button type="button" id="fee_up" ${increment ? 'onclick="step(\'fee\',1)"' : 'disabled'}>increase</button>
      </p><button id="other">Other term</button></main>`;
    await stream('screen', 'offer');
    await body(amount('€1', true, true, false), 'offer');
    await page.locator('#fee').press('Enter');
    await reply('/step?id=fee&dir=-1&screen=offer', '€0');
    await reply('/speak', '');
    await body(amount('€0', false, true, false), 'offer');
    assert.equal(await focus(), 'fee_up');
    await page.keyboard.press('Enter');
    await reply('/step?id=fee&dir=1&screen=offer', '€1');
    await reply('/speak', '');
    await body(amount('€1', true, false, false), 'offer');
    assert.equal(await focus(), 'fee');
    await page.keyboard.press('Enter');
    await page.locator('#other').focus();
    await reply('/step?id=fee&dir=-1&screen=offer', '€0');
    await reply('/speak', '');
    await body(amount('€0', false, true, false), 'offer');
    assert.equal(await focus(), 'other');
    await page.evaluate(() => FM.core.refresh());
    await body(amount('€1', true, true, true), 'offer');
    await page.locator('#fee_dn').press('Enter');
    await reply('/step?id=fee&dir=-1&screen=offer', '€0');
    await reply('/speak', '');
    await body(amount('€0', false, true, true), 'offer');
    assert.equal(await focus(), 'fee');
    const days = value => `<main><h1>Holiday</h1><label>Days <input type="number" id="days"
      min="1" max="30" value="${value}" onchange="setvalue('days',this.value)"></label></main>`;
    await stream('screen', 'holiday');
    await body(days(7), 'holiday');
    const duration = page.locator('#days');
    await page.evaluate(() => FM.core.refresh());
    await duration.fill('42');
    await duration.press('Enter');
    await reply('/setvalue?id=days&value=42&screen=holiday', 'Set to 30');
    await reply('/speak?text=Set%20to%2030', '');
    await reply('/body', days(7), {'X-FM-Token':'holiday'});
    assert.equal(await duration.inputValue(), '42');
    await body(days(30), 'holiday');
    assert.equal(await duration.inputValue(), '30');
    assert.equal(await focus(), 'days');
    await duration.fill('15');
    await duration.press('Enter');
    await duration.fill('20');
    await reply('/setvalue?id=days&value=15&screen=holiday', 'Set to 15');
    await reply('/speak?text=Set%20to%2015', '');
    await body(days(15), 'holiday');
    assert.equal(await duration.inputValue(), '20');
    await duration.press('Enter');
    await reply('/setvalue?id=days&value=20&screen=holiday', 'That field is disabled.');
    await reply('/speak?text=That%20field', '');
    await body(days(15), 'holiday');
    assert.equal(await duration.inputValue(), '15');
    const holidayForm = value => days(value).replace('</main>',
      '<button type="button" id="confirmDays" onclick="act(\'confirmDays\')">Confirm</button></main>');
    await page.evaluate(() => FM.core.refresh());
    await body(holidayForm(15), 'holiday');
    for (const [value, outcome] of [[12, 'ok'], [13, 'refused'], [14, 'changed']]) {
      await duration.fill(String(value));
      const start = await page.evaluate(() => requests.length);
      await page.keyboard.press('Tab');
      assert.equal(await focus(), 'confirmDays');
      await page.keyboard.press('Enter');
      assert.deepEqual(await page.evaluate(i => requests.slice(i).map(r => r.url), start),
        ['/setvalue?id=days&value=' + value + '&screen=holiday']);
      await reply('/setvalue?id=days', outcome === 'refused' ? 'That field is disabled.' : 'Set to ' + value);
      await reply('/speak', '');
      assert.equal(await page.evaluate(i => requests.slice(i).filter(r => r.url.startsWith('/activate')).length, start), 0);
      const next = holidayForm(outcome === 'refused' ? 12 : value);
      await reply('/body', outcome === 'changed' ? next.replace('>Confirm<', '>Cancel<') : next,
        {'X-FM-Token':'holiday', 'X-FM-History-Index':'4'});
      if (outcome === 'ok') {
        await reply('/activate?id=confirmDays', 'Activated Confirm');
      } else {
        await reply('/speak?text=The%20', '');
      }
      await body(next, 'holiday');
      assert.equal(await page.evaluate(i => requests.slice(i).filter(r => r.url.startsWith('/activate')).length, start),
        outcome === 'ok' ? 1 : 0);
      assert.equal(await page.evaluate(() => FM.core.textActions.size), 0);
      assert.equal(await focus(), 'confirmDays');
    }
    const interview = (question, first, second) => `<main><h1>Press conference</h1>
      <p id="question" tabindex="-1" data-fm-conversation-question>${question}</p>
      <button id="first" data-fm-conversation-answer onclick="act('first')">${first}</button>
      <button id="second" data-fm-conversation-answer onclick="act('second')">${second}</button></main>`;
    const opening = interview('How did it go?', 'Great', 'Well');
    await stream('screen', 'interview');
    await body(opening, 'interview');
    await page.locator('#first').press('Enter');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await reply('/activate?id=first&screen=interview', 'That answer is no longer available.');
    await reply('/speak?text=That%20answer', '');
    await body(opening, 'interview');
    await reply('/activate?id=second&screen=interview', 'Activated Well');
    await body(interview('What comes next?', 'Training', 'Rest'), 'interview');
    assert.equal(await focus(), 'question');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'first');
    const slider = (value, label) => '<main><h1>Speed</h1><label>Playback <input type="range" id="speed" ' +
      'min="1" max="4" step="1" value="' + value + '" aria-valuetext="' + label +
      '" onchange="setvalue(\'speed\',this.value)"></label></main>';
    await stream('screen', 'speed');
    await body(slider(2, '1x'), 'speed');
    await page.locator('#speed').focus();
    const speed = (at, value, text) => stream('values', JSON.stringify({__fm_value_at:at,
      speed:JSON.stringify({value, min:1, max:4, step:1, text})}));
    await speed(100, 3, '1.5x');
    assert.equal(await page.locator('#speed').inputValue(), '3');
    assert.equal(await page.locator('#speed').getAttribute('aria-valuetext'), '1.5x');
    await page.keyboard.press('ArrowLeft');
    await speed(101, 3, '1.5x');
    assert.equal(await page.locator('#speed').inputValue(), '2');
    assert.equal(await page.locator('#speed').getAttribute('aria-valuetext'), null);
    for (const hard of [false, true]) {
      await page.evaluate(hard => FM.core.refresh(hard), hard);
      await body(slider(3, '1.5x'), 'speed');
      assert.equal(await page.locator('#speed').inputValue(), '2');
      assert.equal(await page.locator('#speed').getAttribute('aria-valuetext'), null);
      assert.equal(await focus(),'speed');
    }
    await speed(102, 2, '1x');
    assert.equal(await page.locator('#speed').getAttribute('aria-valuetext'), '1x');
    await reply('/setvalue?id=speed', 'Set to 1x');
    await reply('/speak?text=Set%20to%201x', '');
    await body(slider(2,'1x'),'speed');
    assert.equal(await focus(),'speed');
    await speed(103, 4, '2x');
    await speed(102, 2, '1x');
    assert.equal(await page.locator('#speed').inputValue(), '4');
    assert.equal(await page.locator('#speed').getAttribute('aria-valuetext'), '2x');
    await page.keyboard.press('ArrowLeft');
    await reply('/setvalue?id=speed', 'That slider is disabled.');
    await reply('/speak?text=That%20slider', '');
    await body(slider(4,'2x'),'speed');
    assert.equal(await page.locator('#speed').inputValue(), '4');
    assert.equal(await page.locator('#speed').getAttribute('aria-valuetext'), '2x');
    const bounds = await page.locator('#speed').boundingBox();
    const y = bounds.y + bounds.height / 2;
    await page.mouse.move(bounds.x + bounds.width - 8, y);
    await page.mouse.down();
    await page.mouse.move(bounds.x + 8, y);
    assert.equal(await page.locator('#speed').inputValue(), '1');
    await speed(104, 4, '2x');
    assert.equal(await page.locator('#speed').inputValue(), '1');
    assert.equal(await page.locator('#speed').getAttribute('aria-valuetext'), null);
    await page.mouse.up();
    await reply('/setvalue?id=speed&value=1', 'Set to 0.75x');
    await reply('/speak?text=Set%20to%200.75x', '');
    await body(slider(1, '0.75x'),'speed');
    assert.equal(await page.locator('#speed').getAttribute('aria-valuetext'), '0.75x');
    assert.equal(await page.evaluate(() => FM.core.sliderDrag), null);
    await page.evaluate(() => {
      const slider = document.getElementById('speed');
      slider.dispatchEvent(new PointerEvent('pointerdown', {pointerId:4, bubbles:true}));
      slider.dispatchEvent(new PointerEvent('pointercancel', {pointerId:4, bubbles:true}));
    });
    await speed(105, 3, '1.5x');
    assert.equal(await page.locator('#speed').inputValue(), '3');
    assert.equal(await page.locator('#speed').getAttribute('aria-valuetext'), '1.5x');
    const timedSlider = (at, value, label) => slider(value, label).replace('id="speed"', 'id="speed" data-fm-value-at="' + at + '"');
    for (const hard of [false, true]) {
      const at = hard ? 120 : 110;
      await page.evaluate(hard => FM.core.refresh(hard), hard);
      await stream('values', JSON.stringify({__fm_value_at:at,
        speed:JSON.stringify({value:5, min:1, max:5, step:1, text:'Faster'})}));
      await body(timedSlider(at - 1, 2, '1x'), 'speed');
      assert.equal(await page.locator('#speed').inputValue(), '5');
      assert.equal(await page.locator('#speed').getAttribute('max'), '5');
      assert.equal(await page.locator('#speed').getAttribute('aria-valuetext'), 'Faster');
      assert.equal(await focus(), 'speed');
    }
    await page.evaluate(() => FM.core.refresh());
    await body(timedSlider(130, 3, '1.5x'), 'speed');
    await speed(129, 2, '1x');
    assert.equal(await page.locator('#speed').inputValue(), '3');
    assert.equal(await page.locator('#speed').getAttribute('aria-valuetext'), '1.5x');
    await stream('screen', 'other-speed');
    await body(timedSlider(20, 1, '0.75x'), 'other-speed');
    assert.equal(await page.locator('#speed').inputValue(), '1');
    assert.equal(await page.locator('#speed').getAttribute('aria-valuetext'), '0.75x');
    for (const hard of [false, true]) {
      const at = hard ? 160 : 140;
      await page.evaluate(() => FM.core.refresh());
      await body(timedSlider(at, 3, '1.5x'), 'other-speed');
      await page.locator('#speed').focus();
      await page.keyboard.press('ArrowLeft');
      await speed(at + 1, 2, '1x');
      await page.evaluate(hard => FM.core.refresh(hard), hard);
      const disabled = timedSlider(at + 2, 0, 'Fixed').replace('min="1" max="4"', 'disabled min="0" max="0"');
      await body(disabled, 'other-speed');
      assert.equal(await page.locator('#speed').isDisabled(), true);
      assert.equal(await page.locator('#speed').inputValue(), '0');
      assert.equal(await page.locator('#speed').getAttribute('aria-valuetext'), 'Fixed');
      await reply('/setvalue?id=speed&value=2', 'That slider is disabled.');
      await reply('/speak?text=That%20slider', '');
      await body(disabled, 'other-speed');
      await page.evaluate(() => FM.core.refresh());
      await body(timedSlider(at + 3, 3, '1.5x'), 'other-speed');
      await page.locator('#speed').focus();
      await page.keyboard.press('ArrowLeft');
      await speed(at + 4, 2, '1x');
      await page.evaluate(hard => FM.core.refresh(hard), hard);
      const restricted = timedSlider(at + 5, 1, 'Slow').replace('max="4"', 'max="1"');
      await body(restricted, 'other-speed');
      assert.equal(await page.locator('#speed').inputValue(), '1');
      assert.equal(await page.locator('#speed').getAttribute('aria-valuetext'), 'Slow');
      await reply('/setvalue?id=speed&value=2', 'Speed unavailable');
      await reply('/speak?text=Speed%20unavailable', '');
      await body(restricted, 'other-speed');
      await page.evaluate(() => FM.core.refresh());
      await body(timedSlider(at + 6, 3, '1.5x'), 'other-speed');
      await page.locator('#speed').focus();
      await page.keyboard.press('ArrowLeft');
      await speed(at + 7, 2, '1x');
      await page.evaluate(hard => FM.core.refresh(hard), hard);
      const stepped = timedSlider(at + 8, 3, 'Normal').replace('step="1"', 'step="2"');
      await body(stepped, 'other-speed');
      assert.equal(await page.locator('#speed').inputValue(), '3');
      assert.equal(await page.locator('#speed').getAttribute('aria-valuetext'), 'Normal');
      await reply('/setvalue?id=speed&value=2', 'Speed unavailable');
      await reply('/speak?text=Speed%20unavailable', '');
      await body(stepped, 'other-speed');
    }
    await stream('screen', 'history-refusal');
    await body(history, 'history-refusal');
    for (const [key, path] of [['Alt+BracketLeft','/history?dir=back'], ['Enter','/activate?id=back']]) {
      await page.locator('#back').focus();
      await page.keyboard.press(key);
      await reply(path, 'back not available');
      await reply('/speak?text=back%20not%20available', '');
      await body(history, 'history-refusal');
      assert.equal(await focus(), 'back');
      assert.equal(await page.evaluate(() => FM.core.historyMove), null);
    }
    await page.keyboard.press('Alt+BracketRight');
    await reply('/history?dir=forward','forward not available');
    await reply('/speak?text=forward%20not%20available','');
    await body(history, 'history-refusal');
    assert.equal(await page.evaluate(() => FM.core.historyMove), null);
    await page.keyboard.press('Alt+BracketLeft');
    await reply('/history?dir=back','');
    await body(history, 'history-refusal');
    assert.equal(await page.evaluate(() => FM.core.historyMove?.direction), 'back');
    await stream('screen', 'squad-menu');
    await body(actions, 'squad-menu');
    const firstGesture = (await contextRequests()).length;
    await contextEvent('#ana', 2);
    await stream('screen', 'another-profile');
    await body(inbox, 'another-profile');
    await stream('screen', 'squad-menu');
    await body(actions, 'squad-menu');
    await contextEvent('#bia', 2);
    assert.equal((await contextRequests()).length, firstGesture + 2);
    const gestureRequests = await page.evaluate(() => requests.length);
    await reply('/contextmenu?id=ana', 'No context menu here.');
    assert.equal(await page.evaluate(() => requests.length), gestureRequests);
    await reply('/contextmenu?id=bia', 'Opened menu');
    await body(menu, 'squad-menu\x1fmenu::');
    assert.equal(await focus(), 'close-menu');
    await page.keyboard.press('Escape');
    await reply('/activate?id=close-menu', 'Activated Close');
    await body(actions,'squad-menu');
    await contextEvent('#ana', 2);
    await stream('screen', 'another-profile');
    await body(inbox, 'another-profile');
    await stream('screen', 'squad-menu');
    await body(actions, 'squad-menu');
    const beforeMenuFailure = await speechCount();
    await page.evaluate(() => {
      const open = requests.filter(r => r.url.startsWith('/contextmenu?id=ana')).at(-1);
      open.finished = true;
      open.reject(Error('Previous menu failed'));
    });
    assert.equal(await speechCount(), beforeMenuFailure);
    assert.equal(await page.evaluate(() => FM.core.refreshing), false);
    const formVisit = '<main><h1>Editor</h1><button id="submit" onclick="act(\'submit\')">Submit</button>' +
      '<label>Choice <input type="radio" id="visit-radio" onchange="actradio(\'visit-radio\')"></label>' +
      '<label>Value <input type="text" id="visit-name" onchange="settext(\'visit-name\',this.value)"></label></main>';
    await stream('screen','edit');
    await body(formVisit, 'edit');
    await page.locator('#submit').press('Enter');
    await page.locator('#visit-radio').press('Space');
    await page.locator('#visit-name').fill('New value');
    await page.keyboard.press('Tab');
    await stream('screen','other');
    await body(inbox, 'other');
    await stream('screen','edit');
    await body(formVisit, 'edit');
    await page.locator('#submit').press('Enter');
    const beforeOldReplies = await speechCount();
    await reply('/activate?id=submit', 'Old refusal.');
    await reply('/activate?id=visit-radio', 'Old option unavailable.');
    await reply('/settext?id=visit-name', 'Set to New value');
    assert.equal(await speechCount(), beforeOldReplies);
    assert.equal(await page.evaluate(() => FM.core.refreshing), false);
    await reply('/activate?id=submit', 'Activated Submit');
    await body(formVisit, 'edit');
    assert.equal(await focus(), 'submit');
    await page.keyboard.press('Enter');
    await stream('screen','other');
    await body(inbox, 'other');
    await stream('screen','edit');
    await body(formVisit, 'edit');
    await page.evaluate(() => {
      const request = requests.filter(r => r.url.startsWith('/activate?id=submit')).at(-1);
      request.finished = true;
      request.reject(Error('Previous activation failed'));
    });
    assert.equal(await speechCount(), beforeOldReplies);
    assert.equal(await page.evaluate(() => FM.core.refreshing), false);
    await page.locator('#submit').press('Enter');
    await stream('screen','edit\x1fnames:1');
    await body(formVisit,'edit\x1fnames:1');
    await reply('/activate?id=submit','Not available.');
    await reply('/speak?text=Not%20available.', '');
    await body(formVisit,'edit\x1fnames:1');
    assert.equal(await speechCount(), beforeOldReplies + 1);
    const tactical = instructions('Hold').replace('<button id="next">', '<select data-spmove="1" aria-label="Move player">' +
      '<option value="">Outside</option><option data-h="Box Threats" value="move-id">Box Threats</option>' +
      '</select><button id="next">');
    await stream('screen', 'tactic-chords');
    await body(tactical, 'tactic-chords');
    await page.locator('#instruction').press('Alt+Enter');
    assert.equal(await page.locator('#instruction').getAttribute('data-loaded'), null);
    await reply('/continue/press', '');
    await body(tactical, 'tactic-chords');
    for (const selector of ['[data-spmove]', '#instruction']) {
      const field = page.locator(selector);
      await field.focus();
      if (selector === '#instruction') {
        await page.keyboard.press('Enter');
        await reply('/speak', '');
      }
      await page.keyboard.press('ArrowDown');
      assert.equal(await field.evaluate(s => s.selectedIndex), 1);
      const start = await page.evaluate(() => window.requests.length);
      await page.keyboard.press('Control+Enter');
      await page.keyboard.press('Meta+Enter');
      await page.keyboard.press('Alt+Enter');
      assert.deepEqual(await page.evaluate(i => window.requests.slice(i).map(r => r.url), start), ['/continue/press']);
      await reply('/continue/press', '');
      await body(tactical, 'tactic-chords');
      assert.equal(await page.evaluate(() => FM.core.dd), null);
    }
    const move = page.locator('[data-spmove]');
    await move.focus();
    await page.keyboard.press('ArrowDown');
    const startMove = await page.evaluate(() => window.requests.length);
    await page.keyboard.down('Enter');
    await reply('/activate?id=move-id', 'Moved player to Box Threats');
    await reply('/speak?text=Moved%20player', '');
    await page.keyboard.down('Enter');
    const moveCount = () => page.evaluate(i => window.requests.slice(i).filter(r => r.url.startsWith('/activate?id=move-id')).length, startMove);
    assert.equal(await moveCount(), 1);
    await page.keyboard.up('Enter');
    await page.keyboard.press('Enter');
    assert.equal(await moveCount(), 1);
    const destination = '<main><h1>Tactics</h1><button id="box">Box Threats, (2/9)</button></main>';
    await body(destination, 'tactic-chords');
    assert.equal(await focus(), 'box');
    await stream('screen', 'instruction-reentry');
    await body(instructions('Hold'), 'instruction-reentry');
    const instruction = page.locator('#instruction');
    await instruction.press('Enter');
    await reply('/speak', '');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await reply('/teaminstructions/set', 'ok');
    await reply('/speak?text=Press%20selected', '');
    const beforeReopen = await page.evaluate(() => window.requests.length);
    await page.keyboard.press('Enter');
    assert.deepEqual(await page.evaluate(i => window.requests.slice(i).map(r => r.url), beforeReopen),
      ['/speak?text=Press%2C%20close%20down']);
    await reply('/speak', '');
    await body(instructions('Press'), 'instruction-reentry');
    assert.equal(await instruction.evaluate(s => s.selectedIndex), 1);
    await page.keyboard.press('Escape');
    await body(instructions('Press'), 'instruction-reentry');
    assert.equal(await focus(), 'instruction');
    assert.equal(await instruction.innerText(), 'Press');
    await page.evaluate(() => FM.core.refresh());
    await body(remoteInstruction, 'instruction-reentry');
    await instruction.press('Enter');
    await reply('/teaminstructions/remotestate', 'idx:0');
    await reply('/speak', '');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.down('Enter');
    await reply('/teaminstructions/remoteset', 'ok');
    await reply('/speak?text=Press%20selected', '');
    assert.equal(await instruction.innerText(), 'check or change');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    assert.equal(await instruction.getAttribute('data-loaded'), null);
    await page.keyboard.press('Enter');
    await reply('/teaminstructions/remotestate', 'idx:1');
    await reply('/speak', '');
    await reply('/body', remoteInstruction, {'X-FM-Token':'instruction-reentry'});
    assert.equal(await instruction.evaluate(s => s.selectedIndex), 1);
    await page.keyboard.press('Escape');
    await body(remoteInstruction, 'instruction-reentry');
    assert.equal(await focus(), 'instruction');
    const threeCards = '<main><h1>Squad</h1>' + ['ana','bia','cai'].map(id =>
      '<button id="' + id + '" aria-expanded="false" onclick="fmplayer(\'' + id + '\')">' + id + '</button>' +
      '<div class="fm-player-panel" id="' + id + '-panel"></div>').join('') + '</main>';
    await stream('screen', 'cards');
    await body(threeCards, 'cards');
    const leaf = name => '<p><button type="button" data-player-leaf="1" onclick="fmpselect(0)">' + name + '</button></p>';
    await page.locator('#ana').press('Enter');
    await reply('/player/panel?id=ana', leaf('Ana'));
    await page.locator('#bia').press('Enter');
    await page.locator('#cai').press('Enter');
    await reply('/player/panel?id=cai', leaf('Cai'));
    await reply('/dropdown/close?id=ana', '');
    const startCard = await page.evaluate(() => window.requests.length);
    await page.evaluate(() => document.querySelector('#ana-panel button')?.click());
    assert.deepEqual(await page.evaluate(i => window.requests.slice(i).map(r => r.url), startCard), []);
    assert.equal(await page.evaluate(() => FM.core.player), 'cai');
    assert.equal(await page.locator('#ana').getAttribute('aria-expanded'), 'false');
    assert.equal(await page.locator('#ana-panel button').count(), 0);
    assert.equal(await page.locator('#cai-panel button').count(), 1);
    assert.equal(await focus(), 'cai');
    await page.keyboard.press('Escape');
    await reply('/dropdown/close?id=cai', '');
    assert.equal(await page.evaluate(() => FM.core.dd), null);
    await page.locator('#cai').press('Enter');
    await reply('/player/panel?id=cai', leaf('Cai'));
    const reopeningCard = await page.evaluate(() => requests.length);
    await page.keyboard.press('Escape');
    await page.keyboard.press('Enter');
    assert.deepEqual(await page.evaluate(i => requests.slice(i).map(r => r.url), reopeningCard),
      ['/dropdown/close?id=cai']);
    await reply('/dropdown/close?id=cai', 'Dropdown closed.');
    await reply('/player/panel?id=cai', leaf('Cai updated'));
    assert.equal(await page.locator('#cai-panel button').innerText(), 'Cai updated');
    await page.keyboard.press('Escape');
    await reply('/dropdown/close?id=cai', 'Dropdown closed.');
    const cardSearch = threeCards.replace('<button id="ana"', '<input id="city" data-sdd="1" role="combobox" aria-label="City" ' +
      'oninput="fmsearch(this)"><ul id="city-lb" role="listbox" hidden></ul><button id="ana"');
    await page.evaluate(() => FM.core.refresh());
    await body(cardSearch, 'cards');
    await page.locator('#city').fill('Lis');
    await page.keyboard.press('ArrowDown');
    await reply('/searchdropdown/open', '');
    await reply('/searchdropdown/filter', '<li role="option" data-index="0">Lisbon</li>');
    const startSearchClose = await page.evaluate(() => window.requests.length);
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'ana');
    await page.keyboard.press('Enter');
    assert.deepEqual(await page.evaluate(i => window.requests.slice(i).map(r => r.url), startSearchClose),
      ['/searchdropdown/close?id=city']);
    await reply('/searchdropdown/close?id=city', 'Search closed.');
    await body(cardSearch, 'cards');
    await reply('/player/panel?id=ana', leaf('Ana'));
    assert.equal(await focus(), 'ana');
    assert.equal(await page.evaluate(() => FM.core.dd), 'ana');
    await page.keyboard.press('Escape');
    await reply('/dropdown/close?id=ana', '');
    for (const cancel of ['Escape', 'Tab', null]) {
      await page.locator('#city').fill('Por');
      await page.keyboard.press('ArrowDown');
      await reply('/searchdropdown/open', '');
      await reply('/searchdropdown/filter', '<li role="option" data-index="0">Porto</li>');
      await page.keyboard.press('Enter');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      const start = await page.evaluate(() => window.requests.length);
      if (cancel) await page.keyboard.press(cancel);
      await reply('/searchdropdown/select', 'Porto selected');
      await reply('/speak?text=Porto%20selected', '');
      await body(cardSearch, 'cards');
      const opened = await page.evaluate(i => window.requests.slice(i).filter(r => r.url.startsWith('/player/panel')).length, start);
      assert.equal(opened, cancel ? 0 : 1);
      if (!cancel) {
        await reply('/player/panel?id=ana', leaf('Ana'));
        await page.keyboard.press('Escape');
        await reply('/dropdown/close?id=ana', '');
      }
      assert.equal(await page.evaluate(() => FM.core.dd), null);
    }
    await page.locator('#ana').press('Enter');
    await page.keyboard.press('Shift+Tab');
    await page.locator('#city').fill('Lima');
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.evaluate(() => FM.core.dd), null);
    await reply('/player/panel?id=ana', leaf('Ana'));
    await reply('/searchdropdown/open', '');
    await reply('/searchdropdown/filter', '<li role="option" data-index="0">Lima</li>');
    assert.equal(await page.evaluate(() => FM.core.dd), 'city');
    assert.equal(await page.locator('#ana-panel button').count(), 0);
    await page.keyboard.press('Escape');
    await reply('/searchdropdown/close', 'Search closed.');
    await body(cardSearch, 'cards');
    const observed = await page.evaluate(() => ({focus:document.activeElement.id, menu:FM.core.dd}));
    const errorsBefore = errors.length;
    const beforeMalformed = await page.evaluate(() => window.requests.length);
    for (const data of ['null', '[1,2]', '{"hasOwnProperty":"invalid"}', '{"ana":null}', '{"ana":{"text":"wrong"}}']) {
      await stream('values', data);
    }
    assert.deepEqual(errors.slice(errorsBefore), []);
    assert.equal(await page.evaluate(() => window.requests.length), beforeMalformed);
    assert.equal(await page.locator('#ana').innerText(), 'ana');
    assert.deepEqual(await page.evaluate(() => ({focus:document.activeElement.id, menu:FM.core.dd})), observed);
    await stream('values', '{"ana":"Ana updated","__fm_value_at":"209"}');
    assert.equal(await page.locator('#ana').innerText(), 'Ana updated');
    await stream('values', '{"ana":"Invalid revision","__fm_value_at":"Infinity"}');
    assert.equal(await page.locator('#ana').innerText(), 'Ana updated');
    await stream('values', '{"ana":"Ana recovered","bia":false,"__fm_value_at":"210"}');
    assert.equal(await page.locator('#ana').innerText(), 'Ana recovered');
    assert.equal(await page.locator('#bia').innerText(), 'bia');
    const liveBody = cardSearch.replace('>ana<', '>Base<');
    const deliverCards = async (at, text) => {
      await reply('/body', liveBody.replace('>Base<', '>' + text + '<'),
        {'X-FM-Token':'cards','X-FM-Screen-At':String(at),'X-FM-History-Index':'4'});
      await page.waitForFunction(() => !FM.core.refreshing);
    };
    await page.evaluate(() => FM.core.refresh());
    await deliverCards(220, 'Fresh');
    await stream('values', JSON.stringify({__fm_value_at:'219',ana:'Old player'}));
    assert.equal(await page.locator('#ana').innerText(), 'Fresh');
    await page.evaluate(() => FM.core.refresh());
    await stream('values', JSON.stringify({__fm_value_at:'223',ana:'Current'}));
    await deliverCards(222, 'Earlier');
    assert.equal(await page.locator('#ana').innerText(), 'Current');
    await stream('values', JSON.stringify({__fm_value_at:'221',ana:'Late'}));
    assert.equal(await page.locator('#ana').innerText(), 'Current');
    await page.locator('#ana').focus();
    await page.evaluate(() => FM.core.refresh(true));
    await stream('values', JSON.stringify({__fm_value_at:'225',ana:'Saved',city:'London'}));
    await deliverCards(224, 'Earlier');
    assert.equal(await page.locator('#ana').innerText(), 'Saved');
    assert.equal(await page.locator('#city').inputValue(), 'London');
    await stream('values', JSON.stringify({__fm_value_at:'224',city:'Old'}));
    assert.equal(await page.locator('#city').inputValue(), 'London');
    await page.evaluate(() => FM.core.refresh());
    await deliverCards(226, 'Newer body');
    assert.equal(await page.locator('#ana').innerText(), 'Newer body');
    assert.equal(await page.evaluate(() => FM.core.liveValues.size), 0);
    await stream('values', JSON.stringify({__fm_value_at:'227',ana:'Different visit'}));
    await stream('screen', 'another-card', '228');
    await body(liveBody, 'another-card');
    assert.equal(await page.locator('#ana').innerText(), 'Base');
    assert.equal(await page.evaluate(() => FM.core.liveValues.size), 0);
    await page.locator('#city').focus();
    await page.evaluate(() => document.getElementById('city').value = 'Edit');
    await stream('values', JSON.stringify({__fm_value_at:'229',city:'Overwrite'}));
    assert.equal(await page.locator('#city').inputValue(), 'Edit');
    assert.equal(await focus(), 'city');
    await page.evaluate(() => FM.core.refresh());
    await stream('values', JSON.stringify({__fm_value_at:'232',newLabel:'Newest label'}));
    await stream('values', JSON.stringify({__fm_value_at:'231',newLabel:'Stale label'}));
    await stream('values', JSON.stringify({__fm_value_at:'233',newOption:'Updated',gone:'Removed'}));
    await reply('/body', liveBody + '<p id="newLabel">Previous label</p>',
      {'X-FM-Token':'another-card','X-FM-Screen-At':'231','X-FM-History-Index':'4'});
    assert.equal(await page.locator('#newLabel').innerText(), 'Newest label');
    assert.equal(await page.locator('#city').inputValue(), 'Edit');
    assert.equal(await page.evaluate(() => FM.core.pendingValues.size), 0);
    await stream('screen', 'another-report', '234');
    await stream('values', JSON.stringify({__fm_value_at:'236',ana:'New report',newOption:'Updated'}));
    assert.equal(await page.locator('#ana').innerText(), 'Base');
    await reply('/body', liveBody + '<select id="newOption" data-dd="1"><option>Initial</option></select>',
      {'X-FM-Token':'another-report','X-FM-Screen-At':'235','X-FM-History-Index':'4'});
    assert.equal(await page.locator('#ana').innerText(), 'New report');
    assert.equal(await page.locator('#newOption').innerText(), 'Updated');
    assert.equal(await page.evaluate(() => FM.core.pendingValues.size), 0);
    await page.evaluate(() => FM.core.refresh());
    await stream('values', JSON.stringify({__fm_value_at:'237',newLabel:'Old report'}));
    await reply('/body', liveBody + '<p id="newLabel">Newest body</p>',
      {'X-FM-Token':'another-report','X-FM-Screen-At':'238','X-FM-History-Index':'4'});
    assert.equal(await page.locator('#newLabel').innerText(), 'Newest body');
    assert.equal(await page.evaluate(() => FM.core.pendingValues.size), 0);
    await page.evaluate(() => FM.core.refresh());
    await reply('/body', liveBody, {'X-FM-Token':'optimistic','X-FM-Screen-At':'240','X-FM-History-Index':'4'});
    await page.evaluate(() => FM.core.refresh());
    await stream('values', JSON.stringify({__fm_value_at:'242',ana:'Latest card'}));
    await reply('/body', liveBody, {'X-FM-Token':'optimistic','X-FM-Screen-At':'241','X-FM-History-Index':'4'});
    assert.equal(await page.locator('#ana').innerText(), 'Latest card');
    await stream('screen', 'optimistic', '239');
    if (await page.evaluate(() => FM.core.refreshing)) {
      await reply('/body', liveBody, {'X-FM-Token':'optimistic','X-FM-Screen-At':'241','X-FM-History-Index':'4'});
    }
    assert.equal(await page.locator('#ana').innerText(), 'Latest card');
    await stream('screen', 'new-visit', '243');
    await stream('values', JSON.stringify({__fm_value_at:'245',ana:'New visit'}));
    assert.equal(await page.locator('#ana').innerText(), 'Latest card');
    await reply('/body', liveBody, {'X-FM-Token':'new-visit','X-FM-Screen-At':'244','X-FM-History-Index':'4'});
    assert.equal(await page.locator('#ana').innerText(), 'New visit');
    await stream('screen', 'text-edit', '250');
    await body(form('Club', 'Existing'), 'text-edit');
    await name.fill('Unavailable name');
    await page.keyboard.press('Tab');
    await name.focus();
    await reply('/settext?id=name&screen=text-edit&value=Unavailable%20name', 'Could not set this field.');
    await reply('/speak', '');
    await body(form('Club', 'Existing'), 'text-edit');
    assert.equal(await name.inputValue(), 'Existing');
    assert.equal(await focus(), 'name');
    await name.fill('Typed');
    await page.keyboard.press('Tab');
    await name.focus();
    await page.evaluate(() => FM.core.refresh());
    await reply('/settext?id=name&screen=text-edit&value=Typed', 'Set to Normalized');
    await reply('/speak', '');
    await reply('/body', form('Club', 'Existing'), {'X-FM-Token':'text-edit'});
    assert.equal(await name.inputValue(), 'Typed');
    await body(form('Club', 'Normalized'), 'text-edit');
    assert.equal(await name.inputValue(), 'Normalized');
    await name.fill('First');
    await page.keyboard.press('Tab');
    await name.fill('Newer draft');
    await reply('/settext?id=name&screen=text-edit&value=First', 'Set to First');
    await reply('/speak', '');
    await body(form('Club', 'First'), 'text-edit');
    assert.equal(await name.inputValue(), 'Newer draft');
    assert.equal(await focus(), 'name');
    assert.equal(await page.evaluate(() => FM.core.toggles.name), undefined);
    await page.keyboard.press('Tab');
    await reply('/settext?id=name&screen=text-edit&value=Newer%20draft', 'Set to Newer draft');
    await reply('/speak', '');
    await body(form('Club', 'Newer draft'), 'text-edit');
    assert.equal(await page.evaluate(() => requests.filter(r => r.url.startsWith('/settext?id=name&screen=text-edit')).length), 4);
    const orderStart = await page.evaluate(() => requests.length);
    await name.fill('Alpha');
    await page.keyboard.press('Tab');
    await name.fill('Beta');
    await page.keyboard.press('Tab');
    await reply('/settext?id=name&screen=text-edit&value=Beta', 'Set to Beta');
    await reply('/speak?text=Set%20to%20Beta', '');
    await body(form('Club', 'Beta'), 'text-edit');
    await reply('/settext?id=name&screen=text-edit&value=Alpha', 'Set to Alpha');
    assert.deepEqual(await page.evaluate(i => requests.slice(i).filter(r => r.url.startsWith('/speak')).map(r => r.url), orderStart),
      ['/speak?text=Set%20to%20Beta']);
    await body(form('Club', 'Beta'), 'text-edit');
    assert.equal(await name.inputValue(), 'Beta');
    await name.fill('Gamma');
    await page.keyboard.press('Tab');
    await name.fill('Delta');
    await page.keyboard.press('Tab');
    await reply('/settext?id=name&screen=text-edit&value=Gamma', 'Set to Gamma');
    await reply('/body', form('Club', 'Gamma'), {'X-FM-Token':'text-edit'});
    await reply('/settext?id=name&screen=text-edit&value=Delta', 'Set to Delta');
    await reply('/speak?text=Set%20to%20Delta', '');
    await body(form('Club', 'Delta'), 'text-edit');
    assert.deepEqual(await page.evaluate(i => requests.slice(i).filter(r => r.url.startsWith('/speak')).map(r => r.url), orderStart),
      ['/speak?text=Set%20to%20Beta', '/speak?text=Set%20to%20Delta']);
    assert.equal(await name.inputValue(), 'Delta');
    const submitForm = value => form('Club', value).replace('</main>',
      '<button type="button" id="saveText" onclick="act(\'saveText\')">Confirm</button></main>');
    await page.evaluate(() => FM.core.refresh());
    await body(submitForm('Delta'), 'text-edit');
    await name.fill('Final');
    const finalStart = await page.evaluate(() => requests.length);
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'saveText');
    await page.keyboard.press('Enter');
    assert.deepEqual(await page.evaluate(i => requests.slice(i).map(r => r.url), finalStart),
      ['/settext?id=name&screen=text-edit&value=Final']);
    await reply('/settext?id=name&screen=text-edit&value=Final', 'Set to Final');
    await reply('/speak?text=Set%20to%20Final', '');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(i => requests.slice(i).filter(r => r.url.startsWith('/activate')).length, finalStart), 0);
    await body(submitForm('Final'), 'text-edit');
    await reply('/activate?id=saveText', 'Activated Confirm');
    await body(submitForm('Final'), 'text-edit');
    for (const mode of ['refused', 'replaced', 'left']) {
      await name.fill(mode);
      const start = await page.evaluate(() => requests.length);
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      if (mode === 'left') {
        await stream('screen', 'different-form', '255');
        await body(submitForm('Other'), 'different-form');
        await reply('/settext?id=name&screen=text-edit&value=left', 'Set to left');
      } else {
        await reply('/settext?id=name&screen=text-edit&value=' + mode,
          mode === 'refused' ? 'Could not set this field.' : 'Set to replaced');
        await reply('/speak', '');
        const current = mode === 'refused' ? submitForm('Final') : submitForm('replaced').replace('>Confirm<', '>Delete<');
        await reply('/body', current, {'X-FM-Token':'text-edit','X-FM-History-Index':'4'});
        await reply('/speak?text=The%20' + (mode === 'refused' ? 'text%20change' : 'action'), '');
        await body(submitForm('Final'), 'text-edit');
      }
      assert.equal(await page.evaluate(i => requests.slice(i).filter(r => r.url.startsWith('/activate')).length, start), 0);
      assert.equal(await page.evaluate(() => FM.core.textActions.size), 0);
    }
    await stream('screen', 'text-edit');
    await body(submitForm('Final'), 'text-edit');
    await name.fill('OldVisit');
    await page.keyboard.press('Tab');
    const oldSubmit = await page.evaluate(() => requests.length);
    await page.keyboard.press('Enter');
    await page.evaluate(() => FM.core.refresh());
    await body(submitForm('Other'), 'different-form');
    await page.evaluate(() => FM.core.refresh());
    await body(submitForm('Final'), 'text-edit');
    await reply('/settext?id=name&screen=text-edit&value=OldVisit', 'Set to OldVisit');
    assert.deepEqual(await page.evaluate(i => requests.slice(i).filter(r => r.url.startsWith('/activate')), oldSubmit), []);
    // An edit reply can arrive before the resulting form. A following
    // action still belongs to the button that was visible on entry.
    await page.evaluate(() => FM.core.refresh());
    await body(submitForm('Base'), 'text-edit');
    await name.fill('AfterAck');
    await page.keyboard.press('Tab');
    await reply('/settext?id=name&screen=text-edit&value=AfterAck', 'Set to AfterAck');
    await reply('/speak?text=Set%20to%20AfterAck', '');
    const afterWrite = await page.evaluate(() => requests.length);
    await page.keyboard.press('Enter');
    assert.deepEqual(await page.evaluate(i => requests.slice(i).map(r => r.url), afterWrite), []);
    await reply('/body', submitForm('AfterAck').replace('>Confirm<', '>Delete<'),
      {'X-FM-Token':'text-edit','X-FM-History-Index':'4'});
    await reply('/speak?text=The%20action%20changed', '');
    await body(submitForm('AfterAck'), 'text-edit');
    assert.deepEqual(await page.evaluate(i => requests.slice(i).filter(r => r.url.startsWith('/activate')), afterWrite), []);
    await name.fill('Unverified');
    await page.keyboard.press('Tab');
    const unverified = await page.evaluate(() => requests.length);
    await page.keyboard.press('Enter');
    await reply('/settext?id=name&screen=text-edit&value=Unverified', 'Set to Unverified');
    await reply('/speak?text=Set%20to%20Unverified', '');
    await page.evaluate(() => {
      const read = requests.find(r => r.url.startsWith('/body') && !r.finished);
      read.finished = true;
      read.reject(Error('Form unavailable'));
    });
    await reply('/clientlog', '');
    assert.deepEqual(await page.evaluate(i => requests.slice(i).filter(r => r.url.startsWith('/activate')), unverified), []);
    await reply('/speak?text=The%20text%20change', '');
    await body(submitForm('Unverified'), 'text-edit');
    assert.equal(await page.evaluate(() => FM.core.textActions.size), 0);
    await stream('screen', 'text-edit');
    await body(form('Club', 'Delta'), 'text-edit');
    await page.evaluate(() => FM.core.refresh());
    const startBack = await page.evaluate(() => requests.length);
    await page.keyboard.press('Alt+BracketLeft');
    assert.equal(await page.evaluate(() => FM.core.historyMove?.waiting), true);
    await stream('screen', 'destination', '260');
    await reply('/body', form('Club','Old'), {'X-FM-Token':'text-edit','X-FM-Screen-At':'259','X-FM-History-Index':'4'});
    await body(form('Club','New'), 'destination');
    assert.deepEqual(await page.evaluate(i => requests.slice(i).filter(r => r.url.startsWith('/history')).map(r => r.url), startBack), []);
    assert.equal(await page.evaluate(() => FM.core.historyMove), null);
    await reply('/speak?text=The%20current%20screen%20changed', '');
    await page.evaluate(() => FM.core.refresh());
    await page.keyboard.press('Alt+BracketRight');
    await stream('screen', 'intermediate', '261');
    await stream('screen', 'destination', '262');
    await reply('/body', form('Club', 'New'), {'X-FM-Token':'destination','X-FM-Screen-At':'259','X-FM-History-Index':'4'});
    await body(form('Club', 'New'), 'destination');
    await reply('/speak?text=The%20current%20screen%20changed', '');
    assert.equal(await page.evaluate(() => FM.core.historyMove), null);
    assert.deepEqual(await page.evaluate(i => requests.slice(i).filter(r => r.url.startsWith('/history')), startBack), []);
    await page.evaluate(() => FM.core.refresh());
    await page.keyboard.press('Alt+BracketLeft');
    await reply('/body', form('Club', 'New'), {'X-FM-Token':'destination\x1fnames:2','X-FM-Screen-At':'263','X-FM-History-Index':'4'});
    await reply('/history?dir=back', 'back not available');
    await reply('/speak?text=back%20not%20available', '');
    await body(form('Club', 'New'), 'destination\x1fnames:2');
    assert.equal(await page.evaluate(() => FM.core.historyMove), null);
    await stream('screen', 'remote-reopen');
    await body(remoteInstruction, 'remote-reopen');
    await instruction.press('ArrowDown');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Home');
    await reply('/teaminstructions/remotestate', 'idx:1');
    assert.equal(await instruction.getAttribute('data-loaded'), '1');
    assert.equal(await instruction.evaluate(s => s.selectedIndex), 0);
    await reply('/speak?text=Hold%2C%20remain', '');
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => FM.core.dd), null);
    for (const reopen of [false, true]) {
      await instruction.press('End');
      await page.keyboard.press('Tab');
      assert.equal(await focus(), 'next');
      await page.keyboard.press('Shift+Tab');
      assert.equal(await focus(), 'instruction');
      if (reopen) await page.keyboard.press('Enter');
      await reply('/teaminstructions/remotestate', 'idx:0');
      assert.equal(await instruction.getAttribute('data-loaded'), reopen ? '1' : null);
      if (reopen) {
        assert.equal(await instruction.evaluate(s => s.selectedIndex), 0);
        await reply('/speak?text=Hold%2C%20remain', '');
        await page.keyboard.press('Escape');
      }
      assert.equal(await page.evaluate(() => FM.core.dd), null);
    }
    await stream('screen', 'same-squad', '270');
    await reply('/body', inbox, {'X-FM-Token':'same-squad','X-FM-Screen-At':'271','X-FM-History-Index':'4'});
    await page.locator('#next').focus();
    await stream('error','');
    await page.evaluate(() => FM.core.refresh());
    await stream('open','');
    await stream('screen','same-squad','0');
    await reply('/body', modal, {'X-FM-Token':'missed-dialog','X-FM-Screen-At':'272','X-FM-History-Index':'5'});
    assert.equal(await page.evaluate(() => FMTOKEN), 'same-squad');
    assert.equal(await focus(), 'next');
    await reply('/body', inbox, {'X-FM-Token':'same-squad','X-FM-Screen-At':'274','X-FM-History-Index':'4'});
    assert.equal(await focus(), 'next');
    await stream('error','');
    await stream('open','');
    await page.evaluate(() => FM.core.refresh());
    const observedVisit = await page.evaluate(() => FM.core.screenEventRevision);
    await stream('screen','same-squad','0');
    await reply('/body', inbox.replace('Next', 'Updated'), {'X-FM-Token':'same-squad','X-FM-Screen-At':'275','X-FM-History-Index':'4'});
    assert.equal(await page.locator('#next').innerText(), 'Updated');
    assert.equal(await page.evaluate(() => FM.core.screenEventRevision), observedVisit);
    await body(inbox, 'same-squad');
    await stream('screen', 'same-instruction','276');
    await body(instructions('Hold'), 'same-instruction');
    await instruction.press('ArrowDown');
    await reply('/speak?text=Press%2C%20close', '');
    await stream('error','');
    await stream('open','');
    await stream('screen','same-instruction','0');
    assert.equal(await instruction.evaluate(s => s.selectedIndex), 1);
    assert.equal(await page.evaluate(() => FM.core.ddpend), true);
    await page.keyboard.press('Escape');
    await body(instructions('Hold'), 'same-instruction');
    assert.equal(await focus(), 'instruction');
    const ruleToggle = (context, label) => '<main><h1>Player search</h1><button id="connector" type="button" ' +
      'data-fm-command-context="' + context + '" onclick="act(\'connector\')">' + label + '</button></main>';
    await stream('screen', 'condition-button', '290');
    await body(ruleToggle('prior', 'And'), 'condition-button');
    const commandButton = page.locator('#connector');
    await commandButton.press('Enter');
    await page.evaluate(() => FM.core.refresh());
    await body(ruleToggle('next', 'Or'), 'condition-button');
    assert.equal(await focus(), 'connector');
    const secondCommand = await page.evaluate(() => requests.length);
    await commandButton.press('Enter');
    assert.deepEqual(await page.evaluate(start => requests.slice(start).map(r => r.url), secondCommand),
      ['/activate?id=connector&screen=condition-button&context=next']);
    await reply('/activate?id=connector&screen=condition-button&context=prior', 'The prior condition changed.');
    await body(ruleToggle('next', 'Or'), 'condition-button');
    assert.equal(await page.evaluate(start => requests.slice(start).some(r => r.url.startsWith('/speak')), secondCommand), false);
    await commandButton.press('Enter');
    assert.equal(await page.evaluate(start => requests.slice(start).filter(r => r.url.startsWith('/activate')).length, secondCommand), 1);
    await reply('/activate?id=connector&screen=condition-button&context=next', 'Activated Or');
    await body(ruleToggle('latest', 'And'), 'condition-button');
    assert.equal(await commandButton.innerText(), 'And');
    for (const operation of ['checkbox', 'failure']) {
      const selector = operation === 'checkbox' ? enabledBox : commandButton;
      const id = operation === 'checkbox' ? 'enabled' : 'connector';
      const render = context => operation === 'checkbox' ? enabled(context, false) : ruleToggle(context, 'And');
      await page.evaluate(() => FM.core.refresh());
      await body(render('former'), 'condition-button');
      await selector.press(operation === 'checkbox' ? 'Space' : 'Enter');
      await page.evaluate(() => FM.core.refresh());
      await body(render('replacement'), 'condition-button');
      const beforeReply = await page.evaluate(() => requests.length);
      const url = '/activate?id=' + id + '&screen=condition-button&context=former';
      if (operation === 'checkbox') await reply(url, 'Old condition unavailable.');
      else await page.evaluate(url => {
        const request = requests.find(r => r.url === url && !r.finished);
        request.finished = true;
        request.reject(new Error('Lost reply'));
      }, url);
      await body(render('replacement'), 'condition-button');
      assert.equal(await page.evaluate(start => requests.slice(start).some(r => r.url.startsWith('/speak')), beforeReply), false);
      assert.equal(await focus(), id);
    }
    const stepValue = (context, value) => '<main><h1>Search</h1><select id="skill" aria-label="Passing value" data-dd="1" ' +
      'data-fm-command-context="' + context + '"><option>' + value + '</option></select>' +
      '<button id="skill_up" type="button" onclick="step(\'skill\',1)">increase</button></main>';
    await stream('screen', 'condition-step', '292');
    await body(stepValue('old-step', 11), 'condition-step');
    const increase = page.locator('#skill_up');
    await increase.press('Enter');
    await page.evaluate(() => FM.core.refresh());
    await body(stepValue('new-step', 15), 'condition-step');
    await increase.press('Enter');
    const stepStart = await page.evaluate(() => requests.length);
    const stepPath = '/step?id=skill&dir=1&screen=condition-step&context=';
    await reply(stepPath + 'new-step', '16');
    await reply('/speak?text=16', '');
    await body(stepValue('updated-step', 16), 'condition-step');
    await reply(stepPath + 'old-step', '12');
    await body(stepValue('updated-step', 16), 'condition-step');
    assert.deepEqual(await page.evaluate(start => requests.slice(start).filter(r => r.url.startsWith('/speak')).map(r => r.url), stepStart),
      ['/speak?text=16']);
    assert.equal(await focus(), 'skill_up');
    await increase.press('Enter');
    await increase.press('Enter');
    const pendingSteps = await page.evaluate(() => requests.length);
    await reply(stepPath + 'updated-step', '17');
    await body(stepValue('updated-step', 17), 'condition-step');
    await reply(stepPath + 'updated-step', '18');
    await reply('/speak?text=18', '');
    await body(stepValue('last-step', 18), 'condition-step');
    assert.deepEqual(await page.evaluate(start => requests.slice(start).filter(r => r.url.startsWith('/speak')).map(r => r.url), pendingSteps),
      ['/speak?text=18']);
    assert.equal(await page.evaluate(() => FM.core.toggles.skill), undefined);
    const reusedReport = inbox.replaceAll('open', 'departed');
    const previousAction = await page.evaluate(() => requests.length);
    await stream('screen', 'old-report', '300');
    await body(reusedReport, 'old-report');
    await page.locator('#departed').press('Enter');
    await page.evaluate(() => FM.core.refresh());
    await body(reusedReport, 'intermediate-report');
    await page.evaluate(() => FM.core.refresh());
    await body(reusedReport, 'old-report');
    const restoredAction = await page.evaluate(() => requests.length);
    await reply('/activate?id=departed&screen=old-report', 'The old action was refused.');
    assert.deepEqual(await page.evaluate(start => requests.slice(start).map(r => r.url), restoredAction), []);
    assert.equal(await page.evaluate(() => FM.core.buttonActions.size), 0);
    assert.equal(await page.evaluate(start => requests.slice(start).filter(r => r.url.startsWith('/activate')).length, previousAction), 1);
    const repeatedForm = reusedReport.replace('</main>', '<input type="radio" id="r" aria-label="Rule" onclick="actradio(\'r\')"></main>');
    await page.evaluate(() => FM.core.refresh());
    await body(repeatedForm, 'old-report');
    await page.locator('#r').press('Space');
    await page.locator('#departed').press('Enter');
    await page.evaluate(() => { FM.core.settext('query','Old edit'); });
    await page.waitForFunction(() => requests.some(r => r.url.startsWith('/activate?id=departed') && !r.finished));
    await page.evaluate(() => FM.core.refresh());
    await body(repeatedForm, 'different-form');
    await page.evaluate(() => FM.core.refresh());
    await body(repeatedForm, 'old-report');
    const oldReplies = await page.evaluate(() => requests.length);
    await reply('/activate?id=r&screen=old-report', 'Outdated selection');
    await reply('/settext?id=query&screen=old-report', 'Set to Old edit');
    await page.evaluate(() => {
      const request = requests.find(r => r.url.startsWith('/activate?id=departed') && !r.finished);
      request.finished = true;
      request.reject(new Error('Lost reply'));
    });
    await reply('/clientlog', '');
    assert.deepEqual(await page.evaluate(start => requests.slice(start).map(r => r.url), oldReplies), ['/clientlog']);
    await page.locator('#departed').press('Enter');
    await page.evaluate(() => FM.core.refresh());
    await body(repeatedForm, 'old-report\x1fnames:2');
    await reply('/activate?id=departed&screen=old-report', 'Current action failed.');
    await reply('/speak?text=Current%20action%20failed', '');
    await body(repeatedForm, 'old-report\x1fnames:2');
    assert.equal(await focus(), 'departed');
    await stream('screen', 'readouts');
    await body(controls(300, false, 'Continue'), 'readouts');
    await page.locator('#continue').press('Alt+i');
    await page.keyboard.press('Alt+Backslash');
    await page.keyboard.press('Alt+7');
    await page.evaluate(() => FM.core.refresh());
    await body(controls(301, false, 'Continue'), 'elsewhere');
    await page.evaluate(() => FM.core.refresh());
    await body(controls(302, false, 'Continue'), 'readouts');
    assert.equal(await focus(), 'continue');
    const afterReturn = await page.evaluate(() => requests.length);
    await reply('/describe?id=continue', 'Previous action');
    await reply('/continue', 'Previous status');
    await reply('/matchchord?digit=7', 'Previous distance');
    assert.deepEqual(await page.evaluate(start => requests.slice(start).map(r => r.url), afterReturn), []);
    await page.keyboard.press('Alt+7');
    await reply('/matchchord?digit=7', 'Current distance');
    await reply('/speak?text=Current%20distance', '');
    await page.keyboard.press('Alt+Backslash');
    await page.keyboard.press('Alt+i');
    await page.evaluate(() => FM.core.refresh());
    await body(controls(303, false, 'Continue'), 'readouts\x1fnames:1');
    await reply('/continue', 'Current status');
    await reply('/speak?text=Current%20status', '');
    await reply('/describe?id=continue', 'Current action');
    await reply('/speak?text=Current%20action', '');
    await page.keyboard.press('Alt+h');
    await page.keyboard.press('Control+2');
    await page.keyboard.press('Alt+Enter');
    await page.evaluate(() => FM.core.refresh());
    await body(controls(304, false, 'Continue'), 'other-menu');
    await page.evaluate(() => FM.core.refresh());
    await body(controls(305, false, 'Continue'), 'readouts');
    const afterShortcuts = await page.evaluate(() => requests.length);
    await reply('/holiday', 'Previous holiday refusal');
    await reply('/bookmark?slot=2', 'Previous bookmark refusal');
    await reply('/continue/press?context=Continue', 'Previous continue refusal');
    assert.deepEqual(await page.evaluate(start => requests.slice(start).map(r => r.url), afterShortcuts), []);
    assert.equal(await page.evaluate(() => FM.continuebtn.pending), false);
    await page.keyboard.press('Alt+Enter');
    await reply('/continue/press?context=Continue', 'Current refusal');
    await reply('/speak?text=Current%20refusal', '');
    await body(controls(306, false, 'Continue'), 'readouts');
    for (const afterDeparture of [false, true]) {
      if (afterDeparture) {
        await page.evaluate(() => FM.core.refresh());
        await body(controls(307, false, 'Continue'), 'other-menu');
        await page.evaluate(() => FM.core.refresh());
        await body(controls(308, false, 'Continue'), 'readouts');
      }
      const beforePress = await speechCount();
      await page.keyboard.press('Alt+Enter');
      await page.keyboard.press('Alt+Enter');
      await reply('/continue/press?context=Continue', 'Current refusal');
      if (afterDeparture) await reply('/speak?text=Current%20refusal', '');
      await body(controls(309, false, 'Continue'), 'readouts');
      assert.equal(await speechCount(), beforePress + Number(afterDeparture));
      assert.equal(await page.evaluate(() => requests.filter(r => !r.finished && r.url.startsWith('/continue/press')).length), 0);
    }
    await stream('screen','shortcut-visit');
    await body(shortcut('Key assignment'), 'shortcut-visit');
    const field = page.locator('#shortcut');
    await field.focus();
    await page.keyboard.down('Control');
    await page.keyboard.press('KeyL');
    await page.keyboard.up('Control');
    await page.evaluate(() => FM.core.refresh());
    await body(shortcut('Other key'), 'other-shortcut');
    await page.evaluate(() => FM.core.refresh());
    await body(shortcut('Key assignment'), 'shortcut-visit');
    const pastCapture = await page.evaluate(() => requests.length);
    await reply('/settext?id=shortcut&screen=shortcut-visit&value=Control', 'The binding changed.');
    await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 0)));
    assert.deepEqual(await page.evaluate(start => requests.slice(start).map(r => r.url), pastCapture), []);
    await page.evaluate(() => FM.keycapture.queue);
    assert.equal(await focus(), 'shortcut');
    const newCapture = await page.evaluate(() => requests.length);
    await page.keyboard.down('Control');
    await page.keyboard.press('KeyJ');
    await page.keyboard.up('Control');
    await reply('/settext?id=shortcut&screen=shortcut-visit&value=Control', 'Set to Control');
    await reply('/settext?id=shortcut&screen=shortcut-visit&value=KeyJ', 'Set to Control+J');
    await reply('/body', shortcut('Key assignment'), {'X-FM-Token':'shortcut-visit'});
    await body(shortcut('Key assignment').replace('data-keycapture="1"', 'readonly data-keycapture="1"'), 'shortcut-visit');
    await page.evaluate(() => FM.keycapture.queue);
    assert.deepEqual(await page.evaluate(start => requests.slice(start).filter(r => r.url.startsWith('/settext')).map(r => r.url), newCapture),
      ['/settext?id=shortcut&screen=shortcut-visit&value=Control', '/settext?id=shortcut&screen=shortcut-visit&value=KeyJ']);
    assert.equal(await field.getAttribute('readonly'), '');
    await stream('screen', 'live-score', '400');
    await reply('/body', match('Porto 0–0 Braga',401), {'X-FM-Token':'live-score','X-FM-Screen-At':'402'});
    for (const invalid of ['Infinity', 'NaN', '-1', '3.5', '9007199254740992']) {
      await stream('score', 'Invalid', invalid);
      assert.equal(await score.innerText(), 'Porto 0–0 Braga');
    }
    await stream('score', 'Porto 1–0 Braga', '405');
    assert.equal(await score.innerText(), 'Porto 1–0 Braga');
    await stream('screen', 'set-piece', '410');
    await body(takers(['Ana','Bia']), 'set-piece');
    await page.locator('#up1').press('Enter');
    await page.evaluate(() => FM.core.refresh());
    await body(inbox, 'other-view');
    await page.evaluate(() => FM.core.refresh());
    await body(takers(['Bia','Ana']), 'set-piece');
    await page.locator('#up1').focus();
    const newSetPiece = await page.evaluate(() => requests.length);
    await reply('/activate?id=up1&screen=set-piece', 'Activated Up');
    assert.deepEqual(await page.evaluate(start => requests.slice(start).map(r => r.url), newSetPiece), []);
    assert.equal(await page.evaluate(() => FM.takers.pending), null);
    assert.equal(await focus(), 'up1');
    const protectedPage = '<main><h1>Manager</h1><input id="entry" type="password" aria-label="Protected" ' +
      'autocomplete="off" onchange="settext(\'entry\',this.value,true)"></main>';
    const ordinaryPage = '<main><h1>Manager</h1><input id="entry" type="text" aria-label="Name" ' +
      'value="New name" onchange="settext(\'entry\',this.value)"></main>';
    await stream('screen', 'protected-form', '430');
    await body(protectedPage, 'protected-form');
    const entry = page.locator('#entry');
    await entry.fill('fixture-only-secret');
    const beforeReplacement = await page.evaluate(() => requests.length);
    await page.evaluate(() => FM.core.refresh());
    await body(ordinaryPage, 'protected-form');
    assert.equal(await entry.getAttribute('type'), 'text');
    assert.equal(await entry.inputValue(), 'New name');
    await page.keyboard.press('Tab');
    assert.deepEqual(await page.evaluate(start => requests.slice(start).filter(r => r.url.startsWith('/settext')).map(r => r.url), beforeReplacement), []);
    await entry.fill('New draft');
    await page.evaluate(() => FM.core.refresh());
    await body(protectedPage, 'protected-form');
    assert.equal(await entry.getAttribute('type'), 'password');
    assert.equal(await entry.inputValue(), '');
    await entry.fill('fixture-only-secret');
    await page.evaluate(() => FM.core.refresh());
    await body(protectedPage, 'protected-form');
    assert.equal(await entry.inputValue(), 'fixture-only-secret');
    await page.evaluate(() => FM.core.refresh());
    await body(protectedPage.replace('type="password"', 'type="password" disabled'), 'protected-form');
    assert.equal(await entry.inputValue(), '');
    assert.equal(await entry.isDisabled(), true);
    await page.evaluate(() => FM.core.refresh());
    await body(protectedPage, 'protected-form');
    await entry.fill('fixture-only-secret');
    await page.evaluate(() => FM.core.refresh());
    await body(protectedPage.replace('aria-label="Protected"', 'aria-label="Different field"'), 'protected-form');
    assert.equal(await entry.inputValue(), '');
    assert.equal(await entry.getAttribute('aria-label'), 'Different field');
    const secured = (context) => protectedPage
      .replace('type="password"', 'type="password" data-fm-command-context="' + context + '"')
      .replace('</main>', '<button id="join" type="button" onclick="act(\'join\')">Join</button></main>');
    for (const result of ['accepted','refused']) {
      await page.evaluate(() => FM.core.refresh());
      await body(secured('first'), 'protected-form');
      await entry.fill('fixture-only-' + result);
      const start = await page.evaluate(() => requests.length);
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      assert.deepEqual(await page.evaluate(i => requests.slice(i).map(r => r.url), start),
        ['/settext?id=entry&screen=protected-form&protected=1&context=first']);
      await reply('/settext?id=entry', result === 'accepted' ? 'Password updated.' : 'That protected field changed.');
      await reply('/speak', '');
      assert.equal(await page.evaluate(i => requests.slice(i).filter(r => r.url.startsWith('/activate')).length, start), 0);
      await reply('/body', secured(result === 'accepted' ? 'first' : 'second'),
        {'X-FM-Token':'protected-form','X-FM-History-Index':'4'});
      if (result === 'accepted') await reply('/activate?id=join', 'Activated Join');
      else await reply('/speak?text=The%20text%20change', '');
      await body(secured('second'), 'protected-form');
      assert.equal(await entry.inputValue(), '');
      assert.equal(await page.evaluate(i => requests.slice(i).filter(r => r.url.startsWith('/activate')).length, start),
        result === 'accepted' ? 1 : 0);
      assert.equal(await page.evaluate(i => requests.slice(i).some(r => r.url.includes('fixture-only-')), start), false);
    }
    await stream('screen','menu-visit','450');
    await body(actions,'menu-visit');
    await contextEvent('#ana',2);
    await page.evaluate(() => FM.core.refresh());
    await body(inbox,'away');
    await page.evaluate(() => FM.core.refresh());
    await body(actions.replace('Ana','New player'),'menu-visit');
    await page.locator('#bia').focus();
    const returnedMenu = await page.evaluate(() => requests.length);
    await reply('/contextmenu?id=ana&screen=menu-visit','Opened menu');
    assert.deepEqual(await page.evaluate(start => requests.slice(start).map(r => r.url), returnedMenu), []);
    assert.equal(await page.evaluate(() => FM.core.menuStash), null);
    assert.equal(await focus(), 'bia');
    await stream('simarrive','target-sim');
    await page.evaluate(() => FM.core.refresh());
    await body(inbox,'another-page');
    assert.equal(await page.evaluate(() => FM.sim.token), null);
    await page.evaluate(() => FM.core.refresh());
    await body(arrival,'target-sim');
    assert.notEqual(await focus(), 'fmsec1-h');
    await stream('simarrive','valid-sim');
    await page.evaluate(() => FM.core.refresh());
    await body(arrival,'valid-sim');
    assert.equal(await focus(), 'fmsec1-h');
    const searchForm = '<main><h1>Search</h1><input id="shared-field" type="text" aria-label="City" data-sdd="1" value="Porto"></main>';
    const nextForm = '<main><h1>Editor</h1><input id="shared-field" type="text" aria-label="Club" value="Braga"></main>';
    await stream('screen','input-owner','510');
    await reply('/body',searchForm,{'X-FM-Token':'input-owner','X-FM-Screen-At':'511'});
    const shared = page.locator('#shared-field');
    await stream('values',JSON.stringify({__fm_value_at:'512','shared-field':'Faro'}));
    assert.equal(await shared.inputValue(),'Faro');
    await page.evaluate(() => FM.core.refresh());
    await reply('/body',nextForm,{'X-FM-Token':'input-owner','X-FM-Screen-At':'513'});
    await stream('values',JSON.stringify({__fm_value_at:'514','shared-field':'Old lookup'}));
    assert.equal(await shared.inputValue(),'Braga');
    await page.evaluate(() => FM.core.refresh());
    await reply('/body',protectedPage.replaceAll('entry','shared-field'),{'X-FM-Token':'input-owner','X-FM-Screen-At':'515'});
    await stream('values',JSON.stringify({__fm_value_at:'516','shared-field':'Old lookup'}));
    assert.equal(await shared.inputValue(),'');
    await page.evaluate(() => FM.core.refresh());
    await reply('/body',searchForm.replace('data-sdd="1"', 'disabled'),{'X-FM-Token':'input-owner','X-FM-Screen-At':'517'});
    await stream('values',JSON.stringify({__fm_value_at:'518','shared-field':'Lisboa'}));
    assert.equal(await shared.inputValue(),'Lisboa');
    await page.evaluate(() => FM.core.refresh());
    await reply('/body',nextForm,{'X-FM-Token':'input-owner','X-FM-Screen-At':'517'});
    assert.equal(await shared.inputValue(),'Braga');
    assert.equal(await page.evaluate(() => FM.core.liveValues.has('shared-field')), false);
    const liveControls = '<main><h1>Settings</h1><input id="tick" type="checkbox" aria-label="Enabled" checked data-fm-value-at="600">' +
      '<input id="gain" type="range" aria-label="Volume" min="1" max="4" value="2" data-fm-value-at="600" aria-valuetext="Medium">' +
      '<button id="row-action" type="button"><span>Open player</span></button></main>';
    await stream('screen','live-controls','600');
    await reply('/body',liveControls,{'X-FM-Token':'live-controls','X-FM-Screen-At':'600'});
    await page.locator('#row-action').focus();
    await stream('values',JSON.stringify({__fm_value_at:'601','row-action':'Old caption'}));
    const childCount = await page.locator('#row-action span').count();
    assert.equal(await focus(),'row-action');
    await stream('values',JSON.stringify({__fm_value_at:'602',tick:'Unexpected'}));
    const checked = await page.locator('#tick').isChecked();
    await stream('values',JSON.stringify({__fm_value_at:'603',gain:JSON.stringify({min:7,max:1,value:9,text:'Invalid'})}));
    assert.deepEqual([childCount, checked, await page.locator('#gain').inputValue(),
      await page.locator('#gain').getAttribute('aria-valuetext')], [1,true,'2','Medium']);
    await stream('values',JSON.stringify({__fm_value_at:'604',tick:'unchecked',gain:JSON.stringify({min:1,max:4,value:3,step:1,text:'High'})}));
    assert.equal(await page.locator('#tick').isChecked(),false);
    assert.equal(await page.locator('#gain').inputValue(),'3');
    // Without a screen event a provisional HTTP body can still take the
    // reader away and back while the shortcut waits for a history index.
    await stream('screen', 'history');
    await body(history, 'history');
    for (const key of ['Alt+BracketLeft', 'Alt+BracketRight', 'Enter']) {
      await page.locator('#back').focus();
      await page.evaluate(() => FM.core.refresh());
      const before = await page.evaluate(() => requests.length);
      await page.keyboard.press(key);
      await reply('/body', '<main><h1>Another page</h1></main>', {'X-FM-Token':'away'});
      await page.waitForFunction(() => !FM.core.refreshing);
      await page.evaluate(() => FM.core.refresh());
      await body(history, 'history');
      const sent = await page.evaluate(start => requests.slice(start).map(r => r.url), before);
      assert.deepEqual(sent.filter(url => url.startsWith('/history?') || url.startsWith('/activate?')), []);
      await reply('/speak?text=The%20current%20screen%20changed', '');
      assert.equal(await page.evaluate(() => FM.core.historyMove), null);
    }
    const requests = await page.evaluate(() => window.requests.map(r => [r.url,r.method]));
    assert.equal(requests.filter(([url]) => url.startsWith('/soundsetting?')).length, 3);
    assert.equal(requests.filter(([url]) => url.startsWith('/activate?id=open')).length, 1);
    assert.ok(requests.every(([url]) => !url.startsWith('/rendered/report')));
    assert.deepEqual(errors, []);
    console.log('PASS: full client, single activation, modal keyboard trap, exact return, focused edit and axe');
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode=1; });
