// Run on a disposable Portuguese career with a multi-page player database.
const assert = require('node:assert/strict');
const { default: AxeBuilder } = require('@axe-core/playwright');

(async () => {
  const c = await require('./original-client.cjs')();
  const {page, settled, poll, activate} = c;
  const rows = page.locator('table tbody tr');
  const checkbox = rows.first().getByRole('checkbox');
  const buttons = name => page.getByRole('button', {name, exact:true});
  const snapshot = () => rows.evaluateAll(rs => rs.map(row => ({
    text: row.innerText,
    controls: Array.from(row.querySelectorAll('button,input,select'), e =>
      [e.tagName, e.textContent, e.getAttribute('aria-label'), e.disabled, e.checked ?? null])
  })));
  async function audit() {
    const result = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    assert.deepEqual(result.violations.map(v => v.id), []);
  }
  async function toggle() {
    const checked = await checkbox.isChecked();
    await activate(checkbox, 'Space');
    await poll(async () => await checkbox.isChecked() !== checked, 'native checkbox updated');
    await settled();
    assert.ok(await checkbox.evaluate(e => e === document.activeElement));
  }
  try {
    if (await page.title() !== 'Base de dados de Jogadores') {
      await page.keyboard.press('Alt+4');
      await poll(async () => await page.title() === 'Base de dados de Jogadores', 'player database');
      await settled();
    }
    // Native player status can bind after the first 50 rows appear. Establish
    // the baseline on two matching reads before testing the selection inverse.
    let first = await snapshot();
    await poll(async () => {
      await page.evaluate(() => FM.core.refresh(false, true));
      await settled();
      const current = await snapshot();
      const stable = current.length === 50 && JSON.stringify(first) === JSON.stringify(current);
      first = current;
      return stable;
    }, 'complete native player rows');
    assert.equal(first.length, 50);
    assert.equal(await buttons('Previous page').first().isDisabled(), true);
    await toggle();
    await toggle();
    assert.deepEqual(await snapshot(), first);
    await audit();
    const next = buttons('Next page').first();
    assert.match(await activate(next), /^Page 2 of /);
    await poll(async () => (await snapshot())[0]?.text !== first[0].text, 'second page');
    await settled();
    const second = await snapshot();
    assert.equal(second.length, 50);
    assert.ok(await next.evaluate(e => e === document.activeElement));
    await audit();
    const previous = buttons('Previous page').first();
    assert.match(await activate(previous), /^Page 1 of /);
    await poll(async () => (await snapshot())[0]?.text === first[0].text, 'original page');
    await settled();
    assert.deepEqual(await snapshot(), first);
    assert.ok(await next.evaluate(e => e === document.activeElement));
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.requestFailures, []);
    console.log('Database pages, selection, focus and two axe audits passed.');
  } finally {
    await c.browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
