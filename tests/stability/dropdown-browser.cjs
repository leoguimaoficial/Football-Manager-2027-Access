const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {chromium} = require('../companion/node_modules/playwright');

const root = path.resolve(__dirname, '../..');
const source = name => fs.readFileSync(path.join(root, 'FM27Access.Plugin/Server', name), 'utf8');
const options = JSON.parse(execFileSync('pwsh', ['-NoProfile', '-Command', [
  "$ErrorActionPreference = 'Stop'",
  "Add-Type -Path (Resolve-Path 'FM27Access.Navigation/bin/Release/net6.0/FM27Access.Navigation.dll')",
  '$menu = [FM27Access.Navigation.DropdownHtml]',
  '$initial = $menu::BuildOptionsFragment([string[]]@("World","Europe"),[bool[]]@($true,$true),0,4)',
  '$more = $menu::BuildMoreItems([string[]]@("World","Europe","Asia","Africa"),2,[bool[]]@($true,$true,$false,$false),0,4)',
  '$child = $menu::BuildOptionsFragment([string[]]@("Brazil","Portugal"),$null,0,2)',
  '@{initial=$initial;more=$more;child=$child} | ConvertTo-Json -Compress'
].join('\n')], {cwd:root, encoding:'utf8', timeout:15000}));

async function run() {
  const browser = await chromium.launch({headless:true});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.abort());
    await page.setContent('<!doctype html><html lang="en"><title>World</title><main id="fmroot">' +
      '<h1>World</h1><p><select id="region" data-dd="1" aria-label="Region"><option>World</option></select></p>' +
      '<button id="next" type="button">Next</button></main></html>');
    await page.evaluate(() => {
      window.FMTOKEN = 'team';
      window.FM_CAPABILITIES = {matchAudio:false};
      window.EventSource = class extends EventTarget {};
      window.requests = [];
      window.fetch = url => new Promise((resolve, reject) => requests.push({
        url, reject, reply: text => resolve({ok:true, headers:new Headers({'X-FM-Token':'team'}), text:async () => text})
      }));
    });
    await page.addScriptTag({content:source('idiomorph.min.js')});
    await page.addScriptTag({content:source('app.js')});
    const urls = () => page.evaluate(() => requests.map(r => r.url));
    const reply = async (index, text) => {
      await page.waitForFunction(i => requests.length > i, index, {timeout:2000});
      await page.evaluate(({index,text}) => requests[index].reply(text), {index,text});
    };
    const region = page.locator('#region');
    const child = page.locator('select[data-chain]');
    async function open(index) {
      await region.press('Enter');
      await reply(index, options.initial);
      await reply(index+1, '');
    }
    await open(0);
    await region.press('End');
    await region.press('Enter');
    await region.press('Enter');
    assert.deepEqual((await urls()).slice(2), ['/dropdown/more?id=region']);
    await reply(2, options.more);
    assert.deepEqual(await region.locator('option').allTextContents(), ['World, submenu','Europe, submenu','Asia','Africa']);
    assert.equal(await region.inputValue(), '2');
    await region.press('Home');
    await region.press('ArrowRight');
    await region.press('ArrowRight');
    assert.deepEqual((await urls()).slice(3), ['/dropdown/expand?path=&index=0&id=region']);
    await reply(3, options.child);
    assert.equal(await child.count(), 1);
    assert.equal(await child.evaluate(el => el === document.activeElement), true);
    await child.press('ArrowLeft');
    await child.press('ArrowLeft');
    assert.deepEqual((await urls()).slice(4), ['/dropdown/collapse?path=&id=region']);
    await reply(4, 'Submenu closed.');
    assert.equal(await child.count(), 0);
    assert.equal(await region.evaluate(el => el === document.activeElement), true);
    await region.press('ArrowRight');
    await region.press('Escape');
    await reply(6, '');
    await open(7);
    await reply(5, options.child);
    assert.equal(await child.count(), 0);
    assert.equal(await region.evaluate(el => el === document.activeElement), true);
    assert.equal(await region.locator('option').count(), 3);
    await region.press('ArrowRight');
    await page.evaluate(() => requests[9].reject(new Error('Lost response')));
    await reply(10, '');
    await reply(11, '');
    assert.equal(await page.evaluate(() => FM.dropdown.levelRequest), null);
    assert.equal(await region.evaluate(el => el === document.activeElement), true);
    await region.press('Escape');
    await reply(12, '');
    await reply(13, '<main><h1>World</h1><p><select id="region" data-dd="1" aria-label="Region"><option>World</option></select></p></main>');
    assert.equal(await page.evaluate(() => FM.core.dd), null);
    assert.equal(await region.innerText(), 'World');
    assert.equal((await urls()).filter(url => url.startsWith('/dropdown/expand')).length, 3);
    assert.equal((await urls()).some(url => url.startsWith('/dropdown/select')), false);
    await open(14);
    await region.press('ArrowRight');
    await reply(16, options.child);
    await child.press('ArrowLeft');
    await reply(17, 'No dropdown is open. Refresh the screen.');
    assert.deepEqual((await urls()).slice(18), [
      '/speak?text=No%20dropdown%20is%20open.%20Refresh%20the%20screen.',
      '/dropdown/close?id=region'
    ]);
    await reply(18, '');
    await reply(19, '');
    await reply(20, '<main><h1>World</h1><p><select id="region" data-dd="1" aria-label="Region"><option>Europe</option></select></p></main>');
    assert.equal(await region.innerText(), 'Europe');
    assert.equal(await region.evaluate(el => el === document.activeElement), true);
    assert.equal(await child.count(), 0);
    assert.equal(await page.evaluate(() => FM.core.dd), null);
    await open(21);
    await region.press('End');
    await region.press('Enter');
    await page.evaluate(() => requests[23].reject(new Error('Lost continuation')));
    await reply(24, '');
    await reply(25, '');
    await region.press('Enter');
    assert.equal((await urls()).filter(url => url.startsWith('/dropdown/more')).length, 2);
    await region.press('Escape');
    await reply(26, '');
    await reply(27, '<main><h1>World</h1><p><select id="region" data-dd="1" aria-label="Region"><option>Asia</option></select></p></main>');
    assert.equal(await region.innerText(), 'Asia');
    assert.equal(await region.evaluate(el => el === document.activeElement), true);
    await region.press('Enter');
    await region.press('Escape');
    await reply(28, 'No dropdown is open. Refresh the screen.');
    assert.equal((await urls()).length, 29);
    await region.press('Enter');
    await region.press('Escape');
    await page.evaluate(() => requests[29].reject(new Error('Lost opening')));
    await reply(30, '');
    assert.deepEqual((await urls()).slice(29), [
      '/dropdown/open?id=region&screen=team', '/dropdown/close?id=region'
    ]);
    assert.equal(await page.evaluate(() => FM.core.dd), null);
    assert.equal(await region.evaluate(el => el === document.activeElement), true);
    await page.evaluate(() => {
      document.querySelector('#fmroot').insertAdjacentHTML('beforeend',
        '<p><select id="country" data-dd="1" aria-label="Country"><option>Brazil</option></select></p>');
    });
    const country = page.locator('#country');
    await open(31);
    await region.press('End');
    await region.press('Enter');
    await page.keyboard.press('Tab');
    await reply(33, options.more);
    assert.equal(await country.evaluate(el => el === document.activeElement), true);
    assert.equal(await region.inputValue(), '2');
    await region.press('Home');
    await region.press('ArrowRight');
    await page.keyboard.press('Tab');
    await reply(34, options.child);
    assert.equal(await country.evaluate(el => el === document.activeElement), true);
    assert.equal(await child.count(), 1);
    await child.press('ArrowLeft');
    await page.keyboard.press('Tab');
    await reply(35, 'Submenu closed.');
    assert.equal(await country.evaluate(el => el === document.activeElement), true);
    assert.equal(await child.count(), 0);
    await region.press('Escape');
    await reply(36, '');
    await open(37);
    await region.press('End');
    await region.press('Enter');
    await reply(39, options.more);
    await region.press('Enter');
    await reply(40, 'Asia selected');
    await reply(41, '');
    assert.equal(await region.innerText(), 'Asia');
    assert.equal(await region.getAttribute('data-loaded'), null);
    await region.press('Enter');
    await reply(42, '<main><h1>World</h1><p><select id="region" data-dd="1" aria-label="Region"><option>Asia</option></select></p></main>');
    assert.deepEqual((await urls()).slice(43), ['/dropdown/open?id=region&screen=team']);
    await reply(43, options.initial);
    await reply(44, '');
    assert.equal(await region.evaluate(el => el === document.activeElement), true);
    await region.press('Escape');
    await reply(45, '');
    await reply(46, '<main><h1>World</h1><p><select id="region" data-dd="1" aria-label="Region"><option>Asia</option></select></p></main>');
    assert.equal(await region.evaluate(el => el === document.activeElement), true);
    await open(47);
    await region.press('End');
    await region.press('Enter');
    await reply(49, options.more);
    await region.press('ArrowDown');
    await page.keyboard.down('Enter');
    await reply(50, 'That option could not be applied. Nothing was changed.');
    await reply(51, '');
    assert.equal(await region.innerText(), 'Asia');
    await page.keyboard.down('Enter');
    assert.deepEqual((await urls()).slice(53), []);
    await reply(52, '<main><h1>World</h1><p><select id="region" data-dd="1" aria-label="Region"><option>Asia</option></select></p></main>');
    assert.equal(await page.evaluate(() => FM.core.dd), null);
    await region.focus();
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    assert.deepEqual((await urls()).slice(53), []);
    await open(53);
    await region.press('Escape');
    await reply(55, '');
    const restore = '<main><h1>World</h1><p><select id="region" data-dd="1" aria-label="Region">' +
      '<option>World</option></select></p><button id="next" type="button">Next</button></main>';
    await page.evaluate(() => FM.core.refresh());
    await reply(56, restore);
    await region.press('End');
    await region.press('Escape');
    await region.press('ArrowDown');
    await reply(57, options.initial);
    assert.equal(await region.getAttribute('data-loaded'), '1');
    assert.equal(await region.inputValue(), '1');
    assert.deepEqual((await urls()).slice(57), ['/dropdown/open?id=region&screen=team', '/speak?text=Europe%2C%20submenu']);
    await reply(58, '');
    await page.evaluate(() => FM.core.refreshOrDefer(true));
    await region.press('Escape');
    await reply(59, '');
    await reply(60, restore);
    for (const reopen of [false, true]) {
      const index = (await urls()).length;
      await region.press('End');
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'next');
      await page.keyboard.press('Shift+Tab');
      if (reopen) await region.press('Enter');
      await reply(index, options.initial);
      assert.equal(await region.getAttribute('data-loaded'), reopen ? '1' : null);
      if (reopen) {
        assert.equal(await region.inputValue(), '0');
        await reply(index+1, '');
        await region.press('Escape');
        await reply(index+2, '');
      } else {
        assert.equal((await urls())[index+1], '/dropdown/close?id=region');
        await reply(index+1, '');
      }
      assert.equal(await page.evaluate(() => FM.core.dd), null);
    }
    const duringOpen = (await urls()).length;
    await region.press('ArrowDown');
    await page.evaluate(() => FMES.dispatchEvent(new MessageEvent('values', {
      data: JSON.stringify({region:'Updated region', __fm_value_at:'301'})
    })));
    assert.equal(await region.evaluate(el => el === document.activeElement), true);
    await reply(duringOpen, options.initial);
    assert.equal(await region.getAttribute('data-loaded'), '1');
    assert.equal(await region.inputValue(), '1');
    await reply(duringOpen+1, '');
    await region.press('Escape');
    await reply(duringOpen+2, '');
    assert.equal(await region.innerText(), 'Updated region');
    const sameOwner = (await urls()).length;
    await open(sameOwner);
    await region.press('Escape');
    await region.press('ArrowDown');
    assert.deepEqual((await urls()).slice(sameOwner+2), ['/dropdown/close?id=region']);
    await reply(sameOwner+2, 'Dropdown closed.');
    await reply(sameOwner+3, options.initial);
    assert.equal(await region.inputValue(), '1');
    await reply(sameOwner+4, '');
    await region.press('Escape');
    await reply(sameOwner+5, 'Dropdown closed.');
    for (const outcome of ['cancelled', 'refused', 'changed']) {
      const index = (await urls()).length;
      await open(index);
      if (outcome === 'changed') await page.evaluate(() => FM.core.refreshOrDefer(true));
      await region.press('Escape');
      await region.press('Enter');
      if (outcome === 'cancelled') await region.press('Escape');
      await reply(index+2, outcome === 'refused' ? 'Could not close.' : 'Dropdown closed.');
      if (outcome === 'refused') await reply(index+3, '');
      if (outcome === 'changed') {
        await reply(index+3, restore.replace('data-dd="1"', 'data-dd="1" data-fm-command-context="new"'));
        await reply(index+4, '');
      }
      assert.equal((await urls()).slice(index+2).filter(url => url.startsWith('/dropdown/open')).length, 0);
      assert.equal(await page.evaluate(() => FM.core.dd), null);
      assert.equal(await page.evaluate(() => FM.dropdown.closing.size), 0);
    }
    const withRibbon = '<h1>World</h1><p><select id="region" data-dd="1" aria-label="Region"><option>World</option></select></p>' +
      '<button id="continue" type="button" data-fm-continue data-fm-command-context="continue:1" onclick="act(\'continue\')">Continue</button>';
    const check = () => page.evaluate(() => ({
      owner: FM.core.dd, commands: requests.map(r => r.url.split('?')[0])
    }));
    const scenarios = ['success','refused','interrupted','changed-close','new-menu','lost'];
    for (const mode of scenarios) {
      await page.evaluate(markup => { FM.core.abandonInteractionForScreenChange(); document.getElementById('fmroot').innerHTML = markup; }, withRibbon);
      const base = (await urls()).length;
      await open(base);
      await page.keyboard.press('Alt+Enter');
      assert.equal((await urls())[base + 2], '/continue/press?context=continue%3A1');
      if (mode === 'new-menu') await page.evaluate(() => { FM.dropdown.gen++; });
      if (mode === 'lost') await page.evaluate(i => requests[i].reject(new Error('lost')), base + 2);
      else await reply(base + 2, mode === 'success' ? '' : mode === 'refused' ? 'continue not available' :
        mode === 'interrupted' ? 'Continue could not be confirmed. Check the current screen before trying again.' :
        'The previous Continue action is no longer available.');
      await page.waitForFunction(() => !FM.continuebtn.pending, null, {timeout:2000});
      const state = await check();
      for (let i = base + 3; i < state.commands.length; i++) {
        const route = state.commands[i];
        await reply(i, route === '/body' ? withRibbon : route === '/dropdown/close' ? 'Dropdown closed.' : '');
      }
      if (state.commands.slice(base).includes('/dropdown/close')) {
        await reply(state.commands.length, withRibbon);
        await page.waitForFunction(() => !FM.core.refreshing, null, {timeout:2000});
      }
      const final = await check();
      const commands = final.commands.slice(base);
      const count = route => commands.filter(path => path === route).length;
      assert.equal(count('/continue/press'), 1, mode);
      assert.equal(count('/dropdown/close'), mode === 'success' || mode === 'new-menu' ? 0 : 1, mode);
      assert.equal(count('/body'), mode === 'new-menu' ? 0 : 1, mode);
      assert.equal(final.owner, mode === 'new-menu' ? 'region' : null, mode);
      assert.equal(await region.getAttribute('data-loaded'), mode === 'new-menu' ? '1' : null, mode);
    }
    assert.deepEqual(errors, []);
    console.log('PASS: dropdown continuation, expand, collapse, cancellation and same-owner reopen');
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode=1; });
