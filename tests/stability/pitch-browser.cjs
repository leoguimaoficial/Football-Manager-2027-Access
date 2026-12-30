const assert = require('node:assert/strict');
const fs = require('node:fs');
const {chromium} = require('../companion/node_modules/playwright');
const {default: AxeBuilder} = require('../companion/node_modules/@axe-core/playwright');

const read = name => fs.readFileSync(require.resolve('../../FM27Access.Plugin/Server/' + name), 'utf8');
const style = read('HtmlRenderer.cs').match(/button,select\{[^}]+\}/)[0];
const pitch = (left = 'Ana', right = 'Bia') => `<main><h1>Formation</h1>
  <div id="fm-pitch-widget" class="fm-pitch">
    <table role="grid" id="fm-pitch-browse" data-pitch="browse" aria-label="Formation"><tbody><tr role="row">
      <td role="gridcell" id="bc-MC" data-slot="MC" tabindex="0" data-right="bc-MCR" data-move="first">${left}</td>
      <td role="gridcell" id="bc-MCR" data-slot="MCR" tabindex="-1" data-left="bc-MC" data-move="second">${right}</td>
    </tr></tbody></table>
    <div role="menu" id="fm-pitch-actions" hidden>
      <button type="button" role="menuitem" tabindex="-1" data-act="role">Change player role</button>
      <button type="button" role="menuitem" tabindex="-1" data-act="pi">Edit player instructions</button>
      <button type="button" role="menuitem" tabindex="-1" data-act="move">Change pitch position</button>
    </div>
    <table role="grid" id="fm-pitch-move" data-pitch="move" aria-label="Choose position" hidden><tbody><tr role="row">
      <td role="gridcell" id="mc-MC" data-slot="MC" tabindex="-1" data-pos="Midfield centre" data-occ="1"
        data-name="${left}" data-right="mc-MCR">${left}</td>
      <td role="gridcell" id="mc-MCR" data-slot="MCR" tabindex="-1" data-pos="Midfield centre right" data-occ="1"
        data-name="${right}" data-left="mc-MC">${right}</td>
    </tr></tbody></table>
  </div><button id="next" type="button">Next</button></main>`;

async function run() {
  const browser = await chromium.launch({headless:true});
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.abort());
    await page.setContent('<!doctype html><html lang="en"><title>Formation</title><style>' + style +
      '</style><div id="fmroot">' + pitch() + '</div></html>');
    await page.evaluate(() => {
      window.FMTOKEN = 'tactics';
      window.FM_CAPABILITIES = {matchAudio:false};
      window.EventSource = class extends EventTarget {};
      window.requests = [];
      window.fetch = url => new Promise((resolve, reject) => requests.push({
        url, reject, reply: (text, token) => resolve({ok:true, headers:new Headers({'X-FM-Token':token}), text:async () => text})
      }));
    });
    await page.addScriptTag({content:read('idiomorph.min.js')});
    await page.addScriptTag({content:read('app.js')});
    const focus = () => page.evaluate(() => document.activeElement.id);
    const urls = () => page.evaluate(() => requests.map(r => r.url));
    const reply = async (index, text, token = 'tactics') => {
      await page.waitForFunction(i => requests.length > i, index, {timeout:2000});
      await page.evaluate(({index,text,token}) => requests[index].reply(text,token), {index,text,token});
    };
    async function move(index, slot = 'MC') {
      await page.locator('#bc-' + slot).press('Enter');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await reply(index, '');
      assert.equal(await focus(), 'mc-' + slot);
    }
    await move(0);
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.locator('#mc-MCR').getAttribute('aria-label'), 'Midfield centre right, swap Ana with Bia');
    await page.keyboard.press('Escape');
    assert.equal(await focus(), 'bc-MC');
    await move(1);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await page.keyboard.press('Enter');
    assert.deepEqual((await urls()).slice(2), ['/tactics/move?source=MC&dest=MCR&id=first&screen=tactics']);
    await reply(2, 'Swapped Ana and Bia.');
    await reply(3, '');
    await reply(4, pitch('Bia','Ana'));
    assert.equal(await focus(), 'bc-MCR');
    assert.equal(await page.locator('#bc-MCR').innerText(), 'Ana');
    assert.equal(await page.locator('#bc-MC').getAttribute('tabindex'), '-1');
    const audit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    assert.deepEqual(audit.violations.map(item => item.id), []);
    await move(5,'MCR');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'next');
    await reply(6, 'Swapped Ana and Bia.');
    await reply(7, '');
    await reply(8, pitch());
    assert.equal(await focus(), 'next');
    await move(9);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await page.evaluate(() => FMES.dispatchEvent(new MessageEvent('screen', {data:'report'})));
    await reply(11, '<main><h1>Report</h1><button id="read">Read</button></main>', 'report');
    await page.locator('#read').focus();
    await reply(10, 'Swapped Ana and Bia.');
    assert.deepEqual((await urls()).slice(12), []);
    assert.equal(await focus(), 'read');
    assert.equal(await page.evaluate(() => FM.core.focusAfter), null);
    await page.evaluate(() => FMES.dispatchEvent(new MessageEvent('screen', {data:'tactics'})));
    await reply(12, pitch());
    await move(13);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await reply(14, 'Swapped Ana and Bia.');
    await reply(15, '');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'next');
    await reply(16, pitch('Bia','Ana'));
    assert.equal(await focus(), 'next');
    await move(17,'MCR');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Enter');
    await reply(18, 'Move refused.');
    await reply(19, '');
    await reply(20, pitch('Bia','Ana'));
    assert.equal(await focus(), 'bc-MCR');
    await move(21,'MCR');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Enter');
    await page.evaluate(() => requests[22].reject(new Error('Lost move reply')));
    await reply(23, '');
    await reply(24, '');
    await reply(25, pitch('Bia','Ana'));
    assert.equal(await focus(), 'bc-MCR');
    assert.equal(await page.evaluate(() => FM.pitch.pending), null);
    assert.equal((await urls()).filter(url => url.startsWith('/tactics/move')).length, 6);
    await move(26,'MCR');
    await page.keyboard.press('ArrowLeft');
    await page.evaluate(() => FMES.dispatchEvent(new MessageEvent('restructure')));
    await reply(27, pitch('Bia','Ana'));
    assert.equal(await page.locator('#fm-pitch-move').isVisible(), true);
    assert.equal(await page.locator('#fm-pitch-browse').isVisible(), false);
    assert.equal(await focus(), 'mc-MC');
    assert.equal(await page.locator('#mc-MC').getAttribute('aria-label'), 'Midfield centre, swap Ana with Bia');
    assert.equal(await page.locator('#mc-MC').getAttribute('tabindex'), '0');
    await page.evaluate(() => FM.core.refresh(true));
    await reply(28, pitch('Bia','Ana'));
    assert.equal(await focus(), 'mc-MC');
    assert.equal(await page.locator('#mc-MCR').getAttribute('tabindex'), '-1');
    await page.keyboard.press('Escape');
    assert.equal(await focus(), 'bc-MCR');
    await move(29,'MCR');
    await page.keyboard.press('ArrowLeft');
    await page.evaluate(() => FM.core.refresh());
    await reply(30, pitch('Bia','Cara').replace('data-move="second"', 'data-move="replacement"'));
    assert.equal(await focus(), 'bc-MCR');
    assert.equal(await page.locator('#fm-pitch-move').isVisible(), false);
    assert.equal(await page.evaluate(() => FM.pitch.src), null);
    assert.equal((await urls()).filter(url => url.startsWith('/tactics/move')).length, 6);
    await move(31,'MC');
    await page.evaluate(() => FM.core.refresh());
    await reply(32, pitch('Bia','Cara').replace(/<td role="gridcell" id="bc-MC"[^>]*>.*?<\/td>/, '')
      .replace('data-slot="MCR" tabindex="-1"', 'data-slot="MCR" tabindex="0"'));
    assert.equal(await focus(), 'fm-pitch-browse');
    assert.equal(await page.evaluate(() => FM.pitch.src), null);
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'bc-MCR');
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    const menu = page.locator('#fm-pitch-actions');
    const action = page.getByRole('menuitem',{name:'Change pitch position'});
    assert.equal(await action.evaluate(el => el === document.activeElement), true);
    await page.evaluate(() => FM.core.refresh(false, true));
    await reply(33, pitch('Bia', 'Cara'));
    assert.equal(await menu.isVisible(), true);
    assert.equal(await action.evaluate(el => el === document.activeElement), true);
    assert.equal(await menu.getAttribute('data-return'), 'bc-MCR');
    await page.keyboard.press('Escape');
    assert.equal(await focus(), 'bc-MCR');
    assert.equal(await menu.isVisible(), false);
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowDown');
    await page.evaluate(() => FM.core.refresh(true));
    await reply(34, pitch('Bia', 'Cara'));
    assert.equal(await page.getByRole('menuitem',{name:'Edit player instructions'}).evaluate(el => el === document.activeElement), true);
    await page.evaluate(() => FM.core.refresh());
    await reply(35, pitch('Bia','Ana').replace('data-move="second"', 'data-move="new"'));
    assert.equal(await menu.isVisible(), false);
    assert.equal(await focus(), 'bc-MCR');
    await page.keyboard.press('Enter');
    await page.evaluate(() => FM.core.refresh());
    await reply(36, pitch('Bia','Ana').replace(/<td role="gridcell" id="bc-MCR"[^>]*>.*?<\/td>/, ''));
    assert.equal(await menu.isVisible(), false);
    assert.equal(await focus(), 'fm-pitch-browse');
    const noMove = pitch().replace('data-move="first"', 'data-move="" data-role="ana-role" data-pi="ana-pi"');
    await page.evaluate(() => FM.core.refresh());
    await reply(37, noMove);
    await page.locator('#bc-MC').press('Enter');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    assert.equal(await action.getAttribute('aria-disabled'), 'true');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#fm-pitch-move').isVisible(), false);
    assert.equal(await focus(), 'bc-MC');
    await reply(38, '');
    assert.equal((await urls()).filter(url => url.startsWith('/tactics/move')).length, 6);
    assert.match((await urls())[38], /^\/speak\?text=That%20player%20action/);
    await page.keyboard.press('Enter');
    assert.equal(await page.getByRole('menuitem',{name:'Change player role'}).getAttribute('aria-disabled'), null);
    await page.keyboard.press('Enter');
    await reply(39, 'Activated Change player role');
    await reply(40, pitch());
    assert.equal((await urls())[39], '/activate?id=ana-role&screen=tactics');
    await page.locator('#bc-MC').press('Enter');
    assert.equal(await page.getByRole('menuitem',{name:'Change player role'}).getAttribute('aria-disabled'), 'true');
    assert.equal(await action.getAttribute('aria-disabled'), null);
    await page.keyboard.press('Enter');
    await reply(41, '');
    assert.equal(await focus(), 'bc-MC');
    assert.equal((await urls()).filter(url => url.startsWith('/activate?id=ana-role')).length, 1);
    await page.evaluate(() => FM.core.refresh());
    await reply(42, noMove);
    for (const key of ['Enter', 'Space']) {
      const before = (await urls()).length;
      await page.locator('#bc-MC').focus();
      await page.keyboard.down(key);
      await page.keyboard.down(key);
      await page.keyboard.up(key);
      assert.deepEqual((await urls()).slice(before), []);
      assert.equal(await menu.isVisible(), true);
      assert.equal(await page.getByRole('menuitem',{name:'Change player role'}).evaluate(el => el === document.activeElement), true);
      await page.keyboard.press('Control+Enter');
      await page.keyboard.press('Meta+Enter');
      assert.deepEqual((await urls()).slice(before), []);
      await page.keyboard.press('Escape');
    }
    await page.evaluate(() => FM.core.refresh());
    await reply(43, pitch());
    await page.locator('#bc-MC').press('Enter');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.down('Enter');
    await reply(44, '');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    assert.equal(await focus(), 'mc-MCR');
    assert.equal((await urls()).length, 45);
    await page.keyboard.press('Escape');
    assert.equal(await focus(), 'bc-MC');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'next');
    const leftover = await menu.isVisible();
    await page.keyboard.press('Shift+Tab');
    assert.equal(await focus(), 'bc-MC');
    await move(45);
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'next');
    assert.deepEqual([leftover, await page.locator('#fm-pitch-move').isVisible()], [false, false]);
    assert.equal(await page.evaluate(() => FM.pitch.src), null);
    await page.keyboard.press('Shift+Tab');
    assert.equal(await focus(), 'bc-MC');
    await move(46);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await page.evaluate(() => FM.core.refresh(true));
    await reply(48, pitch());
    assert.equal(await focus(), 'mc-MCR');
    await reply(47, 'Swapped Ana and Bia.');
    await reply(49, '');
    await reply(50, pitch('Bia', 'Ana'));
    assert.equal(await focus(), 'bc-MCR');
    assert.equal(await page.locator('#bc-MCR').innerText(), 'Ana');
    await move(51, 'MCR');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Enter');
    await page.evaluate(() => FM.core.refresh(true));
    await reply(53, pitch('Bia','Ana'));
    await page.keyboard.press('Tab');
    await reply(52, 'Swapped Ana and Bia.');
    await reply(54, '');
    await reply(55, pitch());
    assert.equal(await focus(), 'next');
    await move(56);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await page.evaluate(() => FM.core.refresh(true));
    await reply(58, pitch());
    await reply(57, 'Move refused.');
    await reply(59, '');
    await reply(60, pitch());
    assert.equal(await focus(), 'bc-MC');
    assert.equal(await page.evaluate(() => FM.pitch.pending), null);
    await move(61);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    const swapped = pitch('Bia','Ana').replace('data-move="first"', 'data-move="new-bia"')
      .replace('data-move="second"', 'data-move="new-ana"');
    await page.evaluate(() => FM.core.refresh(true));
    await reply(63, swapped);
    await reply(62, 'Swapped Ana and Bia.');
    await reply(64, '');
    await reply(65, swapped);
    assert.equal(await focus(), 'bc-MCR');
    assert.equal(await page.locator('#bc-MCR').innerText(), 'Ana');
    for (const change of ['tab', 'refusal']) {
      const start = (await urls()).length;
      await move(start, 'MCR');
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('Enter');
      await page.evaluate(() => FM.core.refresh(true));
      await reply(start+2, pitch());
      if (change === 'tab') await page.keyboard.press('Tab');
      await reply(start+1, change === 'tab' ? 'Swapped Ana and Bia.' : 'Move refused.');
      await reply(start+3, '');
      await reply(start+4, change === 'tab' ? pitch() : swapped);
      assert.equal(await focus(), change === 'tab' ? 'next' : 'bc-MCR');
      assert.equal(await page.evaluate(() => FM.pitch.pending), null);
    }
    const roleOnly = pitch().replace('data-move="first"', 'data-move="" data-role="ana-role" data-pi="ana-pi"');
    const initial = (await urls()).length;
    await page.evaluate(() => FM.core.refresh(true));
    await reply(initial, roleOnly);
    await page.locator('#bc-MC').press('Enter');
    await page.keyboard.press('ArrowDown');
    const instructions = page.getByRole('menuitem', {name:'Edit player instructions'});
    assert.equal(await instructions.evaluate(el => el === document.activeElement), true);
    await page.evaluate(() => FM.core.refresh(true));
    await reply(initial+1, roleOnly);
    assert.equal(await menu.isVisible(), true);
    assert.equal(await instructions.evaluate(el => el === document.activeElement), true);
    await page.evaluate(() => FM.core.refresh(true));
    await reply(initial+2, roleOnly.replace('ana-pi','new-pi'));
    assert.equal(await menu.isVisible(), false);
    assert.equal(await focus(), 'bc-MC');
    assert.deepEqual(errors, []);
    console.log('PASS: pitch keyboard move, single command, destination focus, late replies and axe');
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode=1; });
