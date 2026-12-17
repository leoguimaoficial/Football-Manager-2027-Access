// Open the full Inbox in a freshly loaded copy of the Barcelona UI checkpoint.
// Changes only native read flags in memory. No message actions, saving or simulation.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {default: AxeBuilder} = require('@axe-core/playwright');

(async () => {
  const c = await require('./original-client.cjs')();
  const {page, poll, settled, activate, fetchText} = c;
  const out = path.resolve(__dirname, '../../artifacts/unread-message-count');
  fs.mkdirSync(out, {recursive: true});
  const steps = [];
  const button = name => page.getByRole('button', {name, exact: true});
  const unread = page.locator('[data-fm-msg-unread-filter]');
  const ribbon = page.locator('[data-fm-continue]');
  const inboxRows = page.locator('tr[data-fm-message-id]');
  const message = page.locator('[data-fm-message-view-id]');
  const subject = row => row.locator('button[onclick^="FM.msgview.open"]');
  const rows = () => inboxRows.evaluateAll(rs => rs.map(r => ({
    id: r.dataset.fmMessageId, status: r.cells[0].textContent, subject: r.cells[1].textContent,
  })));
  const focused = () => page.evaluate(() => document.activeElement.id);
  const count = async () => Number((await unread.textContent()).match(/\((\d+)\)/)?.[1]);
  const clock = async () => (await fetchText('/continue')).split('. ').at(-1);

  async function select(filter) {
    const id = await filter.getAttribute('id');
    await activate(filter);
    await poll(async () => await filter.getAttribute('aria-pressed') === 'true' && await focused() === id,
      'native filter selection retains its button focus');
  }

  async function arrive(expected) {
    await poll(async () => await message.getAttribute('data-fm-message-view-id') === expected.id
      && await page.evaluate(() => document.activeElement.hasAttribute('data-fm-msg-body')), 'actual message and body focus');
    assert.equal(await page.title(), expected.subject);
  }

  async function close(key, expectedCount) {
    if (key === 'Enter') await button('Close message').press('Enter');
    else await page.keyboard.press('Escape');
    await poll(async () => await page.title() === 'Mensagens' && await message.count() === 0
      && await count() === expectedCount && await page.evaluate(() => FM.core.msgStash === null), 'current inbox on close');
    await settled();
  }

  async function audit(name) {
    const scan = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    assert.deepEqual(scan.violations.map(v => v.id), [], name);
    steps.push(name);
    console.log(name);
  }

  async function next(expected, expectedCount, key) {
    await ribbon.focus();
    const origin = await ribbon.getAttribute('id');
    assert.equal(await ribbon.textContent(), 'Próxima mensagem');
    assert.match(await fetchText('/continue'), /^Próxima mensagem\. /);
    const beforeClock = await clock();
    const was = c.requests.at(-1)?.id ?? 0;
    if (key === 'click') await ribbon.click();
    else await page.keyboard.press(key);
    await arrive(expected);
    assert.equal(c.requests.filter(r => r.id > was && r.method === 'POST'
      && ['/activate', '/continue/press', '/message/open'].includes(r.path)).length, 1, 'one native command');
    assert.equal(c.requests.some(r => r.id > was && r.path === '/message/open'), false, 'selected pane opens without activating its row again');
    assert.equal(await ribbon.count(), 0, 'the reading view covers the ribbon');
    await audit(`Native ${key} opens NewsItem ${expected.id}`);
    await close(expectedCount === 0 ? 'Enter' : 'Escape', expectedCount);
    await poll(async () => await focused() === origin, 'return to the exact ribbon control');
    assert.equal(await clock(), beforeClock, 'reading a single message leaves the clock unchanged');
  }

  async function required(expected, key) {
    const origin = await ribbon.getAttribute('id');
    assert.equal(await ribbon.textContent(), 'Resposta necessária');
    const beforeClock = await clock();
    const was = c.requests.at(-1)?.id ?? 0;
    if (key === 'click') await ribbon.click();
    else await ribbon.press(key);
    await arrive(expected);
    assert.equal(c.requests.filter(r => r.id > was && r.method === 'POST'
      && ['/activate', '/continue/press', '/message/open'].includes(r.path)).length, 1, 'one required action');
    assert.equal(c.requests.some(r => r.id > was && r.path === '/message/open'), false, 'the required item is selected by the game');
    await close('Escape', 0);
    await poll(async () => await focused() === origin, 'return to the required action');
    assert.equal(await clock(), beforeClock);
    assert.equal(await button('Tarefas (4)').count(), 1, 'opening the task leaves its decision pending');
  }

  try {
    assert.equal(await page.title(), 'Mensagens');
    await c.dropdown('FM Menu');
    await c.choose('Gravar Jogo Como');
    const file = page.getByRole('textbox', {name: 'File name', exact: true});
    await file.waitFor();
    assert.match(await file.inputValue(), /^FM27 Unread Count QA(?:\.fm)?$/, 'use only the disposable fixture');
    await activate(button('Cancelar'));

    await select(unread);
    assert.ok(await count() >= 2, 'Load the unmodified checkpoint with at least two unread messages');
    while (await count() > 2) {
      const before = await count();
      const [first, second] = await rows();
      await subject(inboxRows.first()).press('Enter');
      await arrive(first);
      await close('Escape', before - 1);
      assert.equal((await rows()).length, before - 1);
      await poll(() => subject(inboxRows.first()).evaluate(el => el === document.activeElement), 'next unread subject focus');
      assert.equal((await rows())[0].id, second.id);
    }

    await select(button('Tudo'));
    await select(unread);
    const two = await rows();
    assert.equal(await count(), 2);
    assert.equal(two.length, 2);
    assert.equal(new Set(two.map(row => row.id)).size, 2);
    await audit('Native unread filter exposes both records');

    // Continue scans native unread mail from oldest to newest in this fixture.
    await next(two[1], 1, 'click');
    await select(unread);
    const remaining = await rows();
    assert.equal(remaining.length, 1);
    assert.equal(remaining[0].id, two[0].id);
    assert.equal(remaining[0].subject, two[0].subject);
    assert.match(remaining[0].status, /(^|,\s*)unread(,|$)/);
    await next(two[0], 0, 'Alt+Enter');
    await select(unread);
    assert.equal(await inboxRows.count(), 0);
    assert.equal(await page.locator('#fmroot table').count(), 0);
    await audit('Final unread filter stays empty');

    await select(button('Tudo'));
    for (const former of two) {
      const row = inboxRows.filter({has: button(former.subject)});
      const origin = await subject(row).getAttribute('id');
      assert.doesNotMatch(await row.locator('td:first-child').textContent(), /(^|,\s*)unread(,|$)/);
      await subject(row).press('Enter');
      await arrive(former);
      await close('Escape', 0);
      await poll(async () => await focused() === origin, 'return to the exact All row');
    }

    const board = (await rows()).find(row => row.subject === 'Reunião de visão e expectativas do clube');
    assert.ok(board, 'The fixture has a pending board response');
    await required(board, 'Space');
    await required(board, 'click');
    await audit('Required response can reopen the same NewsItem with zero unread');
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.requestFailures, []);
    console.log(JSON.stringify({steps, health: JSON.parse(await fetchText('/health'))}, null, 2));
  } catch (error) {
    fs.writeFileSync(path.join(out, 'functional-failure.aria.txt'), await page.locator('#fmroot').ariaSnapshot());
    throw error;
  } finally { await c.browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
