// Run in the real Portuguese online Draft browser. Selects a result without joining it.
const assert = require('node:assert/strict');
const { default: AxeBuilder } = require('@axe-core/playwright');

(async () => {
  const client = await require('./original-client.cjs')();
  const { page, activate, poll } = client;
  const button = name => page.getByRole('button', { name, exact: true });
  try {
    assert.equal(await page.title(), 'Juntar-se a um Jogo Online');
    const mode = page.getByRole('combobox', { name: 'Modo do jogo', exact: true });
    assert.equal(await mode.locator('option:checked').textContent(), 'Draft Aleatório');

    await activate(button('Pesquisar'));
    const rows = page.locator('tbody tr');
    await poll(async () => await rows.count() > 0, 'real online Draft results');
    for (const row of await rows.all()) {
      const cells = row.getByRole('cell');
      const lock = await cells.nth(1).innerText();
      const server = await cells.nth(3).innerText();
      const host = await cells.nth(4).innerText();
      assert.match(lock, /^(Com|Sem) palavra-passe$/);
      assert.equal(await row.getByRole('radio', { name: server + ', ' + host, exact: true }).count(), 1);
    }

    // FM can retain a selection across searches, and Space on a checked
    // browser radio need not issue a new native action.
    const target = rows.getByRole('radio', { checked: false }).first();
    const targetId = await target.getAttribute('id');
    assert.ok(targetId, 'An enabled, unselected lobby is available');
    const choice = page.locator('#' + targetId);
    await activate(choice, 'Space');
    await poll(async () => await choice.isChecked() && await button('Entrar no jogo').isEnabled(),
      'the native selection enables Join');
    const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    assert.deepEqual(audit.violations, []);
    assert.deepEqual(client.errors, []);
    console.log(JSON.stringify({ rows: await rows.count(), selection: 'passed', axe: 'passed' }));
  } finally {
    await client.browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
