const assert = require('node:assert/strict');
const fs = require('node:fs');
const {chromium} = require('../companion/node_modules/playwright');
const {default: AxeBuilder} = require('../companion/node_modules/@axe-core/playwright');

const read = name => fs.readFileSync(require.resolve('../../FM27Access.Plugin/Server/' + name), 'utf8');
const tree = (names = ['Overview','Training','Units']) => `<main><h1>Menu</h1><p>
  <input id="fmnavq" type="text" data-nav="1" data-home="page" aria-label="Search"
    aria-controls="fmnav-tree" oninput="FM.navigator.filter(this)" autocomplete="off"></p>
  <ul role="tree" id="fmnav-tree" aria-label="Destinations">
    <li role="treeitem" id="fmnav-t0" aria-level="1" tabindex="0" data-uid="1" aria-expanded="false"
      data-key="1:0" data-filter="team" onclick="FM.navigator.treeClick(event,this)"><span>Team</span>
      <ul role="group" hidden>${names.map((name,i) => `<li role="treeitem" id="fmnav-t${i+1}"
        aria-level="2" tabindex="-1" data-uid="${name}" data-filter="${name.toLowerCase()} team"
        onclick="FM.navigator.treeClick(event,this)"><span>${name}</span></li>`).join('')}</ul>
    </li>
  </ul><button id="next" type="button">Next</button></main>`;

async function run() {
  const browser = await chromium.launch({headless:true});
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.abort());
    await page.setContent('<!doctype html><html lang="en"><title>Menu</title><div id="fmroot">' + tree() + '</div></html>');
    await page.evaluate(() => {
      window.FMTOKEN = 'team';
      window.FM_CAPABILITIES = {matchAudio:false};
      window.EventSource = class extends EventTarget {};
      window.requests = [];
      window.fetch = url => new Promise(resolve => requests.push({
        url, reply: (text, token) => resolve({ok:true, headers:new Headers({'X-FM-Token':encodeURIComponent(token)}), text:async () => text})
      }));
    });
    await page.addScriptTag({content:read('idiomorph.min.js')});
    await page.addScriptTag({content:read('app.js')});
    const focus = () => page.evaluate(() => document.activeElement.id);
    const reply = async (prefix, text, token = 'team') => {
      await page.waitForFunction(path => requests.some(r => !r.done && r.url.startsWith(path)), prefix, {timeout:2000});
      await page.evaluate(({prefix,text,token}) => {
        const req = requests.find(r => !r.done && r.url.startsWith(prefix));
        req.done = true;
        req.reply(text,token);
      }, {prefix,text,token});
    };
    const input = page.locator('#fmnavq');
    await input.fill('tra');
    await page.keyboard.press('ArrowDown');
    assert.equal(await focus(), 'fmnav-t2');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await focus(), 'fmnav-t0');
    await page.keyboard.press('ArrowRight');
    assert.equal(await focus(), 'fmnav-t2');
    assert.equal(await page.locator('#fmnav-t1').getAttribute('tabindex'), '-1');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await page.locator('#fmnav-t0').getAttribute('aria-expanded'), 'false');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await focus(), 'fmnavq');
    await page.keyboard.press('ArrowDown');
    assert.equal(await focus(), 'fmnav-t2');
    assert.equal(await page.locator('#fmnav-t0').getAttribute('aria-expanded'), 'true');
    assert.equal(await page.locator('#fmnav-tree [tabindex="0"]').count(), 1);
    assert.equal(await page.evaluate(() => FM.navigator.expandedKeys['1:0']), undefined);
    await page.keyboard.press('Escape');
    assert.equal(await input.inputValue(), '');
    assert.equal(await focus(), 'fmnav-t2');
    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await page.locator('#fmnav-t0').getAttribute('aria-expanded'), 'false');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    assert.equal(await focus(), 'fmnav-t1');
    await page.keyboard.press('End');
    assert.equal(await focus(), 'fmnav-t3');
    await page.evaluate(() => FM.core.refresh(false,true));
    await reply('/body', tree());
    assert.equal(await focus(), 'fmnav-t3');
    await input.fill('tra');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'fmnav-t2');
    await page.keyboard.press('Escape');
    assert.equal(await focus(), 'fmnav-t2');
    await input.fill('xyz');
    assert.equal(await page.locator('#fmnav-tree [tabindex="0"]').count(), 0);
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'next');
    await page.keyboard.press('Alt+m');
    await reply('/matchchord?digit=m', 'menubrowser');
    assert.equal(await focus(), 'fmnavq');
    assert.equal(await input.inputValue(), 'xyz');
    assert.equal(await page.evaluate(() => requests.filter(r => r.url === '/navigator/open').length), 0);
    await input.press('Escape');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'fmnav-t0');
    assert.equal(await page.locator('#fmnav-tree [tabindex="0"]').count(), 1);
    await page.keyboard.press('End');
    assert.equal(await focus(), 'fmnav-t3');
    await page.evaluate(() => FM.core.refresh(false, true));
    await reply('/body', tree(['Units','Overview','Training']));
    assert.equal(await focus(), 'fmnav-t1');
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('data-uid')), 'Units');
    assert.equal(await page.locator('#fmnav-tree [tabindex="0"]').count(), 1);
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => requests.at(-1).url), '/navigator/go?uid=Units');
    await reply('/navigator/go', 'Not found');
    await reply('/speak', '');
    await reply('/body', tree(['Overview','Training']));
    assert.equal(await focus(), 'fmnav-t0');
    const shared = names => tree(names).replaceAll('data-uid="Units"', 'data-uid="77" data-obj="20"')
      .replaceAll('data-uid="Training"', 'data-uid="77" data-obj="10"');
    await page.evaluate(() => FM.core.refresh());
    await reply('/body', shared(['Units','Training']));
    await page.keyboard.press('End');
    assert.equal(await focus(), 'fmnav-t2');
    await page.evaluate(() => FM.core.refresh(true));
    await reply('/body', shared(['Training','Units']));
    assert.equal(await focus(), 'fmnav-t1');
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('data-obj')), '10');
    await page.evaluate(() => FM.core.refresh(true));
    await reply('/body', shared(['Training','Training','Units']));
    assert.equal(await focus(), 'fmnav-t0');
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await page.evaluate(() => FMES.dispatchEvent(new MessageEvent('screen', {data:'report'})));
    await reply('/body', tree(['Overview','Training']), 'report');
    await page.locator('#fmnav-t0').press('Enter');
    const actions = () => page.evaluate(() => requests.filter(r => r.url.startsWith('/navigator/go')).map(r => r.url));
    assert.deepEqual(await actions(), ['/navigator/go?uid=Units','/navigator/go?uid=77&obj=20','/navigator/go?uid=1']);
    const before = await page.evaluate(() => requests.length);
    await reply('/navigator/go?uid=77', 'Not found');
    assert.equal(await page.evaluate(() => requests.length), before);
    await page.keyboard.press('Enter');
    assert.equal((await actions()).length, 3);
    await reply('/navigator/go?uid=1', 'Opening Team');
    await page.keyboard.press('Enter');
    assert.equal((await actions()).length, 3);
    await reply('/body', tree(), 'report');
    await input.fill('tra');
    await page.waitForFunction(() => !FM.navigator.sayTimer, null, {timeout:2000, polling:25});
    await reply('/speak?text=1%20match', '');
    const spoken = () => page.evaluate(() => requests.filter(r => r.url.startsWith('/speak')).length);
    const previousCount = await spoken();
    await page.evaluate(() => FM.core.refresh(false,true));
    await reply('/body', tree(), 'report');
    await page.waitForFunction(() => !FM.navigator.sayTimer, null, {timeout:2000, polling:25});
    assert.equal(await spoken(), previousCount);
    assert.equal(await input.inputValue(), 'tra');
    await page.evaluate(() => FM.core.refresh(false,true));
    await reply('/body', tree(['Overview','Training','Training units']), 'report');
    await reply('/speak?text=2%20matches', '');
    assert.equal(await spoken(), previousCount+1);
    await input.fill('overview');
    await page.evaluate(() => FM.core.refresh(false,true));
    await reply('/body', tree(), 'report');
    await reply('/speak?text=1%20match', '');
    assert.equal(await spoken(), previousCount+2);
    await input.press('Escape');
    assert.equal(await input.inputValue(), '');
    const pageWithoutTree = '<main><h1>Report</h1><button id="next">Next</button></main>';
    await page.evaluate(() => FMES.dispatchEvent(new MessageEvent('screen', {data:'empty'})));
    await reply('/body', pageWithoutTree, 'empty');
    await page.locator('#next').focus();
    await page.keyboard.press('Alt+m');
    await reply('/matchchord?digit=m', 'menubrowser');
    await page.keyboard.press('Alt+m');
    await reply('/matchchord?digit=m', 'menubrowser');
    const count = prefix => page.evaluate(path => requests.filter(r => r.url.startsWith(path)).length, prefix);
    assert.equal(await count('/navigator/open'), 1);
    await reply('/navigator/open', '');
    await page.keyboard.press('Alt+m');
    await reply('/matchchord?digit=m', 'menubrowser');
    assert.equal(await count('/navigator/open'), 1);
    const modal = tree().replace('data-home="page"', 'data-home="modal"');
    await reply('/body', modal, 'empty\x1fnavigator:open');
    assert.equal(await focus(), 'fmnav-t0');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    assert.equal(await count('/navigator/close'), 1);
    await reply('/navigator/close', '');
    await page.keyboard.press('Escape');
    assert.equal(await count('/navigator/close'), 1);
    await reply('/body', pageWithoutTree, 'empty');
    assert.equal(await page.evaluate(() => FM.navigator.wantFocus), false);
    await page.keyboard.press('Alt+m');
    await reply('/matchchord?digit=m', 'menubrowser');
    await page.evaluate(() => FMES.dispatchEvent(new MessageEvent('screen', {data:'elsewhere'})));
    await reply('/body', pageWithoutTree, 'elsewhere');
    await page.evaluate(() => FMES.dispatchEvent(new MessageEvent('screen', {data:'empty'})));
    await reply('/body', pageWithoutTree, 'empty');
    await page.keyboard.press('Alt+m');
    await reply('/matchchord?digit=m', 'menubrowser');
    assert.equal(await count('/navigator/open'), 3);
    const beforeStale = await page.evaluate(() => requests.length);
    await reply('/navigator/open', 'Menu browser unavailable.');
    assert.equal(await page.evaluate(() => requests.length), beforeStale);
    await reply('/navigator/open', '');
    await reply('/body', modal, 'empty\x1fnavigator:open');
    assert.equal(await focus(), 'fmnav-t0');
    await page.keyboard.press('Escape');
    await reply('/navigator/close', '');
    await reply('/body', pageWithoutTree, 'empty');
    assert.equal(await page.evaluate(() => FM.navigator.wantFocus), false);
    assert.equal(await page.evaluate(() => FM.navigator.modalRequest), null);
    await page.evaluate(() => FMES.dispatchEvent(new MessageEvent('screen', {data:'report'})));
    await reply('/body', tree(), 'report');
    await input.fill('missing');
    await page.evaluate(() => FMES.dispatchEvent(new MessageEvent('screen', {data:'empty'})));
    await reply('/body', pageWithoutTree, 'empty');
    await page.keyboard.press('Alt+m');
    await reply('/matchchord?digit=m', 'menubrowser');
    await reply('/navigator/open', '');
    await reply('/body', modal, 'empty\x1fnavigator:open');
    assert.equal(await focus(), 'fmnavq');
    assert.equal(await input.inputValue(), 'missing');
    await page.keyboard.press('Escape');
    assert.equal(await input.inputValue(), '');
    await page.keyboard.press('ArrowDown');
    assert.equal(await focus(), 'fmnav-t0');
    const audit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    assert.deepEqual(audit.violations.map(item => item.id), []);
    await page.evaluate(() => {
      FM.navigator.announceCount(37);
      FM.core.refresh();
    });
    await reply('/body', pageWithoutTree, 'away');
    await page.evaluate(() => FM.core.refresh());
    await reply('/body', modal, 'empty\x1fnavigator:open');
    await page.waitForFunction(() => !FM.navigator.sayTimer, null, {timeout:2000});
    assert.equal(await page.evaluate(() => requests.some(r => r.url.includes('37%20matches'))), false);
    assert.deepEqual(errors, []);
    console.log('PASS: filtered tree, keyboard, expansion, refresh focus and axe');
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode=1; });
