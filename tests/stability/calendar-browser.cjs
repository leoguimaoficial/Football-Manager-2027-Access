const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {chromium} = require('../companion/node_modules/playwright');
const {default: AxeBuilder} = require('../companion/node_modules/@axe-core/playwright');

const root = path.resolve(__dirname, '../..');
const read = name => fs.readFileSync(path.join(root, 'FM27Access.Plugin/Server', name), 'utf8');
const client = read('app.js');
const style = read('HtmlRenderer.cs').match(/button,select\{[^}]+\}/)[0];
// Render the actual game-independent grid against a disposable availability set.
const grids = JSON.parse(execFileSync('pwsh', ['-NoProfile', '-Command', [
  "$ErrorActionPreference = 'Stop'",
  "Add-Type -Path (Resolve-Path 'FM27Access.Navigation/bin/Release/net6.0/FM27Access.Navigation.dll')",
  '$enabled = [bool[]]::new(32)',
  'foreach ($day in 1..31) { $enabled[$day] = $true }',
  '$enabled[28] = $false',
  '$feb = [FM27Access.Navigation.CalendarGrid]::BuildPanel("when",2028,2,$enabled,29,$true,$true,$true,$true)',
  '$mar = [FM27Access.Navigation.CalendarGrid]::BuildPanel("when",2028,3,$enabled,0,$true,$true,$true,$true)',
  '@($feb,$mar) | ConvertTo-Json -Compress'
].join('\n')], {cwd:root, encoding:'utf8', timeout:15000}));
const feb = '<div data-cal-nav data-pm="2028/1" data-nm="2028/3">' + grids[0] + '</div>';
const mar = '<div data-cal-nav data-pm="2028/2" data-nm="2028/4">' + grids[1] + '</div>';

async function run() {
  const browser = await chromium.launch({headless:true});
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.abort());
    await page.setContent('<!doctype html><html lang="en"><title>Calendar</title><style>' + style + '</style>' +
      '<main id="fmroot"><h1>Calendar</h1><button id="when" type="button" aria-expanded="false" ' +
      'onclick="fmdate(\'when\')" data-fm-command-context="window">29/02/2028</button>' +
      '<div id="when-panel" class="fm-date-panel"></div><button id="next" type="button">Next</button></main></html>');
    await page.evaluate(() => {
      window.FMTOKEN = 'calendar';
      window.FM_CAPABILITIES = {matchAudio:false};
      window.EventSource = class extends EventTarget {};
      window.requests = [];
      window.fetch = url => new Promise((resolve, reject) => requests.push({
        url, reject, reply: (text, token) => resolve({ok:true,
          headers:new Headers(token ? {'X-FM-Token':token} : {}), text:async () => text})
      }));
    });
    await page.addScriptTag({content:read('idiomorph.min.js')});
    await page.addScriptTag({content:client});
    const reply = async (path, text, token) => {
      await page.waitForFunction(path => requests.some(r => r.url.startsWith(path) && !r.done), path, {timeout:2000});
      await page.evaluate(({path,text,token}) => {
        const r = requests.find(item => item.url.startsWith(path) && !item.done);
        r.done = true;
        r.reply(text,token);
      }, {path,text,token});
    };
    const focused = () => page.evaluate(() => document.activeElement.getAttribute('data-day') || document.activeElement.id);
    const urls = () => page.evaluate(() => requests.map(r => r.url));
    await page.locator('#when').focus();
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await reply('/date/cal', feb);
    assert.equal(await focused(), '29');
    assert.equal(await page.getByRole('gridcell', {name:'Tuesday February 29 2028'}).count(), 1);
    assert.equal(await page.getByRole('grid', {name:'February 2028'}).count(), 1);
    const audit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    assert.deepEqual(audit.violations.map(v => v.id), []);
    await page.keyboard.press('ArrowLeft');
    assert.equal(await focused(), '28');
    await page.keyboard.press('Enter');
    await reply('/speak', '');
    assert.equal((await urls()).filter(url => url.startsWith('/date/set')).length, 0);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await reply('/date/cal', mar);
    assert.equal(await focused(), '1');
    await page.keyboard.press('ArrowLeft');
    await reply('/date/cal', feb);
    assert.equal(await focused(), '29');
    await page.keyboard.press('ArrowRight');
    await page.locator('#next').focus();
    await reply('/date/cal', mar);
    assert.equal(await focused(), 'next');
    assert.equal(await page.getByRole('grid', {name:'March 2028'}).count(), 1);
    await page.locator('[data-day="1"]').press('Escape');
    assert.equal(await focused(), 'when');
    assert.equal(await page.locator('#when').getAttribute('aria-expanded'), 'false');
    assert.equal(await page.getByRole('grid').count(), 0);
    await page.keyboard.press('Enter');
    await page.locator('#next').focus();
    await reply('/date/cal', feb);
    assert.equal(await focused(), 'next');
    assert.equal(await page.locator('#when').getAttribute('aria-expanded'), 'true');
    await page.locator('#when-nm').press('Enter');
    await page.locator('#next').focus();
    await reply('/date/cal', mar);
    assert.equal(await focused(), 'next');
    assert.equal(await page.getByRole('grid', {name:'March 2028'}).count(), 1);
    await page.locator('#when-pm').press('Enter');
    await page.locator('#next').focus();
    await reply('/date/cal', 'Calendar unavailable.');
    assert.equal(await focused(), 'next');
    assert.equal(await page.locator('#when').getAttribute('aria-expanded'), 'false');
    await reply('/speak', '');
    await page.locator('#when').press('Enter');
    await page.keyboard.press('Escape');
    await reply('/date/cal', feb);
    assert.equal(await page.getByRole('grid').count(), 0);
    assert.equal(await focused(), 'when');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => requests.filter(r => r.url.startsWith('/date/cal') && !r.done).length === 2);
    const before = (await urls()).length;
    await page.evaluate(() => {
      const previous = requests.find(r => r.url.startsWith('/date/cal') && !r.done);
      previous.done = true;
      previous.reject(Error('Old calendar disconnected'));
    });
    assert.deepEqual((await urls()).slice(before), ['/clientlog']);
    await reply('/date/cal', feb);
    assert.equal(await focused(), '29');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    await reply('/date/cal', mar);
    assert.equal(await focused(), '28');
    assert.equal(await page.getByRole('grid', {name:'February 2028'}).count(), 1);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await reply('/speak', '');
    assert.equal((await urls()).filter(url => url.startsWith('/date/set')).length, 0);
    await reply('/date/cal', mar);
    assert.equal(await focused(), '1');
    for (const key of ['Enter', 'Space']) {
      const start = (await urls()).length;
      await page.keyboard.down(key);
      await reply('/date/set', 'That date is not available.');
      await reply('/speak', '');
      await page.keyboard.down(key);
      await page.keyboard.up(key);
      assert.equal((await urls()).slice(start).filter(url => url.startsWith('/date/set')).length, 1);
    }
    assert.equal(await focused(), '1');
    assert.equal(await page.locator('#when').getAttribute('aria-expanded'), 'true');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await reply('/date/cal', feb);
    assert.equal(await page.getByRole('grid').count(), 0);
    await page.evaluate(() => document.getElementById('when').insertAdjacentHTML('beforebegin',
      '<select id="role" data-dd="1" aria-label="Role"><option>Current</option></select>'));
    await page.locator('#role').press('Enter');
    await reply('/dropdown/open', '<option value="0">Current</option><option value="1">New</option>');
    await reply('/speak?text=Current', '');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    assert.equal(await focused(), 'when');
    const beforeDate = (await urls()).length;
    await page.keyboard.press('Enter');
    assert.deepEqual((await urls()).slice(beforeDate), []);
    await reply('/dropdown/select', 'New selected');
    await reply('/speak?text=New%20selected', '');
    const settled = '<h1>Calendar</h1><select id="role" data-dd="1" aria-label="Role"><option>New</option></select>' +
      '<button id="when" type="button" aria-expanded="false" onclick="fmdate(\'when\')" data-fm-command-context="window">29/02/2028</button>' +
      '<div id="when-panel" class="fm-date-panel"></div><button id="next" type="button">Next</button>';
    await reply('/body', settled);
    await reply('/date/cal', feb);
    assert.equal(await focused(), '29');
    await page.keyboard.press('Escape');
    for (const cancel of ['Escape', 'Tab']) {
      await page.locator('#role').press('Enter');
      await reply('/dropdown/open', '<option value="0">New</option>');
      await reply('/speak?text=New', '');
      await page.keyboard.press('Enter');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await page.keyboard.press(cancel);
      await reply('/dropdown/select', 'New selected');
      await reply('/speak?text=New%20selected', '');
      await reply('/body', settled);
      assert.equal(await focused(), cancel === 'Tab' ? 'next' : 'when');
      assert.equal(await page.evaluate(() => FM.date.waiting), null);
      assert.equal(await page.evaluate(() => FM.core.dd), null);
      assert.equal(await page.evaluate(() => requests.some(r => !r.done && r.url.startsWith('/date/cal'))), false);
    }
    assert.ok((await urls()).filter(url => url.startsWith('/date/cal')).every(url => url.includes('context=window')));
    const withSearch = settled.replace('<button id="when"', '<input id="city" role="combobox" data-sdd="1" aria-label="City" ' +
      'oninput="fmsearch(this)"><ul role="listbox" id="city-lb" hidden></ul><button id="when"');
    await page.evaluate(() => FM.core.refresh());
    await reply('/body', withSearch);
    await page.locator('#city').fill('Por');
    await page.keyboard.press('ArrowDown');
    await reply('/searchdropdown/open', '');
    await reply('/searchdropdown/filter', '<li role="option" data-index="0">Porto</li>');
    await page.keyboard.press('Tab');
    assert.equal(await focused(), 'when');
    await page.keyboard.press('Enter');
    assert.equal((await urls()).filter(url => url.startsWith('/searchdropdown/close')).length, 1);
    await reply('/searchdropdown/close', 'Search closed.');
    await reply('/body', withSearch);
    await reply('/date/cal', feb);
    assert.equal(await focused(), '29');
    assert.equal(await page.evaluate(() => FM.core.dd), 'when');
    await page.keyboard.press('Escape');
    await page.locator('#when').press('Enter');
    await reply('/date/cal', feb);
    assert.equal(await focused(), '29');
    const beforeGlobal = (await urls()).length;
    for (const chord of ['Alt+ArrowLeft', 'Alt+ArrowRight', 'Control+Enter', 'Meta+Enter']) {
      await page.keyboard.press(chord);
      assert.equal(await focused(), '29');
    }
    await page.keyboard.press('Alt+Enter');
    assert.deepEqual((await urls()).slice(beforeGlobal), ['/continue/press']);
    await reply('/continue/press', '');
    await reply('/body', withSearch);
    assert.equal(await page.evaluate(() => FM.core.dd), null);
    await page.locator('#city').fill('Por');
    await page.keyboard.press('ArrowDown');
    await reply('/searchdropdown/open', '');
    await reply('/searchdropdown/filter', '<li role="option" data-index="0">Porto</li>');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    const start = (await urls()).length;
    await reply('/searchdropdown/close', 'Search closed.');
    await reply('/body', withSearch.replace('context="window"', 'context="replacement"'));
    assert.equal(await focused(), 'when');
    assert.deepEqual((await urls()).slice(start).filter(url => url.startsWith('/date/cal')), []);
    assert.equal(await page.evaluate(() => FM.core.dd), null);
    await reply('/speak?text=The%20date%20field%20changed', '');
    await page.keyboard.press('Enter');
    await reply('/date/cal?id=when&screen=calendar&context=replacement', feb);
    assert.equal(await focused(), '29');
    await page.keyboard.press('Escape');
    const city = page.locator('#city');
    await city.fill('Por');
    await page.keyboard.press('ArrowDown');
    await reply('/searchdropdown/open', '');
    await reply('/searchdropdown/filter', '<li role="option" data-index="0">Porto</li>');
    await page.keyboard.press('Enter');
    await reply('/searchdropdown/select', 'Porto selected');
    await reply('/speak?text=Porto%20selected', '');
    await city.fill('Lis');
    await page.keyboard.press('ArrowDown');
    await reply('/body', withSearch);
    await reply('/searchdropdown/open', '');
    assert.equal(await page.evaluate(() => FM.core.blur), null);
    assert.equal(await focused(), 'city');
    assert.equal(await city.inputValue(), 'Lis');
    await reply('/searchdropdown/filter', '<li role="option" data-index="0">Lisbon</li>');
    assert.equal(await focused(), 'city');
    assert.equal(await city.inputValue(), 'Lis');
    await page.keyboard.press('Escape');
    await reply('/searchdropdown/close', 'Search closed.');
    await reply('/body', withSearch);
    assert.equal(await focused(), 'city');
    await page.keyboard.press('ArrowDown');
    await reply('/searchdropdown/open', '');
    await reply('/searchdropdown/filter', '<li role="option" data-index="0">Lisbon</li>');
    await page.keyboard.press('Enter');
    await reply('/searchdropdown/select', 'Lisbon selected');
    await reply('/speak?text=Lisbon%20selected', '');
    await page.keyboard.press('ArrowDown');
    await reply('/body', withSearch);
    await reply('/searchdropdown/open', '');
    await reply('/searchdropdown/filter?q=Lisbon', '<li role="option" data-index="0">Lisbon</li>');
    assert.equal(await focused(), 'city');
    await page.keyboard.press('Escape');
    await reply('/searchdropdown/close', 'Search closed.');
    await reply('/body', withSearch);
    assert.equal(await focused(), 'city');
    await page.evaluate(() => FM.core.refresh());
    await city.fill('Old');
    await page.keyboard.press('ArrowDown');
    const visitStart = (await urls()).length;
    await page.evaluate(() => {
      FMES.dispatchEvent(new MessageEvent('screen', {data:'other'}));
      FMES.dispatchEvent(new MessageEvent('screen', {data:'calendar'}));
    });
    await reply('/body', withSearch);
    await reply('/body', withSearch);
    assert.deepEqual((await urls()).slice(visitStart).filter(url => url.startsWith('/searchdropdown/')), []);
    await page.evaluate(() => FM.search.tail);
    assert.equal(await page.evaluate(() => FM.core.dd), null);
    await city.fill('New');
    await page.keyboard.press('ArrowDown');
    await reply('/searchdropdown/open', '');
    await reply('/searchdropdown/filter?q=New', '<li role="option" data-index="0">Newcastle</li>');
    assert.equal(await page.locator('#city-lb').getByRole('option').innerText(), 'Newcastle');
    await page.keyboard.press('Escape');
    await reply('/searchdropdown/close', 'Search closed.');
    await reply('/body', withSearch);
    await city.fill('Por');
    await page.keyboard.press('ArrowDown');
    await reply('/searchdropdown/open', '');
    await reply('/searchdropdown/filter', '<li role="option" data-index="0">Porto</li>');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await focused(), 'role');
    const beforeRole = (await urls()).length;
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowDown');
    assert.deepEqual((await urls()).slice(beforeRole), []);
    await reply('/searchdropdown/close', 'Search closed.');
    await reply('/body', withSearch);
    await reply('/dropdown/open', '<option value="0">New</option><option value="1">Next</option>');
    await reply('/speak?text=Next', '');
    assert.equal(await page.evaluate(() => FM.core.dd), 'role');
    assert.equal(await page.locator('#role').inputValue(), '1');
    await page.keyboard.press('Escape');
    await reply('/dropdown/close', 'Dropdown closed.');
    for (const mode of ['Escape', 'Tab', 'refused', 'commit', 'replacement']) {
      await city.fill('Por');
      await page.keyboard.press('ArrowDown');
      await reply('/searchdropdown/open', '');
      await reply('/searchdropdown/filter', '<li role="option" data-index="0">Porto</li>');
      if (mode === 'commit' || mode === 'refused') await page.keyboard.press('Enter');
      await page.keyboard.press('Shift+Tab');
      const before = (await urls()).length;
      await page.keyboard.press('Enter');
      if (mode === 'Escape' || mode === 'Tab') await page.keyboard.press(mode);
      if (mode === 'commit' || mode === 'refused') {
        await reply('/searchdropdown/select', mode === 'commit' ? 'Porto selected' : 'Unavailable');
        await reply('/speak', '');
      } else {
        await reply('/searchdropdown/close', 'Search closed.');
      }
      const body = mode === 'replacement' ? withSearch.replace('id="role"', 'id="role" data-fm-command-context="different"') : withSearch;
      await reply('/body', body);
      if (mode === 'commit') {
        await reply('/dropdown/open', '<option value="0">New</option>');
        await reply('/speak?text=New', '');
        assert.equal(await page.evaluate(() => FM.core.dd), 'role');
        await page.keyboard.press('Escape');
        await reply('/dropdown/close', 'Dropdown closed.');
      } else {
        if (mode === 'replacement') await reply('/speak?text=The%20dropdown%20changed', '');
        assert.deepEqual((await urls()).slice(before).filter(url => url.startsWith('/dropdown/')), []);
      }
      assert.equal(await page.evaluate(() => FM.dropdown.waiting), null);
    }
    await page.locator('#role').press('Enter');
    await reply('/dropdown/open', '<option value="0">New</option>');
    await reply('/speak?text=New', '');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    assert.equal(await focused(), 'city');
    await city.fill('Lis');
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.evaluate(() => FM.core.dd), 'role');
    await reply('/dropdown/select', 'New selected');
    await reply('/speak?text=New%20selected', '');
    await city.fill('Lisbo');
    await reply('/body', withSearch);
    await reply('/searchdropdown/open', '');
    await reply('/searchdropdown/filter?q=Lisbo', '<li role="option" data-index="0">Lisbon</li>');
    assert.equal(await page.evaluate(() => FM.core.dd), 'city');
    assert.equal(await page.evaluate(() => FM.dropdown.committing), null);
    assert.equal(await page.locator('#role').getAttribute('data-loaded'), null);
    await page.keyboard.press('Escape');
    await reply('/searchdropdown/close', 'Search closed.');
    await reply('/body', withSearch);
    for (const action of ['Escape', 'Tab', 'refused', 'typing']) {
      await page.locator('#role').press('Enter');
      await reply('/dropdown/open', '<option value="0">New</option>');
      await reply('/speak?text=New', '');
      await page.keyboard.press('Enter');
      await page.keyboard.press('Tab');
      await city.fill('Lima');
      if (action !== 'typing') await page.keyboard.press('ArrowDown');
      const start = (await urls()).length;
      await reply('/dropdown/select', action === 'refused' ? 'Unavailable' : 'New selected');
      await reply('/speak', '');
      if (action === 'Escape' || action === 'Tab') await page.keyboard.press(action);
      await reply('/body', withSearch);
      assert.equal(await page.evaluate(() => FM.search.waiting), null);
      if (action === 'typing') {
        await reply('/searchdropdown/open', '');
        await reply('/searchdropdown/filter?q=Lima', '<li role="option" data-index="0">Lima</li>');
        assert.equal(await city.getAttribute('aria-activedescendant'), null);
        await page.keyboard.press('Escape');
        await reply('/searchdropdown/close', 'Search closed.');
        await reply('/body', withSearch);
      } else {
        assert.deepEqual((await urls()).slice(start).filter(url => url.startsWith('/searchdropdown/')), []);
      }
      assert.equal(await page.evaluate(() => FM.core.dd), null);
    }
    for (const mode of ['leave', 'escape', 'search']) {
      await page.locator('#role').press('Enter');
      await page.keyboard.press('Tab');
      await city.fill('Lisboa');
      await page.keyboard.press('ArrowDown');
      if (mode === 'escape') await page.keyboard.press('Escape');
      if (mode === 'leave') await page.keyboard.press('Tab');
      const start = (await urls()).length;
      await reply('/dropdown/open', '<option value="0">New</option>');
      assert.equal(await page.evaluate(() => FM.core.dd), null);
      assert.deepEqual((await urls()).slice(start), ['/dropdown/close?id=role']);
      await reply('/dropdown/close', 'Dropdown closed.');
      if (mode === 'search') {
        await reply('/searchdropdown/open', '');
        await reply('/searchdropdown/filter?q=Lisboa', '<li role="option" data-index="0">Lisboa</li>');
        assert.equal(await page.evaluate(() => FM.core.dd), 'city');
        await page.keyboard.press('Escape');
        await reply('/searchdropdown/close', 'Search closed.');
        await reply('/body', withSearch);
      } else {
        assert.deepEqual((await urls()).slice(start), ['/dropdown/close?id=role']);
      }
      assert.equal(await page.evaluate(() => FM.search.waiting), null);
    }
    await page.locator('#when').press('Enter');
    await reply('/date/cal', feb);
    await page.keyboard.press('Enter');
    await city.fill('Lond');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await page.evaluate(() => FM.core.dd), 'when');
    await reply('/date/set', 'Set to 29/02/2028');
    await reply('/speak?text=Set%20to', '');
    await reply('/body', withSearch);
    await reply('/searchdropdown/open', '');
    await reply('/searchdropdown/filter?q=Lond', '<li role="option" data-index="0">London</li>');
    assert.equal(await city.inputValue(), 'Lond');
    assert.equal(await city.evaluate(input => input.selectionStart), 3);
    assert.equal(await page.evaluate(() => FM.core.dd), 'city');
    await page.keyboard.press('Escape');
    await reply('/searchdropdown/close', 'Search closed.');
    await reply('/body', withSearch);
    for (const mode of ['refused', 'escape', 'changed']) {
      await page.locator('#when').press('Enter');
      await reply('/date/cal', feb);
      await page.keyboard.press('Enter');
      await city.fill('Lyon');
      await page.keyboard.press('ArrowDown');
      if (mode === 'escape') await page.keyboard.press('Escape');
      const start = (await urls()).length;
      await reply('/date/set', mode === 'refused' ? 'Unavailable' : 'Set to 29/02/2028');
      await reply('/speak', '');
      if (mode === 'refused') {
        assert.equal(await page.evaluate(() => FM.core.dd), 'when');
        await page.locator('#when').press('Escape');
      } else {
        await reply('/body', mode === 'changed' ? withSearch.replace('id="city"', 'id="city" data-fm-command-context="new"') : withSearch);
      }
      assert.deepEqual((await urls()).slice(start).filter(url => url.startsWith('/searchdropdown/')), []);
      assert.equal(await page.evaluate(() => FM.search.waiting), null);
      if (mode === 'changed') assert.equal(await city.inputValue(), '');
    }
    await page.locator('#when').press('Enter');
    await reply('/date/cal', feb);
    await page.keyboard.press('Enter');
    await page.locator('#role').press('Enter');
    const afterDate = (await urls()).length;
    await reply('/date/set', 'Unavailable');
    await reply('/speak?text=Unavailable', '');
    assert.deepEqual((await urls()).slice(afterDate).filter(url => url.startsWith('/dropdown/')), []);
    assert.equal(await page.evaluate(() => FM.core.dd), 'when');
    await page.locator('#when').press('Escape');
    await page.evaluate(() => FM.core.refresh(true));
    await reply('/body', withSearch);
    for (const action of ['open', 'Escape', 'replacement']) {
      await page.locator('#when').press('Enter');
      await reply('/date/cal', feb);
      await page.keyboard.press('Enter');
      await page.locator('#role').press('Enter');
      await page.keyboard.press('ArrowDown');
      if (action === 'Escape') await page.keyboard.press('Escape');
      const start = (await urls()).length;
      await reply('/date/set', 'Set to 29/02/2028');
      await reply('/speak', '');
      assert.deepEqual((await urls()).slice(start).filter(url => url.startsWith('/dropdown/')), []);
      await reply('/body', action === 'replacement' ? withSearch.replace('id="role"', 'id="role" data-fm-command-context="updated"') : withSearch);
      if (action === 'open') {
        await reply('/dropdown/open', '<option value="0">New</option><option value="1">Next</option>');
        await reply('/speak?text=Next', '');
        assert.equal(await page.locator('#role').inputValue(), '1');
        await page.keyboard.press('Escape');
        await reply('/dropdown/close', 'Dropdown closed.');
      } else {
        if (action === 'replacement') await reply('/speak?text=The%20dropdown%20changed', '');
        assert.deepEqual((await urls()).slice(start).filter(url => url.startsWith('/dropdown/')), []);
      }
      assert.equal(await page.evaluate(() => FM.dropdown.waiting), null);
    }
    const withCard = withSearch + '<button id="ana" aria-expanded="false" onclick="fmplayer(\'ana\')">Ana</button>' +
      '<div id="ana-panel" class="fm-player-panel"></div>';
    await page.evaluate(() => FM.core.refresh(true));
    await reply('/body', withCard);
    await page.locator('#when').press('Enter');
    await reply('/date/cal', feb);
    await page.keyboard.press('Enter');
    const first = (await urls()).length;
    await page.locator('#ana').press('Enter');
    assert.deepEqual((await urls()).slice(first), []);
    await reply('/date/set', 'Unavailable');
    await reply('/speak?text=Unavailable', '');
    assert.equal(await page.evaluate(() => FM.core.dd), 'when');
    await page.locator('#when').press('Escape');
    for (const action of ['open', 'Escape', 'replacement']) {
      await page.locator('#when').press('Enter');
      await reply('/date/cal', feb);
      await page.keyboard.press('Enter');
      const start = (await urls()).length;
      await page.locator('#ana').press('Enter');
      if (action === 'Escape') await page.keyboard.press('Escape');
      await reply('/date/set', 'Set to 29/02/2028');
      await reply('/speak', '');
      assert.deepEqual((await urls()).slice(start).filter(url => /\/(dropdown|player)\//.test(url)), []);
      await reply('/body', action === 'replacement' ? withCard.replace('>Ana<', '>Bia<') : withCard);
      if (action === 'open') {
        await reply('/player/panel?id=ana', '<p>Player details</p>');
        assert.equal(await page.evaluate(() => FM.core.dd), 'ana');
        await page.keyboard.press('Escape');
        await reply('/dropdown/close?id=ana', 'Dropdown closed.');
      } else {
        if (action === 'replacement') await reply('/speak?text=The%20player%20changed', '');
        assert.deepEqual((await urls()).slice(start).filter(url => /\/(dropdown|player)\//.test(url)), []);
      }
      assert.equal(await page.evaluate(() => FM.player.waiting), null);
    }
    await page.locator('#when').press('Enter');
    await reply('/date/cal', feb);
    const beforeCard = (await urls()).length;
    await page.locator('#ana').press('Enter');
    assert.deepEqual((await urls()).slice(beforeCard), ['/player/panel?id=ana&screen=calendar']);
    await reply('/player/panel?id=ana', '<p>Player details</p>');
    assert.equal(await page.locator('#when').getAttribute('aria-expanded'), 'false');
    await page.keyboard.press('Escape');
    await reply('/dropdown/close?id=ana', 'Dropdown closed.');
    // A body started before the player opened the calendar can return a new screen.
    await page.evaluate(() => FM.core.refresh());
    await page.locator('#when').press('Enter');
    await reply('/date/cal', feb);
    await page.keyboard.press('Enter');
    await reply('/body', '<main><h1>Another page</h1></main>', 'away');
    assert.equal(await page.evaluate(() => FMTOKEN), 'away');
    assert.equal(await page.evaluate(() => FM.core.dd), null);
    assert.equal(await page.evaluate(() => FM.date.picking), false);
    await page.evaluate(() => FM.core.refresh());
    await reply('/body', withCard, 'calendar');
    const newVisit = (await urls()).length;
    await reply('/date/set', 'Set to 29/02/2028');
    assert.deepEqual((await urls()).slice(newVisit), []);
    assert.equal(await page.locator('#when').getAttribute('aria-expanded'), 'false');
    assert.deepEqual(errors, []);
    console.log('PASS: calendar labels, leap day, disabled date, cross-month focus, Escape and axe');
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
