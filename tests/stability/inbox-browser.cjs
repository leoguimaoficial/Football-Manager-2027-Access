const assert = require('node:assert/strict');
const fs = require('node:fs');
const {chromium} = require('../companion/node_modules/playwright');
const {default: AxeBuilder} = require('../companion/node_modules/@axe-core/playwright');

const read = name => fs.readFileSync(require.resolve('../../FM27Access.Plugin/Server/' + name), 'utf8');
const style = read('HtmlRenderer.cs').match(/button,select\{[^}]+\}/)[0];
const row = (id, message) => '<tr data-fm-message-id="' + message + '"><td>Unread</td><td><button id="' +
  id + '" type="button" onclick="FM.msgview.open(\'' + id + '\')">Subject ' + message +
  '</button></td><td>Club</td><td>Today</td></tr>';
const inbox = rows => '<main><h1>Inbox</h1><button type="button" id="filter" data-fm-msg-unread-filter ' +
  'data-fm-selected onclick="act(\'filter\')">Unread, selected</button><table><thead><tr>' +
  ['Status','Subject','Sender','Sent'].map(text => '<th scope="col">' + text + '</th>').join('') +
  '</tr></thead><tbody>' + rows.join('') + '</tbody></table></main>';
const view = message => '<main><h1>Message</h1><button type="button" id="close" data-fm-message-view-id="' +
  message + '" onclick="act(\'close\')">Close message</button><p id="reading" tabindex="-1" data-fm-msg-body>' +
  'The body of message ' + message + '</p></main>';
const modal = 'inbox\x1fmsgview:open';

async function run() {
  const browser = await chromium.launch({headless:true});
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.abort());
    await page.setContent('<!doctype html><html lang="en"><title>Inbox</title><style>' + style +
      '</style><div id="fmroot">' + inbox([row('first',11),row('second',22)]) + '</div></html>');
    await page.evaluate(() => {
      window.FMTOKEN = 'inbox';
      window.FM_CAPABILITIES = {matchAudio:false};
      window.EventSource = class extends EventTarget {};
      window.requests = [];
      window.fetch = url => new Promise((resolve, reject) => requests.push({
        url, reject, reply: (text, token) => resolve({ok:true, headers:new Headers({
          'X-FM-Token':token || FMTOKEN, 'X-FM-History-Index':'4', 'X-FM-Message-Complete':'1'
        }), text:async () => text})
      }));
    });
    await page.addScriptTag({content:read('idiomorph.min.js')});
    await page.addScriptTag({content:read('app.js')});
    const focus = () => page.evaluate(() => document.activeElement.id);
    const reply = async (path, text, token) => {
      await page.waitForFunction(path => requests.some(r => r.url.startsWith(path) && !r.done), path, {timeout:2000});
      await page.evaluate(({path,text,token}) => {
        const item = requests.find(r => r.url.startsWith(path) && !r.done);
        item.done = true;
        item.reply(text,token);
      }, {path,text,token});
    };
    const audit = async () => {
      const report = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
      assert.deepEqual(report.violations.map(v => v.id), []);
    };
    await audit();
    await page.locator('#first').focus();
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await reply('/message/open?id=first','');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    assert.equal(await page.evaluate(() => requests.filter(r => r.url.startsWith('/message/open')).length), 1);
    assert.equal(await page.evaluate(() => FM.msgview.pendingOpen), null);
    await reply('/body',view(11),modal);
    assert.equal(await focus(), 'reading');
    await audit();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await reply('/message/close','');
    await reply('/body',inbox([row('first',22)]),'inbox');
    await reply('/activate?id=filter','Activated Unread');
    await reply('/body',inbox([row('new',22)]),'inbox');
    assert.equal(await focus(), 'new');
    await page.evaluate(() => FM.core.refresh(false, true));
    await reply('/body',inbox([row('new',44),row('moved',22)]),'inbox');
    assert.equal(await focus(), 'moved');
    assert.equal(await page.locator(':focus').innerText(), 'Subject 22');
    await audit();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await reply('/message/open?id=moved','');
    await reply('/body',view(22),modal);
    assert.equal(await focus(),'reading');
    await page.keyboard.press('Escape');
    await reply('/message/close','');
    await reply('/body',inbox([row('first',33)]),'inbox');
    await reply('/activate?id=filter','Activated Unread');
    await page.locator('#first').press('Enter');
    await reply('/message/open?id=first','');
    await reply('/body',view(33),modal);
    await page.waitForTimeout(450);
    assert.equal(await focus(),'reading');
    assert.equal(await page.evaluate(() => FM.msgview.restoreUnreadRow), false);
    const urls = await page.evaluate(() => requests.map(r => r.url));
    assert.equal(urls.filter(url => url.startsWith('/message/open')).length, 3);
    assert.equal(urls.filter(url => url.startsWith('/message/close')).length, 2);
    assert.equal(urls.filter(url => url.startsWith('/activate?id=filter')).length, 2);
    assert.equal(urls.filter(url => url.startsWith('/body')).length, 7);
    const readingPane = (text, label) => '<main><h1>Messages</h1><section data-fm-msg-list tabindex="-1" id="list">' +
      '<button type="button" id="mail" onclick="fmmsg(\'mail\')">' + label + '</button>' +
      '<button type="button" id="next">Next</button></section><p id="content" tabindex="-1" data-fm-msg-body>' + text + '</p></main>';
    const arrive = async (token, html) => {
      await page.evaluate(token => FMES.dispatchEvent(new MessageEvent('screen', {data:token})), token);
      await reply('/body', html, token);
    };
    await arrive('messages', readingPane('Old','New item'));
    await page.locator('#mail').press('Enter');
    await page.keyboard.press('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    const openings = () => page.evaluate(() => requests.filter(r => r.url.startsWith('/activate?id=mail')).length);
    assert.equal(await openings(), 1);
    await reply('/activate?id=mail', 'Activated New item');
    await page.keyboard.press('Enter');
    assert.equal(await openings(), 1);
    await reply('/body', readingPane('New','New item'), 'messages');
    assert.equal(await focus(), 'content');
    await page.keyboard.press('Alt+ArrowLeft');
    assert.equal(await focus(), 'mail');
    await page.keyboard.press('Enter');
    await page.locator('#next').focus();
    await reply('/activate?id=mail', 'Activated New item');
    await reply('/body', readingPane('Updated','New item'), 'messages');
    assert.equal(await focus(), 'next');
    await arrive('other', readingPane('Another email','Unrelated item'));
    await page.keyboard.press('Alt+ArrowLeft');
    assert.equal(await focus(), 'list');
    await arrive('messages', readingPane('Another email','Unrelated item'));
    await page.keyboard.press('Alt+ArrowLeft');
    assert.equal(await focus(), 'list');
    const twoMessages = readingPane('First message', 'First item').replace(
      '<button type="button" id="next">Next</button>',
      '<button type="button" id="second" onclick="fmmsg(\'second\')">Second item</button>');
    await arrive('mailbox', twoMessages);
    await page.locator('#mail').press('Enter');
    await reply('/activate?id=mail', 'Activated First item');
    const opened = twoMessages.replace('First message', 'First message body');
    await reply('/body', opened, 'mailbox');
    assert.equal(await focus(), 'content');
    await page.locator('#second').press('Enter');
    await reply('/activate?id=second', 'Message unavailable.');
    await reply('/speak', '');
    await reply('/body', opened, 'mailbox');
    await page.keyboard.press('Alt+ArrowLeft');
    assert.equal(await focus(), 'mail');
    assert.equal(await page.evaluate(() => FM.messages.wantBody), false);
    await arrive('overlap', twoMessages);
    await page.locator('#mail').press('Enter');
    await page.locator('#second').press('Enter');
    await reply('/activate?id=mail', 'Activated First item');
    await page.evaluate(() => FM.core.refresh());
    await reply('/body', opened, 'overlap');
    assert.equal(await focus(), 'second');
    await reply('/activate?id=second', 'Activated Second item');
    await reply('/body', twoMessages.replace('First message', 'Second message body'), 'overlap');
    assert.equal(await focus(), 'content');
    assert.equal(await page.locator('#content').innerText(), 'Second message body');
    await page.keyboard.press('Alt+ArrowLeft');
    assert.equal(await focus(), 'second');
    const meeting = text => '<main><h1 id="fmsec0-h" tabindex="-1">Meeting</h1>' +
      '<p id="question" tabindex="-1" data-fm-conversation-question>' + text + '</p>' +
      '<button id="answer" type="button" data-fm-conversation-answer onclick="act(\'answer\')">Discuss</button>' +
      '<button id="finish">Finish</button></main>';
    await arrive('meeting', meeting('Original'));
    await page.locator('#answer').focus();
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await reply('/activate?id=answer', 'Activated Discuss');
    await reply('/body', meeting('New reply'), 'meeting');
    assert.equal(await focus(), 'question');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'answer');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Shift');
    await reply('/activate?id=answer', 'Activated Discuss');
    await reply('/body', meeting('Next reply'), 'meeting');
    assert.equal(await focus(), 'question');
    await page.evaluate(() => FM.core.refresh(false, true));
    const rich = meeting('Next reply').replace('id="question"', 'id="rich"')
      .replace('Next reply', '<button id="profile">Next</button> reply');
    await reply('/body', rich, 'meeting');
    assert.equal(await focus(), 'rich');
    await page.locator('#answer').press('Enter');
    await page.keyboard.press('Tab');
    await reply('/activate?id=answer', 'Activated Discuss');
    await reply('/body', meeting('Final reply'), 'meeting');
    assert.equal(await focus(), 'finish');
    assert.equal(await page.evaluate(() => requests.filter(r => r.url.startsWith('/activate?id=answer')).length), 3);
    await audit();
    const pendingView = message => view(message).replace(/<p id="reading".*?<\/p>/,
      '<p role="status">Loading</p><button id="attachment">Attachment</button>');
    await arrive('inbox', inbox([row('delayed',55)]));
    await page.locator('#delayed').press('Enter');
    await reply('/message/open?id=delayed','');
    await reply('/body',pendingView(55),modal);
    await page.locator('#close').focus();
    await page.keyboard.press('Tab');
    assert.equal(await focus(),'attachment');
    await page.evaluate(() => FM.core.refresh(false, true));
    await reply('/body',view(55).replace('</main>', '<button id="attachment">Attachment</button></main>'),modal);
    assert.equal(await focus(), 'attachment');
    assert.equal(await page.evaluate(() => FM.msgview.wantBody), false);
    await page.keyboard.press('Escape');
    await reply('/message/close','');
    await reply('/body',inbox([row('last',66)]),'inbox');
    await reply('/activate?id=filter','Activated Unread');
    await reply('/body',inbox([row('last',66)]),'inbox');
    assert.equal(await focus(),'last');
    await page.keyboard.press('Enter');
    await reply('/message/open?id=last','');
    await reply('/body',pendingView(66),modal);
    const narrative = 'São Paulo — 日本語 ⚽ &amp; &lt;treino&gt; '.repeat(2048) + 'End of report.';
    await page.evaluate(() => FM.core.refresh(false, true));
    await reply('/body',view(66).replace('The body of message 66', narrative),modal);
    assert.equal(await focus(),'reading');
    const expected = narrative.replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>');
    assert.equal(await page.locator('#reading').textContent(), expected);
    const session = await page.context().newCDPSession(page);
    const tree = await session.send('Accessibility.getFullAXTree');
    const text = tree.nodes.filter(node => node.role?.value === 'StaticText').map(node => node.name.value).join('');
    assert.ok(text.includes(expected));
    await audit();
    await page.keyboard.press('Escape');
    await reply('/message/close','');
    const remaining = inbox([row('older',77)]).replace('</main>', '<button id="later">Later</button></main>');
    await reply('/body',remaining,'inbox');
    await reply('/activate?id=filter','Activated Unread');
    await page.locator('#older').focus();
    await page.keyboard.press('Tab');
    assert.equal(await focus(),'later');
    await reply('/body',remaining,'inbox');
    assert.equal(await focus(),'later');
    await page.locator('#older').press('Enter');
    await reply('/message/open?id=older','');
    await reply('/body',view(77),modal);
    await page.keyboard.press('Escape');
    await reply('/message/close','');
    await reply('/body',remaining,'inbox');
    await page.evaluate(() => FM.core.refresh());
    await reply('/body','<main><h1>Other page</h1></main>','away');
    await page.evaluate(() => FM.core.refresh());
    await reply('/body',remaining,'inbox');
    const returned = await page.evaluate(() => requests.length);
    await reply('/activate?id=filter','Obsolete filter result');
    assert.deepEqual(await page.evaluate(start => requests.slice(start).map(r => r.url), returned), []);
    await page.locator('#older').press('Enter');
    await reply('/message/open?id=older','');
    await page.keyboard.press('Enter');
    await reply('/body',view(77),modal);
    assert.equal(await focus(), 'reading');
    assert.deepEqual(await page.evaluate(() => requests.filter(r => !r.done).map(r => r.url)), []);
    assert.equal(await page.evaluate(() => FM.msgview.returnMessageId), '77');
    assert.deepEqual(errors, []);
    console.log('PASS: message return, reused row, unread refresh, new open, conversation replies, keyboard and axe');
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
