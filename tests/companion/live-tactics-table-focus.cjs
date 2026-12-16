// Run with the native in-match Tactics panel open on a paused match.
// Pass --planner to check the same name cells on the career Tactics screen.
const assert = require('node:assert/strict');
const {default: AxeBuilder} = require('@axe-core/playwright');
const openClient = require('./original-client.cjs');

async function run() {
  const client = await openClient();
  const {page, fetchText, poll, cancelDropdown} = client;
  try {
    const planner = process.argv.includes('--planner');
    const panel = (await fetchText('/gui')).split('\n')[0];
    assert.ok(panel.includes(planner ? '"TacticalPlannerTool"' : '"MatchTactics"'), panel);
    const table = page.locator('#fmroot table').filter({
      has: page.getByRole('columnheader', {name: /^(Nome|Name)$/})
    }).filter({has: page.locator('td:has(select[data-dd]):has(button)')});
    assert.equal(await table.count(), 1);
    const pairs = await table.evaluate(element => {
      const column = Array.from(element.tHead.rows[0].cells)
        .findIndex(header => /^(Nome|Name)$/.test(header.textContent.trim()));
      return Array.from(element.tBodies[0].rows).flatMap(row => {
        const cell = row.cells[column];
        const select = cell?.querySelector('select');
        const profile = cell?.querySelector('button');
        if (!select || !profile) return [];
        return [{
          picker: select.id, profile: profile.id, player: profile.textContent.trim(),
          disabled: select.disabled, first: cell.querySelector('select, button') === select
        }];
      });
    });
    const available = pairs.filter(pair => !pair.disabled);
    assert.ok(available.length >= 11, 'Expected a populated lineup and its native selectors');
    for (const pair of pairs) {
      assert.equal(pair.first, !pair.disabled, pair.player);
      assert.ok(pair.profile, pair.player);
      if (pair.disabled) assert.equal(pair.picker, '', pair.player);
    }

    const focusedId = () => page.evaluate(() => document.activeElement.id);
    for (const pair of available.slice(0, 3)) {
      const select = page.locator(`#${pair.picker}`);
      await select.focus();
      const opened = page.waitForResponse(response => new URL(response.url()).pathname === '/dropdown/open');
      await page.keyboard.press('Enter');
      assert.ok((await opened).ok(), pair.player);
      await poll(() => select.getAttribute('data-loaded'), `native choices for ${pair.player}`);
      assert.ok(await select.locator('option').count() > 1, pair.player);
      await cancelDropdown();
      assert.equal(await focusedId(), pair.picker);
      await page.keyboard.press('Tab');
      assert.equal(await focusedId(), pair.profile);
      await page.keyboard.press('Shift+Tab');
      assert.equal(await focusedId(), pair.picker);
    }

    const {violations} = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    assert.deepEqual(violations.map(violation => violation.id), []);
    assert.deepEqual(client.errors, []);
    assert.deepEqual(client.requestFailures, []);
    console.log(JSON.stringify({panel, enabled: available.length, disabled: pairs.length - available.length, popups: 3, axe: 'passed'}));
  } finally {
    await client.browser.close();
  }
}

run().catch(error => { console.error(error.stack); process.exitCode = 1; });
