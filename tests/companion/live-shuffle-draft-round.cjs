// The first live Portuguese round of a disposable offline Shuffle Draft.
// Cancels each pick and restores the favourite and the starting view.
const assert = require('node:assert/strict');
const { default: AxeBuilder } = require('@axe-core/playwright');

(async () => {
  const client = await require('./original-client.cjs')();
  const { page, activate, poll } = client;
  const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
  const checks = [];

  try {
    assert.equal(await page.title(), 'Adicionar futebolista ao draft');
    const squadCount = page.getByText(/^0\/\d+ jogadores escolhidos$/);
    assert.equal(await squadCount.count(), 1);
    const tileView = button('Visualização em mosaicos, selected');
    assert.equal(await tileView.count(), 1);
    const picks = button(/^Escolher jogador, /);
    await poll(async () => await picks.count() === 20, 'twenty realized draft choices');
    const caption = await picks.first().innerText();
    const player = caption.slice('Escolher jogador, '.length);
    const portrait = button('Abrir perfil, ' + player);
    await activate(portrait);
    await poll(async () => await page.title() === player, 'the same player report');
    await activate(button('Fechar'));
    await poll(async () => await button(caption).count() === 1, 'original tile returned');
    checks.push('Tile portrait opens the same player report');

    await activate(button('Visualização em lista'));
    const row = page.getByRole('row').filter({ has: button(caption) });
    await poll(async () => await row.count() === 1, 'the same choice in the streamed list');
    const add = row.getByRole('button', { name: 'Adicionar aos favoritos, ' + player, exact: true });
    const remove = row.getByRole('button', { name: 'Remover dos favoritos, ' + player, exact: true });
    await activate(add);
    await poll(async () => await remove.count() === 1, 'native favourite added');
    await activate(remove);
    await poll(async () => await add.count() === 1, 'native favourite removed');
    checks.push('Favourite changes only the chosen player and restores');

    for (let repeat = 0; repeat < 2; repeat++) {
      const pick = row.getByRole('button', { name: caption, exact: true });
      const origin = await pick.getAttribute('id');
      await activate(pick);
      const confirmation = page.getByRole('dialog');
      await poll(async () => await confirmation.getByRole('button', { name: 'Confirmar', exact: true }).count() === 1,
        'late confirmation commands are accessible');
      assert.ok((await confirmation.getByRole('heading').innerText()).includes(player));
      await activate(confirmation.getByRole('button', { name: 'Cancelar', exact: true }));
      await poll(async () => await page.evaluate(() => document.activeElement?.id) === origin,
        'exact pick button receives focus after cancellation');
      assert.equal(await squadCount.count(), 1);
    }
    checks.push('Both native confirmation opens recover and cancel to the exact button');

    await activate(button('Visualização em mosaicos'));
    await poll(async () => await picks.count() === 20, 'original mosaic and pool');
    assert.equal(await tileView.count(), 1);
    assert.equal(await squadCount.count(), 1);
    const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    assert.deepEqual(audit.violations, []);
    assert.deepEqual(client.errors, []);
    console.log(JSON.stringify({ checks, axe: 'passed' }));
  } finally {
    await client.browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
