const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {chromium} = require('../companion/node_modules/playwright');
const {default: AxeBuilder} = require('../companion/node_modules/@axe-core/playwright');

const root = path.resolve(__dirname, '../..');
const source = name => fs.readFileSync(path.join(root, 'FM27Access.Plugin/Server', name), 'utf8');
const style = source('HtmlRenderer.cs').match(/button,select\{[^}]+\}/)[0];
const tabs = JSON.parse(execFileSync('pwsh', ['-NoProfile', '-Command', [
  "$ErrorActionPreference = 'Stop'",
  "Add-Type -Path (Resolve-Path 'FM27Access.Navigation/bin/Release/net6.0/FM27Access.Navigation.dll')",
  'function Render([bool]$selected) {',
  '  $entries = [FM27Access.Navigation.TabBarHtml+TabEntry[]]@(',
  '    [FM27Access.Navigation.TabBarHtml+TabEntry]::new("first","Squad",!$selected,$false),',
  '    [FM27Access.Navigation.TabBarHtml+TabEntry]::new("disabled","Loan",$false,$true),',
  '    [FM27Access.Navigation.TabBarHtml+TabEntry]::new("last","Tactics & Analysis",$selected,$false)',
  '  )',
  '  [FM27Access.Navigation.TabBarHtml]::Build($entries)',
  '}',
  '@((Render $false),(Render $true)) | ConvertTo-Json -Compress'
].join('\n')], {cwd:root, encoding:'utf8', timeout:15000}));
const body = i => '<main><h1>Team</h1><div role="region" aria-label="Reports">' + tabs[i] + '</div></main>';

async function run() {
  const browser = await chromium.launch({headless:true});
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.abort());
    await page.setContent('<!doctype html><html lang="en"><title>Team</title><style>' + style +
      '</style><div id="fmroot">' + body(0) + '</div></html>');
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
    const focus = () => page.evaluate(() => document.activeElement.id);
    const requests = () => page.evaluate(() => window.requests.map(r => r.url));
    const reply = async (index, text) => {
      await page.waitForFunction(i => window.requests.length > i, index, {timeout:2000});
      await page.evaluate(({index,text}) => window.requests[index].reply(text), {index,text});
    };
    await page.locator('#first').focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await focus(), 'last');
    await page.keyboard.press('ArrowRight');
    assert.equal(await focus(), 'first');
    await page.keyboard.press('End');
    assert.equal(await focus(), 'last');
    await page.keyboard.press('Home');
    assert.equal(await focus(), 'first');
    await page.keyboard.press('Tab');
    assert.equal(await focus(), 'last');
    assert.equal(await page.locator('#disabled').isDisabled(), true);
    assert.equal(await page.locator('#last').innerText(), 'Tactics & Analysis');
    assert.deepEqual(await requests(), []);
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await page.keyboard.press('Enter');
    assert.deepEqual(await requests(), ['/activate?id=last&screen=team']);
    await reply(0, 'Activated Tactics');
    await page.keyboard.press('Enter');
    assert.deepEqual(await requests(), ['/activate?id=last&screen=team','/body?c=1']);
    await reply(1, body(1));
    assert.equal(await page.locator('#last').getAttribute('aria-selected'), 'true');
    assert.equal(await focus(), 'last');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Space');
    await reply(2, 'Activated Squad');
    await reply(3, body(0));
    assert.equal(await page.locator('#first').getAttribute('aria-selected'), 'true');
    assert.equal(await focus(), 'first');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowLeft');
    await reply(4, 'Activated Tactics');
    await reply(5, body(1));
    assert.equal(await page.locator('#last').getAttribute('aria-selected'), 'true');
    assert.equal(await focus(), 'first');
    assert.equal(await page.evaluate(() => FM.core.buttonActions.size), 0);
    assert.equal(await page.evaluate(() => FM.core.fetchSeq), 3);
    // Individual Training replaces both native tab handles when the view changes.
    await page.keyboard.press('Enter');
    await reply(6, 'Activated Squad');
    await reply(7, body(0).replaceAll('first', 'newFirst').replaceAll('last', 'newLast'));
    await page.waitForSelector('#newFirst');
    assert.equal(await focus(), 'newFirst');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowLeft');
    await reply(8, 'Activated Tactics');
    await reply(9, body(1).replaceAll('first', 'newFirst').replaceAll('last', 'newLast'));
    await page.waitForSelector('#newLast[aria-selected="true"]');
    assert.equal(await focus(), 'newFirst');
    assert.equal(await page.evaluate(() => FM.core.buttonActions.size), 0);
    const ambiguous = await page.evaluate(() => {
      document.getElementById('newLast').focus();
      FM.core.rememberActionFocus('newLast');
      const saved = FM.core.actionFocus;
      if (FM.core.replacementTab(saved)?.id !== 'newLast') throw Error('Expected a unique selected tab');
      const list = document.querySelector('[role="tablist"]');
      const other = list.cloneNode(true);
      for (const tab of other.querySelectorAll('[role="tab"]')) tab.id += 'Other';
      list.after(other);
      const target = FM.core.replacementTab(saved);
      other.remove();
      return target?.id ?? null;
    });
    assert.equal(ambiguous, null);
    const audit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    assert.deepEqual(audit.violations.map(v => v.id), []);
    assert.deepEqual(errors, []);
    console.log('PASS: native tab markup, disabled skip, keyboard wrap, one action per selection, focus and axe');
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
