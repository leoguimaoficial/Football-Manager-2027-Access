// Start on page 2/3 of Biography in a new, unsaved profile.
const assert = require('node:assert/strict');
const { default: AxeBuilder } = require('@axe-core/playwright');

(async () => {
  const c = await require('./original-client.cjs')();
  const { page, poll, settled } = c;
  const routePattern = '**/searchdropdown/select?*';
  try {
    assert.equal(await page.title(), 'Criação de Perfil');
    for (const name of ['Local de Nascimento', 'Nacionalidade', 'Idiomas Falados']) {
      const field = page.getByRole('combobox', { name, exact: true });
      const id = await field.getAttribute('id');
      const query = name === 'Local de Nascimento' ? 'Lisboa' : 'Portu';
      const options = page.locator('#' + id + '-lb [role=option]');
      if (await field.inputValue() === query) {
        await field.fill(query.slice(0, 3));
        await poll(async () => await field.getAttribute('data-search-query') === query.slice(0, 3), 'new query');
      }
      await field.fill(query);
      await poll(async () => await field.getAttribute('data-search-query') === query && await options.count(), name);
      await page.keyboard.press('ArrowDown');
      const choice = await options.first().innerText();
      let release, reply, count = 0;
      const gate = new Promise(resolve => release = resolve);
      await page.route(routePattern, async route => {
        count++;
        const response = await route.fetch();
        reply = await response.text();
        await gate;
        await route.fulfill({ response });
      });
      try {
        await page.keyboard.press('Enter');
        await poll(() => reply, 'native selection');
        await page.keyboard.press('Enter');
        await page.keyboard.press('Escape');
        await page.keyboard.press('Tab');
        const next = await page.evaluate(() => document.activeElement.id);
        assert.ok(next && next !== id);
        await new Promise(resolve => setTimeout(resolve, 1200));
        release();
        await poll(() => page.evaluate(() => !FM.search.committing && !FM.core.dd), 'selection completed');
        await settled();
        assert.equal(count, 1);
        assert.equal(reply, choice + ' selected');
        assert.equal(await field.inputValue(), choice);
        assert.equal(await page.evaluate(() => document.activeElement.id), next);
        assert.ok((await c.fetchText('/gui')).includes('text="' + choice + '"'));
        console.log(name, choice, next);
      } finally {
        release();
        await page.unroute(routePattern);
      }
    }
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.requestFailures, []);
    const audit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    assert.deepEqual(audit.violations.map(v => v.id), []);
  } finally {
    await c.browser.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
