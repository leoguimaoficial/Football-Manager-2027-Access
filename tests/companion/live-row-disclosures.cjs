// Actual single-selection tables in the disposable Arsenal career. Only the
// selected detail row changes. No job application, transfer or training action.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {default: AxeBuilder} = require('@axe-core/playwright');
const originalClient = require('./original-client.cjs');

const output = path.resolve(__dirname, '../../artifacts/tests/web/row-disclosures.json');
const checkpoint = 'FM27Access QA Native Audit 31 V';
const senior = '602';
const youth = ['2000778598', '2000778599'];
const screens = [
  ['3932303360', '2002077283', 'manager'],
  ['1331635968', senior, 'person'],
  ...[senior, ...youth].flatMap(team => [
    ['83254784', team, 'person'], ['2224038656', team, 'person']
  ]),
  ['3285910016', senior, 'hierarchy'],
  ['575271936', senior, 'person'],
  ['3334350336', senior, 'happiness'],
  ['2495834856', senior, 'formation'],
  ['2414990592', senior, 'person'],
  ['3291442688', senior, 'position'],
  ['3247718912', '2002077283', 'vacancy'],
  ['3979388416', senior, 'person'],
  ['387845632', senior, 'person']
];

(async () => {
  const c = await originalClient({networkDiagnostics: true});
  const {page, settled, activate} = c;
  const report = {success: false, screens: [], actions: []};
  async function select(name) {
    const radio = page.getByRole('radio', {name, exact: true});
    const id = await radio.getAttribute('id');
    const response = await activate(radio, 'Space');
    report.actions.push({name, response, id});
    assert.equal(response, 'Selected ' + name);
    assert.equal(await radio.isChecked(), true);
    assert.equal(await page.evaluate(() => document.activeElement.id), id);
  }
  try {
    report.health = JSON.parse(await c.fetchText('/health'));
    await c.dropdown('FM Menu');
    await c.choose('Gravar Jogo Como');
    assert.equal(await page.getByRole('textbox', {name: 'File name', exact: true}).inputValue(), checkpoint);
    await activate(page.getByRole('button', {name: 'Cancelar', exact: true}));
    for (const [uid, team, kind] of screens) {
      const entry = page.locator(`#fmnav-tree [role=treeitem][data-uid="${uid}"][data-obj="${team}"]`).first();
      const search = page.getByRole('textbox', {name: 'Search all screens', exact: true});
      await search.fill(await entry.locator(':scope > span').textContent());
      await entry.focus();
      const response = page.waitForResponse(r => new URL(r.url()).pathname === '/navigator/go');
      await page.keyboard.press('Enter');
      assert.match(await (await response).text(), /^Opening /);
      await settled();
      await search.fill('');
      await settled();
      const rows = await page.locator('#fmroot table tbody tr').evaluateAll((elements, kind) => {
        const text = element => element.innerText.trim().replace(/\s+/g, ' ');
        const link = cell => cell.querySelector('button')?.innerText.trim();
        return elements.flatMap(row => {
          const radio = row.cells[0]?.querySelector('input[type=radio]:enabled');
          if (!radio) return [];
          const cells = row.cells;
          const person = kind === 'happiness' || kind === 'hierarchy' && cells.length === 5 ? 2 : 1;
          let expected = link(cells[person]);
          if (kind === 'formation') expected = text(cells[1]);
          if (kind === 'manager') expected = link(cells[2]) + ', ' + link(cells[1]);
          if (kind === 'vacancy') expected = link(cells[1]) + ', ' + text(cells[4]);
          if (kind === 'position') {
            const detail = [cells[3], cells[4]].map(cell => text(cell).replace(/(?:^| )-($| )/g, ' ').trim())
              .filter(s => s && s !== '-');
            // The same position and role are separated by a pause in
            // the name and by whitespace in the native table.
            expected = [link(cells[1]), ...detail].join(' ');
          }
          return [{name: radio.getAttribute('aria-label'), expected, group: radio.name, checked: radio.checked}];
        });
      }, kind);
      const screen = {uid, team, title: await page.title(), rows};
      report.screens.push(screen);
      assert.ok(rows.length);
      for (const row of rows) {
        assert.ok(row.expected && row.expected !== 'Select');
        assert.equal(kind === 'position' ? row.name.replaceAll(', ', ' ') : row.name, row.expected);
      }
      assert.equal(new Set(rows.map(row => row.group + '|' + row.name)).size, rows.length);
      if (kind === 'vacancy' || kind === 'manager') {
        const initial = rows.filter(row => row.checked);
        assert.equal(initial.length, 1);
        const other = rows.find(row => !row.checked);
        await select(other.name);
        await select(initial[0].name);
      }
      const audit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
      screen.violations = audit.violations.map(v => v.id);
      assert.deepEqual(screen.violations, []);
      console.log(screen.title, rows.length);
    }
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.requestFailures, []);
    assert.deepEqual(c.network.failures, []);
    report.success = true;
  } catch (error) {
    report.failure = error.stack;
    throw error;
  } finally {
    fs.mkdirSync(path.dirname(output), {recursive: true});
    fs.writeFileSync(output, JSON.stringify(report, null, 2));
    await c.browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
