// Start at the Portuguese Portal on the disposable Arsenal career. Compare
// the first actual Squad body to a fresh read after all native values bind.
const assert = require('node:assert/strict');
const { default: AxeBuilder } = require('@axe-core/playwright');

(async () => {
  const c = await require('./original-client.cjs')();
  const { page, poll, settled } = c;
  const squad = page.locator('#fmroot table').filter({has: page.getByRole('columnheader', {name:'Jogador', exact:true})});
  const snapshot = () => squad.evaluate(table => Array.from(table.rows, row =>
    Array.from(row.cells, cell => [cell.innerText, Array.from(cell.querySelectorAll('button,input,select'),
      el => [el.tagName, el.getAttribute('aria-label'), el.disabled, el.checked, el.getAttribute('aria-haspopup')])])));
  const bodies = [];
  page.on('response', response => {
    if (new URL(response.url()).pathname === '/body') bodies.push(response);
  });
  try {
    assert.equal(await page.title(), 'Portal');
    for (const source of ['Portal', 'Agenda']) {
      if (source === 'Agenda') {
        await page.keyboard.press('Alt+6');
        await poll(async () => await page.title() === 'Agenda', 'Agenda');
        await settled();
        const session = await page.context().newCDPSession(page);
        await session.send('Emulation.setCPUThrottlingRate', {rate: 4});
      }
      bodies.length = 0;
      const started = performance.now();
      await page.keyboard.press('Alt+2');
      await poll(async () => await squad.locator('tbody tr').count() === 27, 'complete senior squad');
      const elapsed = Math.round(performance.now() - started);
      await settled();
      const replies = await Promise.all(bodies.map(async r => [r.headers(), await r.text()]));
      const first = replies.find(([headers]) => headers['x-fm-title'] === 'Arsenal');
      assert.ok(first, 'native squad body');
      assert.ok(Number(first[0]['x-fm-screen-at']) > 0);
      assert.doesNotMatch(first[1], /<!--fm-provisional-->/);
      const ratings = await page.evaluate(html => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        return Array.from(doc.querySelectorAll('table tbody tr'), row =>
          [row.cells[3].innerText, row.cells[8].innerText, row.cells[9].innerText]);
      }, first[1]);
      const baseline = await snapshot();
      assert.equal(baseline.length, 28);
      assert.equal(baseline[0].length, 16);
      assert.deepEqual(ratings, baseline.slice(1).map(row => [row[3][0], row[8][0], row[9][0]]));
      assert.ok(ratings.some(row => row[1].includes('stars') && row[1] !== '0 stars'));
      const firstControl = squad.locator('tbody input').first();
      await firstControl.focus();
      await page.evaluate(() => FM.core.refresh(false, true));
      await settled();
      assert.deepEqual(await snapshot(), baseline);
      assert.ok(await firstControl.evaluate(el => document.activeElement === el));
      const audit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
      assert.deepEqual(audit.violations.map(v => v.id), []);
      console.log(source, {elapsed, bodies: replies.length});
    }
    // Both teams use the same PanelID. Check the native object and binding
    // change through the menu and compare every original row on return.
    const senior = await snapshot();
    const token = await page.evaluate(() => FMTOKEN);
    for (const [team, title] of [['2000778598', 'Arsenal Sub-21'], ['602', 'Arsenal']]) {
      const entry = page.locator('#fmnav-tree [role=treeitem][data-uid="1381513472"][data-obj="' + team + '"]').first();
      const search = page.getByRole('textbox', {name: 'Search all screens', exact: true});
      await search.fill(await entry.locator(':scope > span').textContent());
      await entry.focus();
      const nav = page.waitForResponse(r => new URL(r.url()).pathname === '/navigator/go');
      await page.keyboard.press('Enter');
      assert.match(await (await nav).text(), /^Opening /);
      await poll(async () => await page.title() === title, 'correct squad');
      await settled();
      await search.fill('');
      await settled();
      if (team === '602') {
        assert.deepEqual(await snapshot(), senior);
      } else {
        assert.notEqual(await page.evaluate(() => FMTOKEN), token);
        assert.notDeepEqual(await snapshot(), senior);
      }
      console.log(title, await squad.locator('tbody tr').count());
    }
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.requestFailures, []);
  } finally {
    await c.browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
