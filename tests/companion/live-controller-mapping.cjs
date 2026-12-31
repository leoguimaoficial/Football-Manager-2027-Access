// Portuguese career, native preferences. Open each menu and cancel without
// changing a binding or submitting the preferences form.
const assert = require('node:assert/strict');
const { default: AxeBuilder } = require('@axe-core/playwright');
const originalClient = require('./original-client.cjs');

async function run() {
  const client = await originalClient({ networkDiagnostics: true });
  const { page, activate, dropdown, choose, cancelDropdown, poll, settled } = client;
  const tab = name => page.getByRole('tab', { name, exact: true });
  const audit = async () => {
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    assert.deepEqual(result.violations, []);
  };
  try {
    await dropdown('FM Menu');
    await choose('Preferências');
    await activate(tab('Detalhado'));
    await activate(tab('Jogabilidade'));
    for (const [name, count] of [['Opções de continuação, Treino', 6], ['Página inicial, Treino', 7]]) {
      const field = await dropdown(name);
      assert.equal(await field.locator('option').count(), count);
      await cancelDropdown();
      assert.ok(await field.evaluate(e => document.activeElement === e));
    }
    await activate(tab('Mapeamento de botões'));
    const mappings = () => page.locator('#fmroot select').evaluateAll(es => es
      .filter(e => !['World', 'FM Menu'].includes(e.getAttribute('aria-label')))
      .map(e => ({ name: e.getAttribute('aria-label'), value: e.innerText, id: e.id })));
    await poll(async () => (await mappings()).length === 18, 'all controller fields');
    const initial = await mappings();
    assert.equal(new Set(initial.map(field => field.name)).size, 18);
    await audit();
    for (const [i, field] of initial.entries()) {
      const menu = await dropdown(field.name);
      const options = await menu.locator('option').allTextContents();
      assert.equal(options.length, i < 2 ? 2 : 16);
      assert.equal(new Set(options).size, options.length);
      assert.ok(options.every(option => !option.startsWith('(') && option.trim()));
      const selected = await menu.locator('option:checked').innerText();
      assert.equal(selected.split(', ')[0], field.value);
      assert.ok(options.some(option => option.includes('(Predefinida)')));
      await cancelDropdown();
      await poll(() => page.evaluate(id => document.activeElement.id === id, field.id), 'exact mapping focus');
      assert.deepEqual(await mappings(), initial);
    }
    await audit();
    await activate(tab('Rápido'));
    await activate(page.getByRole('button', { name: 'Close', exact: true }));
    await settled();
    assert.deepEqual(client.errors, []);
    assert.deepEqual(client.requestFailures, []);
    assert.deepEqual(client.network.failures, []);
    console.log('Both training settings and all 18 controller menus passed.');
  } finally {
    await client.browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
