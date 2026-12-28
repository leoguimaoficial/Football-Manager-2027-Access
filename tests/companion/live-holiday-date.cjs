// Portuguese career, custom return date. Only edit the draft and cancel.
const assert = require('node:assert/strict');

(async () => {
  const c = await require('./original-client.cjs')();
  const { page, poll, settled, activate } = c;
  const date = page.locator('button[onclick^="fmdate("]');
  const cancel = page.getByRole('button', {name: 'Cancelar', exact: true});
  const grid = page.locator('[data-cal]');
  try {
    if (await page.title() !== 'Ir de férias') {
      await page.keyboard.press('Alt+h');
      await poll(async () => await page.title() === 'Ir de férias', 'holiday');
      await settled();
    }
    if (!await date.count()) {
      await c.dropdown('Voltar de férias na data:');
      await c.choose('Escolha...');
      await settled();
    }
    const id = await date.getAttribute('id');
    async function open() {
      await date.press('Enter');
      await poll(() => grid.count(), 'calendar');
    }
    async function move(suffix) {
      const target = await page.locator('[data-cal-nav]').getAttribute('data-' + suffix);
      assert.ok(target);
      await page.locator('#' + id + '-' + suffix).press('Enter');
      await poll(async () => await grid.evaluate(e => e.dataset.cy + '/' + e.dataset.cm) === target, target);
    }
    async function pick() {
      const day = grid.locator('[data-day]:not([data-dis])').first();
      const expected = await day.getAttribute('onclick');
      const response = page.waitForResponse(r => new URL(r.url()).pathname === '/date/set');
      await day.press('Enter');
      const reply = await (await response).text();
      assert.match(reply, /^Set to /);
      await settled();
      const actual = await date.innerText();
      assert.ok(expected.includes(actual), actual);
      assert.equal(await page.evaluate(() => document.activeElement.id), id);
      console.log(actual, reply);
    }
    await open();
    await move('ny');
    await pick();
    await open();
    await move('py');
    await pick();
    const lastDate = await date.innerText();
    await activate(cancel);
    await settled();
    await page.keyboard.press('Alt+h');
    await poll(async () => await page.title() === 'Ir de férias', 'reopened holiday');
    await settled();
    // FM27 retains the last custom return date when the draft is reopened.
    assert.equal(await date.innerText(), lastDate);
    await c.dropdown('Voltar de férias na data:');
    const weekly = await page.locator('select[data-loaded] option').filter({hasText: /^Próxima Semana/}).innerText();
    await c.choose(weekly);
    await settled();
    assert.equal(await date.count(), 0);
    assert.ok(await page.getByRole('radio', {name: /^Voltar de férias na data:, Próxima Semana/}).isChecked());
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.requestFailures, []);
  } finally {
    if (await page.title() === 'Ir de férias') await activate(cancel);
    await c.browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
