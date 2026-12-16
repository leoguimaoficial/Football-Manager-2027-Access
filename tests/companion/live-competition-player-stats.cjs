// Start in the populated Premier League Player Stats card of a disposable career.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {default: AxeBuilder} = require('@axe-core/playwright');
const originalClient = require('./original-client.cjs');

(async () => {
  const c = await originalClient();
  const {page, activate, fetchText, poll, settled} = c;
  const button = name => page.getByRole('button', {name, exact: true});
  const group = name => page.getByRole('radiogroup', {name, exact: true});
  const result = name => page.getByRole('table', {name, exact: true});
  const report = {categories: [], metrics: [], audits: []};

  async function focusIs(control) {
    await poll(() => control.evaluate(el => el === document.activeElement), 'exact originating control focus');
  }

  async function audit(label) {
    const scan = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    const violations = scan.violations.map(item => item.id);
    report.audits.push({label, violations});
    assert.deepEqual(violations, []);
  }

  async function setExpanded(name, open, key) {
    const control = button(name);
    const id = await control.getAttribute('id');
    if (await control.getAttribute('aria-expanded') !== String(open)) {
      await activate(control, key);
      await focusIs(control);
    }
    await poll(async () => await control.getAttribute('aria-expanded') === String(open)
      && await group(name).count() === Number(open), name + ' native disclosure');
    assert.equal(await control.getAttribute('id'), id);
    report.categories.push({name, open, options: await group(name).getByRole('radio').count()});
  }

  async function selectMetric(category, metric, expectedColumn) {
    const radio = group(category).getByRole('radio', {name: new RegExp('^' + metric + '(?:,|$)')});
    const table = result(metric);
    if (!(await radio.isChecked()) || !(await table.count())) {
      await activate(radio, 'Space');
      await focusIs(radio);
    }
    await poll(async () => await radio.isChecked() && await table.getByRole('columnheader', {
      name: expectedColumn, exact: true
    }).count() === 1, metric + ' current ranking');
    assert.equal(await page.getByRole('heading', {level: 3, name: metric, exact: true}).count(), 1);
    const records = await table.locator('tbody tr').count();
    assert.ok(records > 0);
    const native = await fetchText('/gui');
    assert.ok(native.includes('Panel name="CompetitionSitePlayerStatsCard"'));
    assert.ok(native.split('name="TitleFrame"')[1]?.split('\n')[1]?.includes('text="' + metric + '"'));
    report.metrics.push({metric, records, columns: await table.locator('th').allTextContents()});
    return table;
  }

  try {
    assert.equal(await page.title(), 'Estatísticas de jogador');
    assert.equal(await page.getByRole('checkbox').count(), 0);
    await setExpanded('Geral', false, 'Enter');
    await setExpanded('Geral', true, 'Space');
    await setExpanded('Ataque', true, 'Enter');
    await setExpanded('Defesa', true, 'Space');
    await setExpanded('Guarda-redes', true, 'Enter');
    for (const name of ['Geral', 'Ataque', 'Defesa', 'Guarda-redes'])
      assert.ok(await group(name).getByRole('radio').count() > 0);
    await audit('Four expanded categories');

    const ratings = await selectMetric('Geral', 'Classificação Média', 'Cl M');
    const firstPage = await ratings.locator('tbody tr').first().innerText();
    assert.equal(await ratings.locator('tbody tr').count(), 50);
    await button('Next page').first().press('Enter');
    await poll(async () => await ratings.locator('tbody tr').first().innerText() !== firstPage, 'second ranking page');
    await button('Previous page').first().press('Enter');
    await poll(async () => await ratings.locator('tbody tr').first().innerText() === firstPage, 'original ranking page');

    const goals = await selectMetric('Ataque', 'Golos', 'Gls');
    assert.notEqual(await goals.locator('tbody tr').first().innerText(), firstPage);
    const player = goals.locator('tbody tr').first().locator('td').nth(1).getByRole('button');
    const name = await player.innerText();
    await activate(player);
    await page.getByRole('heading', {name, exact: true}).waitFor();
    assert.equal(await page.title(), 'Relatório de jogador');
    await activate(button('Back'));
    await goals.waitFor();
    await focusIs(player);

    const filter = button('Filtrar');
    await activate(filter);
    await page.getByRole('checkbox', {name: 'Todas as Posições', exact: true}).waitFor();
    await page.keyboard.press('Escape');
    await goals.waitFor();
    await focusIs(filter);
    await audit('Goals ranking after profile and filter round trips');

    await setExpanded('Geral', true, 'Enter');
    await selectMetric('Geral', 'Classificação Média', 'Cl M');
    await setExpanded('Ataque', false, 'Space');
    await setExpanded('Defesa', false, 'Enter');
    await setExpanded('Guarda-redes', false, 'Space');
    await audit('Average Rating ranking with the other categories collapsed');
    report.success = true;
  } catch (error) {
    report.failure = error.stack;
    report.aria = await page.locator('#fmroot').ariaSnapshot().catch(() => '');
    throw error;
  } finally {
    const output = path.resolve(__dirname, '../../artifacts/league-player-stats');
    fs.mkdirSync(output, {recursive: true});
    fs.writeFileSync(path.join(output, 'live-player-stats.json'), JSON.stringify(report, null, 2));
    await c.browser.close();
  }
  console.log(JSON.stringify(report));
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
