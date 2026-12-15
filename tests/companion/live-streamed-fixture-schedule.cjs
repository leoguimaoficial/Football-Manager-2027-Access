// Open the Arsenal 17 August 2026 QA fixture tab before running this driver.
// All commands use the actual Companion document. No match or save is started.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {default: AxeBuilder} = require('@axe-core/playwright');
const client = require('./original-client.cjs');

(async () => {
  const c = await client({networkDiagnostics: true});
  const {page, poll, settled, activate, fetchText} = c;
  const button = name => page.getByRole('button', {name, exact: typeof name === 'string'});
  const table = page.getByRole('table', {name: 'Agenda', exact: true});
  const fixtureTab = page.getByRole('tab', {name: 'Calendário', exact: true});
  const row = opponent => table.locator('tbody tr').filter({
    has: button(opponent)
  }).first();
  const report = {success: false, checks: [], audits: []};
  const output = path.resolve(__dirname, '../../artifacts/tests/web/streamed-fixture-schedule.json');

  async function audit(stage) {
    const result = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    report.audits.push({stage, violations: result.violations.map(v => v.id)});
    assert.deepEqual(result.violations, [], stage);
  }
  async function waitForTable() {
    await table.waitFor();
    await settled();
  }
  async function selectFixture(opponent, heading) {
    const selector = row(opponent).getByRole('radio', {name: new RegExp('^' + opponent + ', ')});
    assert.doesNotMatch(await selector.getAttribute('aria-label'), /selected/);
    const id = await selector.getAttribute('id');
    if (!await selector.isChecked()) await activate(selector, 'Space');
    await poll(async () => await selector.isChecked(), 'native selection for ' + opponent);
    await page.getByRole('heading', {name: heading, exact: true}).waitFor();
    assert.equal(await table.getByRole('radio', {checked: true}).count(), 1);
    return id;
  }
  async function scores() {
    return table.locator('tbody tr').evaluateAll(rows => rows.flatMap(row => {
      const text = row.cells[6].innerText.trim();
      return text ? [text] : [];
    }));
  }

  try {
    report.health = JSON.parse(await fetchText('/health'));
    report.date = await fetchText('/continue');
    assert.match(report.date, /17\/8\/2026/);
    assert.equal(await page.title(), 'Calendário');
    if (await fixtureTab.getAttribute('aria-selected') !== 'true') await activate(fixtureTab);
    await waitForTable();
    const headers = ['Sel.', 'TV', 'Data', 'Hora', 'Oposição', 'Local', 'Resultado', 'Competição'];
    assert.deepEqual(await table.getByRole('columnheader').allTextContents(), headers);
    assert.equal(await table.locator('thead button').count(), 0, 'native sorting is disabled');
    assert.equal(await page.getByRole('combobox', {name: 'Season', exact: true}).isDisabled(), true);
    assert.equal(await table.locator('tbody tr').count(), 45);
    report.months = await table.locator('tbody[aria-label]').evaluateAll(groups => groups.map(g => g.getAttribute('aria-label')));
    assert.equal(report.months.length, 11);
    assert.equal(report.months[0], 'Julho de 2026');
    assert.equal(report.months.at(-1), 'Maio de 2027');
    const expected = ['Vitória, 0 - 1', 'Vitória, 5 - 0', 'Vitória, 3 - 0', 'Vitória, 0 - 3',
      'Vitória, 1 - 2', 'Empate, 1 - 1', 'Vitória, 0 - 0 p'];
    assert.deepEqual(await scores(), expected);
    assert.match(await row('Man City').getByRole('button', {name: 'Vitória, 0 - 0 p'}).ariaSnapshot(), /button "Vitória, 0 - 0 p"/);
    const broadcast = await table.locator('tbody tr').evaluateAll(rows => rows.map(r => r.cells[1].innerText));
    assert.ok(broadcast.includes('TV') && broadcast.includes(''));
    report.broadcastCount = broadcast.filter(text => text === 'TV').length;
    await audit('Complete fixture table and named groups');
    report.checks.push('All eight native columns, 45 fixtures, month groups, TV, disabled controls and seven played scores');

    await selectFixture('Valência', 'Sábado 8 de Agosto de 2026');
    assert.equal(await page.getByRole('table').filter({has: page.getByRole('columnheader', {name: 'Event'})})
      .getByRole('row').count(), 3);
    assert.equal(await page.getByText('Assistência, 31237', {exact: true}).count(), 1);
    assert.ok(await page.getByText('Empate, 1 - 1', {exact: true}).evaluateAll(
      elements => elements.some(element => !element.closest('table'))));
    const score = row('Man City').getByRole('button', {name: 'Vitória, 0 - 0 p', exact: true});
    const scoreId = await score.getAttribute('id');
    await activate(score);
    await poll(async () => await page.title() !== 'Calendário', 'native match report');
    assert.match(await page.locator('#fmroot').innerText(), /Man City/i);
    await audit('Match report opened from the penalty result');
    await activate(button('Back').first());
    await waitForTable();
    assert.equal(await page.evaluate(() => document.activeElement.id), scoreId);
    assert.equal(await row('Valência').getByRole('radio').isChecked(), true);
    await page.getByRole('heading', {name: 'Sábado 8 de Agosto de 2026', exact: true}).waitFor();
    assert.deepEqual(await scores(), expected);
    report.checks.push('Native selected-fixture details and scorer events, score action and exact Back focus');

    for (const name of ['Coventry', 'Premier League']) {
      const link = row('Coventry').getByRole('button', {name, exact: true});
      const id = await link.getAttribute('id');
      await activate(link);
      await poll(async () => await page.title() !== 'Calendário', 'native destination for ' + name);
      assert.ok((await page.locator('#fmroot').innerText()).includes(name));
      await activate(button('Back').first());
      await waitForTable();
      assert.equal(await page.evaluate(() => document.activeElement.id), id);
      assert.equal(await row('Valência').getByRole('radio').isChecked(), true);
    }
    report.checks.push('Opponent and competition actions and return to the exact original cells');

    const filter = button('Filtrar');
    const filterId = await filter.getAttribute('id');
    await activate(filter);
    const neutral = page.getByRole('checkbox', {name: 'Neutro', exact: true});
    await neutral.waitFor();
    assert.equal(await page.getByRole('checkbox').count(), 7);
    assert.equal(await neutral.isChecked(), true);
    await activate(neutral, 'Space');
    await poll(async () => !await neutral.isChecked(), 'native neutral fixture filter off');
    await audit('Calendar filter menu');
    await activate(button('Close'));
    await waitForTable();
    report.filterReturnFocus = await page.evaluate(() => document.activeElement.id);
    assert.equal(report.filterReturnFocus, filterId);
    assert.equal(await table.locator('tbody tr').count(), 44);
    assert.equal(await table.getByRole('button', {name: 'Vitória, 0 - 0 p', exact: true}).count(), 0);
    await activate(filter);
    await activate(neutral, 'Space');
    await poll(() => neutral.isChecked(), 'native neutral fixture filter restored');
    await activate(button('Close'));
    await waitForTable();
    assert.equal(await table.locator('tbody tr').count(), 45);
    assert.deepEqual(await scores(), expected);
    report.checks.push('Competition and venue filter controls, neutral inverse and exact return focus');

    const friendly = button('Marcar Amigável');
    const friendlyId = await friendly.getAttribute('id');
    await activate(friendly);
    assert.equal(await page.getByRole('combobox', {name: 'Adversário', exact: true}).count(), 1);
    assert.equal(await button('Confirmar').isDisabled(), true);
    await audit('Native arrange-friendly dialog');
    await activate(button('Cancelar'));
    await waitForTable();
    assert.equal(await page.evaluate(() => document.activeElement.id), friendlyId);
    await activate(page.getByRole('tab', {name: 'Geral', exact: true}));
    await poll(async () => await table.count() === 0, 'native monthly tab');
    await activate(fixtureTab);
    await waitForTable();
    assert.deepEqual(await scores(), expected);
    await selectFixture('Coventry', 'Sexta-feira 21 de Agosto de 2026');
    report.checks.push('Native friendly form cancels with exact return focus and tab inverse preserves fixture data');

    await activate(button('Equipa seguinte'));
    await poll(async () => await page.title() === 'Agenda', 'next native team schedule');
    await waitForTable();
    const defeat = table.getByRole('row').filter({has: button('PSG')})
      .getByRole('button', {name: 'Derrota, 1 - 2', exact: true});
    await defeat.waitFor();
    await audit('Adjacent club schedule and native defeat indicator');
    await activate(button('Equipa anterior'));
    await poll(async () => await table.getByRole('button', {name: 'Dinamo', exact: true}).count() === 1,
      'inverse native team schedule with Arsenal fixture records');
    await waitForTable();
    assert.deepEqual(await scores(), expected);
    assert.equal(await button('Equipa seguinte').isEnabled(), true);
    report.checks.push('Native next and previous team actions and Aston Villa defeat against PSG');

    assert.equal(await fetchText('/continue'), report.date);
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.requestFailures, []);
    assert.deepEqual(c.network.failures, []);
    report.success = true;
  } catch (error) {
    report.error = error.stack;
    report.snapshot = await page.locator('#fmroot').ariaSnapshot().catch(() => null);
    throw error;
  } finally {
    fs.mkdirSync(path.dirname(output), {recursive: true});
    fs.writeFileSync(output, JSON.stringify(report, null, 2));
    await c.browser.close();
    console.log(JSON.stringify({success: report.success, checks: report.checks.length, audits: report.audits.length}));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
