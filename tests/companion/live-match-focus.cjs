// Start with the sole Companion on a paused live match in a disposable career.
// This advances only match time and closes the tactics view without editing it.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {default: AxeBuilder} = require('@axe-core/playwright');
const openClient = require('./original-client.cjs');

assert.ok(process.env.FM27_COMPANION_CDP, 'Attach to the actual Companion WebView2');

async function run() {
  const client = await openClient({initScript: () => {
    window.matchFocusTrace = [];
    window.matchArrowTrace = [];
    for (const type of ['focusin', 'focusout']) {
      document.addEventListener(type, event => matchFocusTrace.push([type, event.target.id]), true);
    }
    document.addEventListener('keydown', event => {
      if (event.ctrlKey && event.code === 'ArrowDown') matchArrowTrace.push(event.defaultPrevented);
    });
  }});
  const {page, poll, settled} = client;
  const play = 'Play (match paused)';
  const pause = 'Pause (match playing)';
  const playback = page.getByRole('button', {name: /^(Play \(match paused\)|Pause \(match playing\))$/});
  const score = page.locator('#fmscore').or(page.locator('#fmroot p').filter({hasText: /^\d{1,3}:\d{2}$/})).first();
  const cards = page.locator('button[onclick^="fmplayer("]');
  const report = {checks: [], audits: []};
  const activity = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.pathname === '/activate') activity.push({id: url.searchParams.get('id'), method: request.method()});
  });
  const observe = state => poll(() => playback.textContent().then(text => text === state), 'Native playback changed to ' + state);
  const idle = () => page.waitForFunction(() => !FM.core.refreshing && !FM.core.pending);
  const focusTrace = () => page.evaluate(() => matchFocusTrace.slice());
  const resetTrace = () => page.evaluate(() => { matchFocusTrace.length = 0; matchArrowTrace.length = 0; });

  async function toggle(name, input, state, focused = true) {
    const id = await playback.getAttribute('id');
    if (focused) await playback.focus();
    const origin = await playback.elementHandle();
    await resetTrace();
    activity.length = 0;
    const result = page.waitForResponse(response => {
      const url = new URL(response.url());
      return url.pathname === '/activate' && url.searchParams.get('id') === id;
    });
    result.catch(() => {});
    await input();
    assert.match(await (await result).text(), /^Activated /);
    await observe(state);
    await idle();
    assert.deepEqual(activity, [{id, method: 'POST'}]);
    assert.deepEqual(await focusTrace(), [], name + ' must not blur or refocus a control');
    assert.ok(await origin.evaluate((element, focused) => element.isConnected
      && (focused ? document.activeElement === element : document.activeElement === document.body), focused));
    report.checks.push({name, id, state, focused, requests: activity.slice()});
  }

  async function readFrom(item) {
    return item.evaluate(element => {
      const node = document.createTreeWalker(element, NodeFilter.SHOW_TEXT).nextNode();
      element.scrollIntoView({block: 'center'});
      const range = document.createRange();
      range.setStart(node, Math.min(node.length, 3));
      range.collapse(true);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      window.matchReadAnchor = node;
      return element.textContent;
    });
  }

  async function assertReadingAnchor() {
    assert.ok(await page.evaluate(() => matchReadAnchor.isConnected && getSelection().focusNode === matchReadAnchor));
    assert.deepEqual(await focusTrace(), []);
    const arrows = await page.evaluate(() => matchArrowTrace.slice());
    assert.ok(arrows.length > 0 && arrows.every(prevented => !prevented), 'Ctrl+Down is left to the reader');
  }

  async function audit(name) {
    const result = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    report.audits.push({name, violations: result.violations.map(issue => issue.id)});
    assert.deepEqual(result.violations, []);
  }

  try {
    report.health = JSON.parse(await client.fetchText('/health'));
    await observe(play);
    const clock = await score.textContent();
    await toggle('Single Play click', () => playback.click(), pause);
    await poll(() => score.textContent().then(text => text !== clock), 'Match clock actually advanced');
    await toggle('Single Pause click', () => playback.click(), play);
    await settled();
    const pausedClock = await score.textContent();
    await page.waitForTimeout(400);
    assert.equal(await score.textContent(), pausedClock);
    await toggle('Held Enter on Play', async () => {
      try {
        for (let press = 0; press < 6; press++) await page.keyboard.down('Enter');
        await observe(pause);
        await idle();
        await page.keyboard.down('Enter');
      } finally {
        await page.keyboard.up('Enter');
      }
    }, pause);
    await toggle('Space on Pause', () => page.keyboard.press('Space'), play);

    // The real card is near the bottom. A DOM Range represents a browsing
    // position here. Speech from NVDA is qualified separately.
    assert.ok(await cards.count() >= 11);
    const card = cards.nth(await cards.count() - 2);
    await playback.focus();
    await page.evaluate(() => FM.core.refresh(false, true));
    await idle();
    await playback.evaluate(el => el.blur());
    const previous = await readFrom(card);
    assert.match(previous, /\d+% condition/);
    await cards.evaluateAll(elements => {
      window.matchTailCards = elements.slice(-5).map(element => ({
        id: element.id, node: element.firstChild, before: element.textContent,
      }));
    });
    await toggle('Play invoked without DOM focus', () => playback.evaluate(el => el.click()), pause, false);
    await page.keyboard.press('Control+ArrowDown');
    const updates = await poll(() => page.evaluate(() => matchTailCards.flatMap(({id, node, before}) => {
      const card = document.getElementById(id);
      if (!card || card.textContent === before) return [];
      return [{before, after: card.textContent, sameTextNode: card.firstChild === node}];
    })).then(changes => changes.length && changes), 'Actual in-match condition or rating update');
    assert.ok(updates.every(change => change.sameTextNode), 'Live values must keep the changed cards’ text nodes');
    await assertReadingAnchor();
    report.checks.push({name: 'Lower squad cards survive live value changes', updates});
    await toggle('Pause invoked without DOM focus', () => playback.evaluate(el => el.click()), play, false);
    await audit('Paused live match');

    await client.activate(page.getByRole('button', {name: 'Tácticas', exact: true}));
    const table = page.locator('table').filter({has: page.getByRole('columnheader', {name: 'Con', exact: true})});
    const index = await table.getByRole('columnheader').allTextContents().then(labels => labels.indexOf('Con'));
    assert.ok(index >= 0);
    const rows = table.locator('tbody > tr');
    assert.ok(await rows.count() >= 11);
    const fitness = rows.nth(await rows.count() - 2).locator('td').nth(index);
    const condition = await readFrom(fitness);
    assert.match(condition, /condition/i);
    await resetTrace();
    for (let press = 0; press < 5; press++) {
      await page.keyboard.press('Control+ArrowDown');
      await page.evaluate(() => FM.core.refresh(false, true));
      await idle();
    }
    await assertReadingAnchor();
    report.checks.push({name: 'Five Ctrl+Down presses through real tactics body updates', condition});
    await audit('In-match tactics and condition table');
    await client.activate(page.getByRole('button', {name: 'Cancelar', exact: true}));
    await observe(play);
    assert.deepEqual(client.errors, []);
    assert.deepEqual(client.requestFailures, []);
    report.success = true;
  } catch (error) {
    report.error = error.stack;
    throw error;
  } finally {
    // Stop our disposable match if a check failed while the clock was running.
    if (await playback.count() === 1 && await playback.textContent() === pause) {
      await playback.click().catch(() => {});
    }
    const output = path.resolve(__dirname, '../../artifacts/match-focus-stability/live-focus.json');
    fs.mkdirSync(path.dirname(output), {recursive: true});
    fs.writeFileSync(output, JSON.stringify(report, null, 2));
    await client.browser.close();
  }
  console.log(`Match focus: ${report.checks.length} live cases, ${report.audits.length} axe audits`);
}

run().catch(error => { console.error(error.stack); process.exitCode = 1; });
