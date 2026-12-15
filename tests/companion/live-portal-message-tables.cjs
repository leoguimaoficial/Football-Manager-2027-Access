// Start in the Portal on the eve of Arsenal–Chelsea in a disposable Arsenal career.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {default: AxeBuilder} = require('@axe-core/playwright');

(async () => {
  const c = await require('./original-client.cjs')();
  const {page, poll, settled, activate, fetchText} = c;
  const output = path.resolve(__dirname, '../../artifacts/portal-message-table-navigation');
  fs.mkdirSync(output, {recursive: true});
  const cards = page.locator('#fm-portal-cards');
  const summary = cards.locator('summary');
  const unread = page.locator('[data-fm-msg-unread-filter]');
  const button = name => page.getByRole('button', {name, exact: true});
  const report = button('RELATÓRIO DO PRÓXIMO ADVERSÁRIO');
  const selector = 'tr[data-fm-message-id] button[onclick^="FM.msgview.open"]';
  const observations = {audits: []};
  const focused = locator => locator.evaluate(el => el === document.activeElement);
  const isOpen = () => cards.evaluate(el => el.open);
  const ax = await page.context().newCDPSession(page);

  async function tableNames() {
    const {nodes} = await ax.send('Accessibility.getFullAXTree');
    return nodes.filter(n => !n.ignored && n.role?.value === 'table').map(n => n.name?.value ?? '');
  }

  async function audit(label) {
    const scan = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    assert.deepEqual(scan.violations.map(v => v.id), [], label);
    observations.audits.push(label);
  }

  async function visibleTab(control) {
    await activate(control);
    await poll(async () => await control.getAttribute('aria-pressed') === 'true' && await focused(control), 'filter selection and focus');
  }

  try {
    assert.equal(await page.title(), 'Portal');
    await page.getByRole('button', {name: /4\/9\/2026, Chelsea, Amanhã/}).waitFor();
    await settled();
    assert.equal(await isOpen(), false);
    assert.deepEqual(await tableNames(), ['MENSAGENS']);
    assert.equal(await report.count(), 0);
    const boardTables = await cards.locator('table').evaluateAll(tables => tables.map(t => t.textContent.trim()));
    assert.ok(boardTables.length >= 2, 'agenda and standings remain in the native Portal');
    assert.match(await cards.textContent(), /Passes (?:Decisivos|Completos)/i);
    await audit('Collapsed Portal exposes the message table alone');

    await summary.press('Enter');
    await poll(isOpen, 'Portal cards open with Enter');
    assert.equal(await focused(summary), true);
    assert.equal((await tableNames()).length, boardTables.length + 1);
    assert.deepEqual(await cards.locator('table').evaluateAll(tables => tables.map(t => t.textContent.trim())), boardTables);
    await audit('Open Portal retains the native report tables');
    const reportId = await report.getAttribute('id');
    await report.focus();
    await page.evaluate(() => FM.core.refresh(false, true));
    await settled();
    assert.equal(await isOpen(), true);
    assert.equal(await focused(report), true);
    await activate(report);
    await poll(async () => await page.title() !== 'Portal', 'native opposition report');
    observations.reportTitle = await page.title();
    await page.keyboard.press('Alt+[');
    await poll(async () => await page.title() === 'Portal' && await isOpen() && await focused(report), 'open cards and exact report focus on return');
    assert.equal(await report.getAttribute('id'), reportId);

    await summary.press('Space');
    await poll(async () => !await isOpen(), 'Portal cards close with Space');
    assert.equal(await focused(summary), true);
    assert.deepEqual(await tableNames(), ['MENSAGENS']);
    await page.evaluate(() => FM.core.refresh(true, true));
    await settled();
    assert.equal(await focused(summary), true, 'full body replacement retains the disclosure focus');
    assert.equal(await isOpen(), false);
    await visibleTab(unread);
    assert.deepEqual(await tableNames(), ['MENSAGENS']);
    const first = page.locator(selector).first();
    const id = await first.evaluate(e => e.closest('tr').dataset.fmMessageId);
    await first.press('Enter');
    await page.locator(`[data-fm-message-view-id="${id}"]`).waitFor();
    await poll(() => focused(page.locator('[data-fm-msg-body]').first()), 'actual message body focus');
    await page.keyboard.press('Escape');
    await poll(async () => await page.title() === 'Mensagens' && await page.getByRole('table').count() === 1, 'return to real Inbox');
    const next = await unread.getAttribute('aria-pressed') === 'true'
      ? page.locator(selector).first() : page.locator(`tr[data-fm-message-id="${id}"] button[onclick^="FM.msgview.open"]`);
    await poll(() => focused(next), 'native Inbox subject focus');
    assert.equal(await cards.count(), 0);
    assert.deepEqual(await tableNames(), ['']);
    await audit('Inbox message and Escape retain their existing focus path');
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.requestFailures, []);
    observations.health = JSON.parse(await fetchText('/health'));
    observations.success = true;
    console.log(JSON.stringify(observations, null, 2));
  } catch (error) {
    observations.failure = error.stack;
    fs.writeFileSync(path.join(output, 'functional-failure.aria.txt'), await page.locator('#fmroot').ariaSnapshot());
    throw error;
  } finally {
    fs.writeFileSync(path.join(output, 'functional.json'), JSON.stringify(observations, null, 2));
    await c.browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
