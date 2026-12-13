// Start in the Portuguese Inbox of a disposable career. This changes read
// flags through the native commands. It never saves or advances the game.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {default: AxeBuilder} = require('@axe-core/playwright');
const openClient = require('./original-client.cjs');

assert.ok(process.env.FM27_COMPANION_CDP, 'Attach to the sole Companion WebView2');

async function run() {
  const client = await openClient({initScript: () => {
    window.inboxFocusEvents = [];
    for (const type of ['focusin', 'focusout']) {
      document.addEventListener(type, event => inboxFocusEvents.push({type, id: event.target.id}), true);
    }
  }});
  const {page, poll, settled} = client;
  const requests = [];
  const report = {checks: [], audits: []};
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.pathname === '/activate') requests.push({id: url.searchParams.get('id'), method: request.method()});
  });
  const button = name => page.getByRole('button', {name, exact: typeof name === 'string'});
  const tasks = button(/^Tarefas \(/);
  const all = button('Tudo');
  const unread = button(/^Por Ler \(/);
  const mark = button(/^Mark all (?:as )?read$/i);
  const choose = filter => poll(() => filter.getAttribute('aria-pressed').then(value => value === 'true'), 'Native filter selected');
  const focus = () => page.evaluate(() => document.activeElement.id);

  async function step(name, control, activate, observe, keepsFocus = true) {
    await settled();
    const id = await control.getAttribute('id');
    await control.focus();
    await page.evaluate(() => {
      window.inboxActionOrigin = document.activeElement;
      inboxFocusEvents.length = 0;
    });
    requests.length = 0;
    const response = page.waitForResponse(r => {
      const url = new URL(r.url());
      return url.pathname === '/activate' && url.searchParams.get('id') === id;
    });
    response.catch(() => {});
    await activate();
    assert.match(await (await response).text(), /^Activated /);
    await observe();
    await settled();
    const state = await page.evaluate(() => ({
      focus: document.activeElement.id,
      sameNode: document.activeElement === inboxActionOrigin,
      events: inboxFocusEvents.slice(),
    }));
    report.checks.push({name, id, requests: requests.slice(), ...state});
    assert.deepEqual(requests, [{id, method: 'POST'}]);
    if (keepsFocus) {
      assert.ok(state.sameNode, name + ' must retain the focused DOM node');
      assert.deepEqual(state.events, [], name + ' must not cause a blur/refocus');
    }
  }

  async function audit(name) {
    const result = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    report.audits.push({name, violations: result.violations.map(v => v.id)});
    assert.deepEqual(result.violations, []);
  }

  async function markUnread() {
    const menu = await client.dropdown('Message actions');
    const label = (await menu.locator('option').allTextContents()).find(text => /todos.*não lidos/i.test(text));
    assert.ok(label, 'Native mark-unread option');
    await client.choose(label);
    await poll(async () => Number((await unread.textContent()).match(/\((\d+)\)/)?.[1]) > 0, 'Unread count restored');
  }

  async function delayedTasks() {
    const id = await tasks.getAttribute('id');
    let held = false;
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    const hold = async route => {
      if (new URL(route.request().url()).searchParams.get('id') !== id || held) return route.continue();
      const response = await route.fetch({maxRetries: 0});
      held = true;
      await gate;
      await route.fulfill({response});
    };
    await page.route('**/activate?*', hold);
    try {
      await step('Repeated pointer and assistive clicks while a native reply waits', tasks, async () => {
        await tasks.click();
        await poll(() => held, 'Actual native Tasks response held');
        await tasks.dblclick();
        await tasks.evaluate(el => el.click());
        release();
      }, () => choose(tasks));
    } finally {
      release();
      await page.unroute('**/activate?*', hold);
    }
  }

  async function delayedMarkRead() {
    let watching = false;
    let held = false;
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    const hold = async route => {
      if (!watching || held) return route.continue();
      const response = await route.fetch({maxRetries: 0});
      held = true;
      await gate;
      await route.fulfill({response});
    };
    await page.route('**/body?*', hold);
    try {
      let chosen;
      await step('A late body respects a newer Tab focus', mark, async () => {
        watching = true;
        await mark.click();
        await poll(() => held, 'Actual post-action body held');
        await mark.evaluate(el => el.click());
        await page.keyboard.press('Shift+Tab');
        chosen = await focus();
        assert.equal(chosen, await button('Search messages').getAttribute('id'));
        release();
      }, () => poll(async () => /\(0\)/.test(await unread.textContent()), 'Native unread count reaches zero'), false);
      assert.equal(await focus(), chosen);
      assert.equal(await mark.isDisabled(), true);
    } finally {
      release();
      await page.unroute('**/body?*', hold);
    }
  }

  try {
    report.health = JSON.parse(await client.fetchText('/health'));
    assert.equal(await page.title(), 'Mensagens');
    await client.activate(all);
    await step('One Tasks click', tasks, () => tasks.click(), () => choose(tasks));
    await step('Held Enter before and after All settles', all, async () => {
      try {
        for (let repeat = 0; repeat < 6; repeat++) await page.keyboard.down('Enter');
        await choose(all);
        await settled();
        await page.keyboard.down('Enter');
      } finally {
        await page.keyboard.up('Enter');
      }
    }, () => choose(all));
    await delayedTasks();
    await step('A new Space press is accepted', all, () => page.keyboard.press('Space'), () => choose(all));
    if (await mark.isDisabled()) await markUnread();
    await step('One Mark all as read click', mark, () => mark.click(),
      () => poll(async () => /\(0\)/.test(await unread.textContent()), 'Native unread count reaches zero'));
    assert.equal(await mark.getAttribute('aria-disabled'), 'true');
    assert.equal(await mark.getAttribute('onclick'), null);
    requests.length = 0;
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    assert.deepEqual(requests, []);
    await page.keyboard.press('Tab');
    assert.equal(await focus(), await page.getByRole('combobox', {name: 'Message actions', exact: true}).getAttribute('id'));
    assert.equal(await mark.evaluate(el => el.disabled), true);
    await audit('Read button after leaving its unavailable state');

    await markUnread();
    await delayedMarkRead();
    await audit('Inbox after preserving the later Tab position');
    assert.deepEqual(client.errors, []);
    assert.deepEqual(client.requestFailures, []);
    report.success = true;
  } catch (error) {
    report.error = error.stack;
    throw error;
  } finally {
    const output = path.resolve(__dirname, '../../artifacts/inbox-action-stability/live-actions.json');
    fs.mkdirSync(path.dirname(output), {recursive: true});
    fs.writeFileSync(output, JSON.stringify(report, null, 2));
    await client.browser.close();
  }
  console.log('Inbox action stability: ' + report.checks.length + ' live command cases, ' + report.audits.length + ' axe audits');
}

run().catch(error => { console.error(error.stack); process.exitCode = 1; });
