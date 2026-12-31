const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('../companion/node_modules/playwright');
const read = name => fs.readFileSync(require.resolve('../../FM27Access.Plugin/Server/' + name), 'utf8');
const rows = list => list.map(([id, message]) => '<tr data-fm-message-id="' + message +
  '"><td><button id="' + id + '" onclick="FM.msgview.open(\'' + id + '\')">Subject ' + message + '</button></td></tr>').join('');
const inbox = (list, filter = 'all') => '<main><h1>Messages</h1><button id="continue" data-fm-continue ' +
  'data-fm-command-context="continue:1" onclick="act(\'continue\')">Continue</button>' +
  '<button id="filter" role="tab" data-fm-msg-unread-filter aria-selected="' + (filter === 'unread') + '">Unread</button>' +
  '<table><thead><tr><th>Subject</th></tr></thead><tbody>' + rows(list) + '</tbody></table></main>';
const modal = id => '<main><h1>Message</h1><button id="close" data-fm-message-view-id="' + id +
  '" onclick="act(\'close\')">Close</button><p id="content" tabindex="-1" data-fm-msg-body>Message ' + id + '</p></main>';
const initial = [['first',11],['middle',22],['last',33]];
const withNew = [['new',44],['first',11],['middle',22],['last',33]];
const recycled = [['new',44],['first',11],['middle',22],['last',99]];
async function run() {
  const browser = await chromium.launch({headless:true});
  try {
    for (const mode of ['direct','recycled','modal','unchanged','elsewhere','button','reordered','unread','user','late','event-first','refused','other-screen','settle','repeat','held','held-late','held-modal','duplicate-pending','slow-reply','slow-modal','slow-user','expired','user-return',
      'portal-modal', 'portal-intermediate', 'portal-user', 'portal-foreign',
      'missing-old', 'missing-old-settle', 'missing-old-retry', 'missing-old-new-arrival', 'missing-old-partial', 'missing-old-reorder', 'missing-old-button', 'missing-old-user', 'missing-old-duplicate', 'readonly', 'readonly-unbound', 'readonly-repeat', 'readonly-new', 'readonly-with-old', 'readonly-button', 'readonly-still', 'readonly-user', 'readonly-later']) {
      const page = await browser.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route('**/*', route => route.abort());
      await page.setContent('<!doctype html><html lang="en"><title>Messages</title><div id="fmroot">' + inbox(initial) + '</div></html>');
      await page.evaluate(() => {
        window.FMTOKEN = 'inbox';
        window.FM_CAPABILITIES = {matchAudio:false};
        window.EventSource = class extends EventTarget {};
        window.waiting = [];
        window.commands = [];
        window.fetch = url => new Promise(resolve => {
          if (!url.startsWith('/body')) commands.push(url.split('?')[0]);
          waiting.push({url, resolve});
        });
      });
      await page.addScriptTag({content:read('idiomorph.min.js')});
      await page.addScriptTag({content:read('app.js')});
      const deliver = async (path, html, token, wait = true) => {
        await page.waitForFunction(path => waiting.some(r => r.url.startsWith(path)), path, {timeout:2000});
        await page.evaluate(({path,html,token}) => {
          const item = waiting.splice(waiting.findIndex(r => r.url.startsWith(path)),1)[0];
          item.resolve({ok:true,headers:new Headers({'X-FM-Token':token || FMTOKEN,'X-FM-History-Index':'4',
            'X-FM-Message-Complete':'1'}),text:async () => html});
        }, {path,html,token});
        if (path === '/body' && wait) await page.waitForFunction(() => !FM.core.refreshing, null, {timeout:2000});
      };
      const active = () => page.evaluate(() => ({id:document.activeElement.id,
        message:document.activeElement.closest('tr')?.getAttribute('data-fm-message-id')}));
      if (mode === 'unread') await page.evaluate(() => document.getElementById('filter').setAttribute('aria-selected','true'));
      if (mode.startsWith('readonly')) {
        await page.evaluate(mode => {
          const row = document.getElementById('first').closest('tr');
          const button = row.querySelector('button');
          button.replaceWith(document.createTextNode(button.textContent));
          if (mode === 'readonly-unbound') row.removeAttribute('data-fm-message-id');
          if (mode === 'readonly-with-old') document.getElementById('middle').closest('tr').removeAttribute('data-fm-message-id');
        }, mode);
      }
      await page.locator('#last').focus();
      if (mode.startsWith('missing-old')) {
        await page.evaluate(() => {
          const row = document.querySelector('#first').closest('tr');
          row.removeAttribute('data-fm-message-id');
          row.before(document.createComment('fm-provisional'));
        });
      }
      if (mode.startsWith('portal-')) {
        await page.evaluate(() => { FMTOKEN = 'shell\x1f989379584#binding:1'; });
        await page.locator('#continue').press('Enter');
        await deliver('/activate?id=continue', 'Activated Messages');
        const target = (mode === 'portal-foreign' ? 'other' : 'shell') + '\x1f3199626752#binding:2';
        if (mode === 'portal-intermediate' || mode === 'portal-user') {
          await deliver('/body',inbox(withNew),target);
          if (mode === 'portal-user') await page.keyboard.press('Tab');
          await page.evaluate(() => FMES.dispatchEvent(new MessageEvent('restructure')));
        }
        await deliver('/body',modal(33),target+'\x1fmsgview:open');
        const expected = mode === 'portal-foreign' || mode === 'portal-user' ? null : '33';
        assert.equal(await page.evaluate(() => FM.msgview.returnMessageId),expected,mode);
        await page.keyboard.press('Escape');
        await deliver('/message/close','');
        await deliver('/body',inbox(withNew),target);
        if (expected) assert.equal((await active()).message,expected,mode);
        assert.equal(await page.evaluate(() => commands.filter(url=>url==='/activate').length),1);
        assert.deepEqual(errors, []);
        await page.close();
        continue;
      }
      if (mode === 'button' || mode === 'missing-old-button' || mode === 'readonly-button') {
        await page.locator('#continue').press('Enter');
        await deliver('/activate?id=continue', 'Activated Continue');
      } else {
        await page.keyboard.press('Alt+Enter');
        if (mode === 'held' || mode === 'held-modal' || mode === 'duplicate-pending') {
          await page.evaluate(mode => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', {
            code:'Enter', key:'Enter', altKey:true, repeat:mode !== 'duplicate-pending', bubbles:true, cancelable:true
          })),mode);
        }
        if (mode.startsWith('slow-')) await page.evaluate(() => {
          const now = Date.now.bind(Date);
          Date.now = () => now() + 4000;
        });
        if (mode === 'event-first' || mode === 'slow-modal') {
          await page.evaluate(() => FMES.dispatchEvent(new MessageEvent('screen', {data:'inbox\x1fmsgview:open'})));
          await deliver('/body',modal(44),'inbox\x1fmsgview:open');
        }
        await deliver('/continue/press', mode === 'refused' ? 'continue not available' : '');
        if (mode === 'refused') await deliver('/speak','');
      }
      if (mode === 'elsewhere') await page.locator('#filter').focus();
      if (mode === 'user' || mode === 'slow-user' || mode === 'missing-old-user' || mode === 'readonly-user') await page.keyboard.press('Shift+Tab');
      if (mode === 'user-return') {
        await page.keyboard.press('Shift+Tab');
        await page.keyboard.press('Tab');
        assert.equal((await active()).id, 'last');
      }
      if (mode === 'expired') await page.evaluate(() => {
        const now = Date.now.bind(Date);
        Date.now = () => now() + 4000;
      });
      if (mode === 'modal' || mode === 'unread' || mode === 'event-first' || mode === 'held-modal' || mode === 'slow-modal') {
        if (mode !== 'event-first' && mode !== 'slow-modal') await deliver('/body',modal(44),'inbox\x1fmsgview:open');
        assert.equal((await active()).id, 'content');
        await page.keyboard.press('Escape');
        await deliver('/message/close','');
      }
      const current = mode === 'unchanged' ? initial : mode === 'recycled' ? recycled
        : mode === 'reordered' ? [['last',11],['middle',22],['moved',33]]
        : mode === 'unread' ? initial : withNew;
      if (mode === 'late' || mode === 'held-late') {
        await deliver('/body',inbox(initial),'inbox');
        if (mode === 'held-late') await page.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', {
          code:'Enter', key:'Enter', altKey:true, repeat:true, bubbles:true, cancelable:true
        })));
        await page.evaluate(() => FMES.dispatchEvent(new MessageEvent('restructure')));
      }
      if (mode === 'unread') await deliver('/body',inbox(current, 'unread'),'inbox',false);
      if (mode.startsWith('readonly')) {
        let html = inbox(mode === 'readonly-new' || mode === 'readonly-with-old' ? withNew : initial);
        if (mode === 'readonly-still' || mode === 'readonly-with-old') {
          html = html.replace(/<button id="first"[^>]+>Subject 11<\/button>/, 'Subject 11');
        }
        await deliver('/body',html,'inbox');
        if (mode === 'readonly-later' || mode === 'readonly-repeat') {
          assert.equal((await active()).message, '33');
          await page.evaluate(() => FMES.dispatchEvent(new MessageEvent('restructure')));
          await deliver('/body',inbox(mode === 'readonly-later' ? withNew : initial),'inbox');
        }
      } else if (mode.startsWith('missing-old') && mode !== 'missing-old-new-arrival') {
        let first = inbox(initial);
        if (mode === 'missing-old-partial') {
          first = inbox([['first',11],['last',22],['moved',33]]).replace(' data-fm-message-id="22"', '');
        }
        if (mode === 'missing-old-duplicate') {
          first = inbox([['first',11],['last',11],['middle',22],['moved',33]]);
        }
        if (mode === 'missing-old-reorder') first = inbox([['middle',22],['first',11],['moved',33]]);
        await deliver('/body',first,'inbox');
        if (mode === 'missing-old-settle' || mode === 'missing-old-retry') {
          assert.equal((await active()).message, '33');
          await page.evaluate(() => FMES.dispatchEvent(new MessageEvent('restructure')));
          await deliver('/body',inbox(mode === 'missing-old-retry' ? withNew : initial),'inbox');
        }
      } else await deliver('/body',inbox(current, mode === 'unread' ? 'unread' : 'all'),mode === 'other-screen' ? 'different' : 'inbox');
      if (mode === 'settle') {
        await page.evaluate(() => FMES.dispatchEvent(new MessageEvent('restructure')));
        await deliver('/body',inbox([['other',55],['now',44],['new',33]]),'inbox');
      }
      if (mode === 'repeat') {
        await page.keyboard.press('Alt+Enter');
        await deliver('/continue/press','');
        await deliver('/body',inbox([['next',55], ...withNew]),'inbox');
      }
      const landed = await active();
      const pending = await page.evaluate(() => waiting.map(r=>r.url));
      assert.deepEqual(pending, []);
      const commands = await page.evaluate(() => window.commands);
      assert.equal(commands.filter(url => url === '/continue/press' || url === '/activate').length, mode === 'repeat' ? 2 : 1);
      console.log(JSON.stringify({mode, landed, commands}));
      const expected = {readonly:'last', 'readonly-unbound':'last', 'readonly-repeat':'last', 'readonly-still':'last', 'readonly-button':'continue', 'readonly-user':'middle', 'missing-old':'last', 'missing-old-settle':'last', 'missing-old-user':'middle',
        'missing-old-button':'continue', 'missing-old-partial':'moved', 'missing-old-reorder':'moved',
        'missing-old-duplicate':'moved', unchanged:'last', elsewhere:'filter', user:'middle', reordered:'moved', unread:'first',
        refused:'last', 'other-screen':'last', settle:'now', repeat:'next', 'slow-user':'middle', expired:'last', 'user-return':'last'};
      assert.equal(landed.id, expected[mode] || 'new', mode);
      if (mode === 'settle') assert.equal(landed.message, '44');
      if (mode === 'repeat') assert.equal(landed.message, '55');
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally { await browser.close(); }
}
run().catch(error => {console.error(error); process.exitCode=1;});
