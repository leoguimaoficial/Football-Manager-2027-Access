const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {default: AxeBuilder} = require('@axe-core/playwright');
const originalClient = require('./original-client.cjs');

function nativeFormations(tree) {
  const pitches = [];
  let pitch;
  let slot;
  const levels = [];
  for (const line of tree.split(/\r?\n/)) {
    const entry = line.match(/^\s*\[(\d+)\] (\w+)(?: name="([^"]*)")? visible=(True|False)(?: text="(.*)")?/);
    if (!entry) continue;
    const [, depth, type, name, visible, caption] = entry;
    levels.length = Number(depth);
    const inRoleBadge = levels.includes('PositionContainer');
    levels.push(name);
    if (type === 'FMTacticsPanel' && visible === 'True') {
      pitch = new Map();
      pitches.push(pitch);
    }
    if (type === 'FMPitchIndicator') slot = name;
    if (type === 'SIText' && inRoleBadge && visible === 'True' && caption && pitch && slot)
      pitch.set(slot, caption);
  }
  return pitches.filter(roles => roles.size > 0);
}

(async () => {
  const client = await originalClient();
  const {page, settled, fetchText, dropdown, choose, poll} = client;
  const report = {formations: []};
  const grids = page.getByRole('grid', {name:'Formation. Arrow keys move between players.', exact:true});

  async function capture(label) {
    await settled();
    const native = nativeFormations(await fetchText('/gui'));
    assert.equal(native.length, 2, 'The report has two native pitches');
    assert.equal(await grids.count(), native.length);
    const reading = await fetchText('/read');
    const observed = [];
    for (const [index, roles] of native.entries()) {
      const grid = grids.nth(index);
      const cells = grid.getByRole('gridcell');
      assert.equal(await cells.count(), roles.size);
      const badges = {};
      for (const [slot, role] of roles) {
        const cell = grid.locator(`[data-slot="${slot}"]`);
        const label = await cell.innerText();
        const fields = label.split(', ');
        assert.equal(fields.length, /^[-–—]$/.test(role) ? 3 : 4, label);
        if (fields.length === 4) assert.equal(fields[2], role, label);
        assert.ok(reading.includes(label), `The reading view mirrors ${label}`);
        badges[slot] = role;
      }
      observed.push(badges);
    }
    const scan = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    assert.deepEqual(scan.violations.map(v => v.id), []);
    report.formations.push({label, badges:observed, axe:scan.violations.length});
    return observed;
  }

  try {
    const inPossession = await capture('In possession');
    if (process.argv.includes('--unavailable')) {
      assert.ok(inPossession.every(team => Object.values(team).every(role => /^[-–—]$/.test(role))));
      return;
    }

    assert.ok(inPossession.every(team => Object.values(team).some(role => !/^[-–—]$/.test(role))));
    const goalkeeper = grids.first().locator('[data-slot="GK"]');
    await goalkeeper.press('ArrowUp');
    const focused = await grids.first().locator(':focus').getAttribute('data-slot');
    assert.match(focused, /^D/);
    await grids.first().locator(':focus').press('ArrowDown');
    assert.equal(await goalkeeper.evaluate(el => el === document.activeElement), true);

    const cards = page.getByRole('combobox', {name:/^Formação do .* \(CPB\)$/});
    const opener = await cards.first().getAttribute('aria-label');
    const menu = await dropdown(opener);
    const available = await menu.locator('option').allTextContents();
    const inOption = available.find(option => option.endsWith('(CPB)'));
    const outOption = available.find(option => option.endsWith('(SPB)'));
    assert.ok(inOption && outOption);
    await choose(outOption);
    const outCaption = opener.replace('(CPB)', '(SPB)');
    await page.getByRole('combobox', {name:outCaption, exact:true}).waitFor();
    // A keeper can retain the same role while the outfield formation changes.
    await poll(async () => {
      const first = nativeFormations(await fetchText('/gui'))[0];
      return first?.size === Object.keys(inPossession[0]).length
        && [...first].some(([slot, role]) => inPossession[0][slot] !== role);
    },
      'native out-of-possession role');
    const outOfPossession = await capture('Out of possession');
    assert.notDeepEqual(outOfPossession[0], inPossession[0]);
    assert.deepEqual(outOfPossession[1], inPossession[1]);

    await dropdown(outCaption);
    await choose(inOption);
    assert.deepEqual(await capture('In possession restored'), inPossession);
  } finally {
    const output = path.resolve(__dirname, '../../artifacts/post-match-role-fix');
    fs.mkdirSync(output, {recursive:true});
    const name = process.argv.includes('--unavailable') ? 'live-roles-unavailable.json' : 'live-roles.json';
    fs.writeFileSync(path.join(output, name), JSON.stringify(report, null, 2));
    console.log(report.formations.map(formation => formation.label));
    await client.browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
