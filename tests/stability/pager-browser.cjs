const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {chromium} = require('../companion/node_modules/playwright');
const {default: AxeBuilder} = require('../companion/node_modules/@axe-core/playwright');

const root = path.resolve(__dirname, '../..');
const source = name => fs.readFileSync(path.join(root, 'FM27Access.Plugin/Server', name), 'utf8');
const style = source('HtmlRenderer.cs').match(/button,select\{[^}]+\}/)[0];
const pagers = JSON.parse(execFileSync('pwsh', ['-NoProfile', '-Command', [
  "$ErrorActionPreference = 'Stop'",
  "Add-Type -Path (Resolve-Path 'FM27Access.Navigation/bin/Release/net6.0/FM27Access.Navigation.dll')",
  '$pages = foreach ($i in 0..2) {',
  '  $top = [FM27Access.Navigation.TablePagerHtml]::Build("prev","next",$i,3,"results-table")',
  '  $bottom = [FM27Access.Navigation.TablePagerHtml]::Build("back","forward",$i,3,"results-table")',
  '  [pscustomobject]@{top=$top;bottom=$bottom}',
  '}',
  '$pages | ConvertTo-Json -Compress'
].join('\n')], {cwd:root, encoding:'utf8', timeout:15000}));
const body = (i, label = 'Fixtures') => '<main><h1>' + label + '</h1>' + pagers[i].top +
  '<table id="results-table"><thead><tr><th scope="col">Team</th></tr></thead><tbody><tr><td>Club ' + (i+1) +
  '</td></tr></tbody></table>' + pagers[i].bottom + '</main>';

async function run() {
  const browser = await chromium.launch({headless:true});
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.abort());
    await page.setContent('<!doctype html><html lang="en"><title>Fixtures</title><style>' + style +
      '</style><div id="fmroot">' + body(0) + '</div></html>');
    await page.evaluate(() => {
      window.FMTOKEN = 'fixtures';
      window.FM_CAPABILITIES = {matchAudio:false};
      window.EventSource = class extends EventTarget {};
      window.requests = [];
      window.fetch = url => new Promise((resolve, reject) => requests.push({
        url, reject, reply: (text, token) => resolve({ok:true, headers:new Headers({'X-FM-Token':token}), text:async () => text})
      }));
    });
    await page.addScriptTag({content:source('idiomorph.min.js')});
    await page.addScriptTag({content:source('app.js')});
    const focus = () => page.evaluate(() => document.activeElement.id);
    const urls = () => page.evaluate(() => requests.map(r => r.url));
    const reply = async (index, text, token = 'fixtures') => {
      await page.waitForFunction(i => requests.length > i, index, {timeout:2000});
      await page.evaluate(({index,text,token}) => requests[index].reply(text, token), {index,text,token});
    };
    await page.locator('#next').press('Enter');
    await page.locator('#next').press('Enter');
    assert.deepEqual(await urls(), ['/activate?id=next&screen=fixtures','/activate?id=next&screen=fixtures']);
    await reply(1, 'Page 3 of 3');
    await reply(2, '');
    await reply(3, body(2));
    assert.equal(await focus(), 'prev');
    await reply(0, 'Page 2 of 3');
    assert.deepEqual((await urls()).slice(4), ['/body?c=1']);
    await reply(4, body(2));
    assert.equal(await focus(), 'prev');
    await page.locator('#back').press('Enter');
    await reply(5, 'Page 2 of 3');
    await reply(6, '');
    await reply(7, body(1));
    assert.equal(await focus(), 'back');
    await page.locator('#forward').press('Enter');
    await page.evaluate(() => FMES.dispatchEvent(new MessageEvent('screen', {data:'results'})));
    await reply(9, body(0,'Results'), 'results');
    await page.locator('#next').focus();
    await reply(8, 'Page 3 of 3');
    assert.deepEqual((await urls()).slice(10), []);
    assert.equal(await focus(), 'next');
    assert.equal(await page.locator('td').innerText(), 'Club 1');
    await page.locator('#next').press('Enter');
    await page.locator('#next').press('Enter');
    await reply(10, 'Page 2 of 3', 'results');
    await reply(12, '', 'results');
    await reply(13, body(1,'Results'), 'results');
    await reply(11, 'Page 3 of 3', 'results');
    await reply(14, '', 'results');
    await reply(15, body(2,'Results'), 'results');
    assert.deepEqual((await urls()).slice(10), [
      '/activate?id=next&screen=results', '/activate?id=next&screen=results',
      '/speak?text=Page%202%20of%203', '/body?c=1',
      '/speak?text=Page%203%20of%203', '/body?c=1'
    ]);
    assert.equal(await focus(), 'prev');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await reply(17, 'Page 1 of 3', 'results');
    await reply(18, '', 'results');
    await reply(19, body(0,'Results'), 'results');
    await page.evaluate(() => requests[16].reject(new Error('Lost response')));
    await reply(20, body(0,'Results'), 'results');
    await reply(21, '', 'results');
    assert.deepEqual((await urls()).slice(20), ['/body?c=1','/clientlog']);
    assert.equal(await focus(), 'next');
    assert.equal(await page.evaluate(() => FM.tablepager.turns.size), 0);
    const singlePage = '<main><h1>Results</h1><table id="summary"><tbody><tr><td>Summary</td></tr></tbody></table>' +
      '<table id="results-table"><thead><tr><th scope="col">Team</th>' +
      '</tr></thead><tbody><tr><td>Club 1</td></tr></tbody></table></main>';
    await page.locator('#next').press('Enter');
    await reply(22, 'Page 2 of 3', 'results');
    await reply(23, '', 'results');
    await reply(24, singlePage, 'results');
    assert.equal(await focus(), 'results-table');
    await page.evaluate(() => FM.core.refresh());
    await reply(25, body(1,'Results'), 'results');
    await page.locator('#back').press('Enter');
    await reply(26, 'Page 1 of 3', 'results');
    await reply(27, '', 'results');
    await reply(28, singlePage, 'results');
    assert.equal(await focus(), 'results-table');
    assert.equal(await page.locator('#results-table').getAttribute('tabindex'), '-1');
    const audit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    assert.deepEqual(audit.violations.map(item => item.id), []);
    const screen = token => page.evaluate(data => FMES.dispatchEvent(new MessageEvent('screen', {data})), token);
    await screen('fixtures');
    await reply(29, body(0));
    await page.locator('#next').press('Enter');
    await screen('results');
    await reply(31, body(0,'Results'), 'results');
    await screen('fixtures');
    await reply(32, body(0));
    await page.locator('#next').focus();
    await reply(30, 'Page 2 of 3');
    assert.deepEqual((await urls()).slice(33), []);
    assert.equal(await focus(), 'next');
    assert.equal(await page.locator('td').innerText(), 'Club 1');
    assert.equal(await page.evaluate(() => FM.tablepager.turns.size), 0);
    await page.locator('#next').press('Enter');
    await page.evaluate(() => FM.core.refresh());
    await reply(34, body(0,'Results'), 'results');
    await page.evaluate(() => FM.core.refresh());
    await reply(35, body(0));
    await page.evaluate(() => requests[33].reject(new Error('Late reply')));
    await reply(36, '');
    assert.deepEqual((await urls()).slice(36), ['/clientlog']);
    assert.equal(await page.evaluate(() => FM.tablepager.turns.size), 0);
    await page.locator('#next').press('Enter');
    await screen('fixtures\x1fnames:1');
    await reply(38, body(0), 'fixtures\x1fnames:1');
    await reply(37, 'Page 2 of 3');
    await reply(39, '');
    await reply(40, body(1), 'fixtures\x1fnames:1');
    assert.equal(await focus(), 'next');
    assert.equal(await page.locator('td').innerText(), 'Club 2');
    const withSelection = i => body(i).replace('<table id="results-table">',
      '<button type="button" id="page-selection" data-fm-command-context="page:' + i +
      ':3:' + (i === 2 ? 3 : 50) + '" onclick="act(\'page-selection\')">Select all on page</button>' +
      '<table id="results-table">');
    await page.evaluate(() => FM.core.refresh());
    await reply(41, withSelection(2), 'fixtures\x1fnames:1');
    await page.locator('#page-selection').press('Enter');
    assert.equal((await urls())[42], '/activate?id=page-selection&screen=fixtures%1Fnames%3A1&context=page%3A2%3A3%3A3');
    await page.evaluate(() => FM.core.refresh());
    await reply(43, withSelection(1), 'fixtures\x1fnames:1');
    await reply(42, 'The table page changed. Refresh before selecting rows.', 'fixtures\x1fnames:1');
    await reply(44, withSelection(1), 'fixtures\x1fnames:1');
    await page.locator('#page-selection').press('Enter');
    assert.equal((await urls())[45], '/activate?id=page-selection&screen=fixtures%1Fnames%3A1&context=page%3A1%3A3%3A50');
    await reply(45, '50 selected');
    await reply(46, '');
    await reply(47, withSelection(1), 'fixtures\x1fnames:1');
    assert.deepEqual((await urls()).slice(46), ['/speak?text=50%20selected', '/body?c=1']);
    assert.equal(await focus(), 'page-selection');
    assert.deepEqual(errors, []);
    console.log('PASS: native pager markup, two turns, reversed delivery, edge focus, navigation and axe');
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode=1; });
