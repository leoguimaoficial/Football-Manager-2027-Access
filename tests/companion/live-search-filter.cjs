// Start on page 2/3 of an unsaved Portuguese biography.
const assert = require('node:assert/strict');

(async () => {
  const c = await require('./original-client.cjs')();
  const { page, poll, settled } = c;
  const field = page.getByRole('combobox', { name: 'Local de Nascimento', exact: true });
  const pattern = '**/searchdropdown/filter?*';
  try {
    assert.equal(await page.title(), 'Criação de Perfil');
    const id = await field.getAttribute('id');
    const options = page.locator('#' + id + '-lb [role=option]');
    async function results(query) {
      await page.waitForFunction(([id, query]) =>
        document.getElementById(id)?.getAttribute('data-search-query') === query, [id, query]);
      return options.allTextContents();
    }
    async function search(query) {
      const start = performance.now();
      await field.fill(query);
      const labels = await results(query);
      console.log(query, Math.round(performance.now() - start), labels.length);
      return labels;
    }
    async function cancel() {
      await field.press('Escape');
      await poll(() => page.evaluate(() => !FM.core.dd && !FM.search.session), 'closed search');
      await settled();
    }
    if (await field.inputValue() === 'Port') await search('Lisboa');
    const port = await search('Port');
    assert.equal(port.length, 8);
    assert.equal(port[0], 'Port Antonio');
    assert.deepEqual(await search('Lisboa'), ['Lisboa']);
    assert.deepEqual(await search('Harare'), ['Harare']);
    const porto = await search('Porto');
    assert.equal(porto.length, 8);
    assert.equal(porto[0], 'Porto');
    assert.deepEqual(await search('Harare'), ['Harare']);
    assert.deepEqual(await search('Port'), port);
    assert.deepEqual(await search('Lisboa'), ['Lisboa']);
    assert.deepEqual(await search('Harare'), ['Harare']);
    assert.deepEqual(await search('FM27AccessNoSuchBirthplace'), []);
    assert.deepEqual(await search('Harare'), ['Harare']);
    await cancel();
    await field.press('ArrowDown');
    assert.deepEqual(await results('Harare'), ['Harare']);
    assert.ok(await field.getAttribute('aria-activedescendant'));
    let release, held = false, count = 0;
    const gate = new Promise(resolve => release = resolve);
    await page.route(pattern, async route => {
      count++;
      const response = await route.fetch();
      held = true;
      await gate;
      await route.fulfill({response});
    });
    try {
      await field.fill('Porto');
      await poll(() => held, 'delayed filter');
      await field.press('ArrowDown');
      await field.press('Enter');
      assert.equal(await options.count(), 0);
      release();
      assert.deepEqual(await results('Porto'), porto);
      assert.equal(count, 1);
      assert.equal(await field.getAttribute('aria-activedescendant'), id + '-lb-o0');
    } finally {
      release();
      await page.unroute(pattern);
    }
    await cancel();
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.requestFailures, []);
  } finally {
    await c.browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
