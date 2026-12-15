// Start in the Portal on the eve of a fixture in a disposable Arsenal career.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {default: AxeBuilder} = require('@axe-core/playwright');

(async () => {
  const c = await require('./original-client.cjs')();
  const {page, poll, settled, activate, fetchText} = c;
  const output = path.resolve(__dirname, '../../artifacts/portal-native-layout');
  fs.mkdirSync(output, {recursive: true});
  const unread = page.locator('[data-fm-msg-unread-filter]');
  const button = name => page.getByRole('button', {name, exact: true});
  const report = button('RELATÓRIO DO PRÓXIMO ADVERSÁRIO');
  const selector = 'tr[data-fm-message-id] button[onclick^="FM.msgview.open"]';
  const observations = {audits: []};
  const focused = locator => locator.evaluate(el => el === document.activeElement);
  const ax = await page.context().newCDPSession(page);

  async function tableCount() {
    const {nodes} = await ax.send('Accessibility.getFullAXTree');
    return nodes.filter(n => !n.ignored && n.role?.value === 'table').length;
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
    await page.getByRole('button', {name: /(?:Coventry|Chelsea), Amanhã/}).waitFor();
    await settled();
    assert.equal(await page.locator('#fm-portal-cards').count(), 0);
    const tables = page.getByRole('table');
    const portalTableCount = await tableCount();
    assert.ok(portalTableCount >= 3, 'the message, agenda and standings tables are directly accessible');
    assert.deepEqual(await tables.first().getByRole('columnheader').allTextContents(), ['Status', 'Subject', 'Sender', 'Sent']);
    await button('Agenda').waitFor();
    await report.waitFor();
    const reportId = await report.getAttribute('id');
    assert.ok(await tables.first().evaluate((table, id) => Boolean(
      table.compareDocumentPosition(document.getElementById(id)) & Node.DOCUMENT_POSITION_FOLLOWING), reportId));
    await audit('Portal shows the messages and native cards together');
    await report.focus();
    await page.evaluate(() => FM.core.refresh(false, true));
    await settled();
    assert.equal(await focused(report), true);
    await activate(report);
    await poll(async () => await page.title() !== 'Portal', 'native opposition report');
    observations.reportTitle = await page.title();
    await page.keyboard.press('Alt+[');
    await poll(async () => await page.title() === 'Portal' && await focused(report), 'exact report focus on return');
    await settled();
    assert.equal(await report.getAttribute('id'), reportId);
    assert.equal(await tableCount(), portalTableCount);

    await visibleTab(unread);
    assert.equal(await report.isVisible(), true);
    assert.equal(await tableCount(), portalTableCount);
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
    assert.equal(await report.count(), 0);
    assert.equal(await tableCount(), 1);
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
