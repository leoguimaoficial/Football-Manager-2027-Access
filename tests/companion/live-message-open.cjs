// Run on a disposable career with a Portuguese inbox. Opening marks news read.
const assert = require('node:assert/strict');
const { default: AxeBuilder } = require('@axe-core/playwright');

(async () => {
  const c = await require('./original-client.cjs')();
  const {page, poll, settled} = c;
  const rows = page.locator('tr[data-fm-message-id] button[onclick^="FM.msgview.open"]');
  const path = request => new URL(request.url()).pathname;
  const requests = [];
  page.on('request', request => requests.push(path(request)));
  try {
    if (await page.title() !== 'Mensagens') {
      await page.keyboard.press('Alt+1');
      await poll(async () => await page.title() === 'Mensagens', 'native inbox');
      await settled();
    }
    const all = page.getByRole('button', {name:'Tudo', exact:true}).or(
      page.getByRole('tab', {name:'Tudo', exact:true}));
    if (await all.getAttribute('aria-pressed') !== 'true' && await all.getAttribute('aria-selected') !== 'true')
      await c.activate(all);
    const ids = await rows.evaluateAll(buttons => buttons.map(b => b.closest('tr').dataset.fmMessageId));
    assert.ok(ids.length >= 3);
    const results = [];
    for (const index of [2, 1, 2, 0]) {
      const id = ids[index];
      const row = page.locator('tr[data-fm-message-id="' + id + '"]');
      const button = row.locator('button[onclick^="FM.msgview.open"]');
      const subject = (await button.innerText()).trim();
      await button.focus();
      requests.length = 0;
      const opened = page.waitForResponse(r => path(r) === '/message/open');
      const start = performance.now();
      await page.keyboard.press('Enter');
      assert.equal(await (await opened).text(), '');
      await page.waitForFunction(id =>
        document.querySelector('[data-fm-message-view-id="' + id + '"]')
        && document.activeElement.hasAttribute('data-fm-msg-body')
        && document.activeElement.textContent.trim(), id);
      const elapsed = Math.round(performance.now() - start);
      await settled();
      assert.equal(await page.title(), subject);
      assert.equal(requests.filter(p => p === '/message/open').length, 1);
      const bodies = requests.filter(p => p === '/body').length;
      const tables = await page.locator('table tbody tr').count();
      results.push({id, elapsed, bodies, tables});
      assert.ok(bodies >= 1);
      if (index === 0) {
        const audit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
        assert.deepEqual(audit.violations.map(v => v.id), []);
      }
      await page.keyboard.press('Escape');
      await poll(async () => await page.title() === 'Mensagens'
        && !await page.locator('[data-fm-message-view-id]').count(), 'inbox return');
      await settled();
      assert.equal(await page.evaluate(() => document.activeElement.closest('tr')?.dataset.fmMessageId), id);
    }
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.requestFailures, []);
    console.log(results);
  } finally {
    await c.browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
