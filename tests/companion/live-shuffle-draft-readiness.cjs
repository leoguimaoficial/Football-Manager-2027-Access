// Run in a disposable Portuguese Draft lobby or during a round before the last.
// The round case confirms one pick and observes the next round without a reload.
const assert = require('node:assert/strict');

const scenario = process.argv[2];
if (!['lobby', 'round'].includes(scenario)) {
  throw new Error('Usage: node live-shuffle-draft-readiness.cjs lobby|round');
}

(async () => {
  const client = await require('./original-client.cjs')();
  const { page, activate, poll } = client;
  const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
  const enabled = async control => await control.count() === 1 && await control.isEnabled();
  try {
    if (scenario === 'lobby') {
      assert.equal(await page.title(), 'Lobby');
      const opener = button('Adicionar Treinadores');
      const selector = page.getByRole('combobox', { name: 'Adicionar treinadores de IA', exact: true });
      for (let cycle = 0; cycle < 3; cycle++) {
        await activate(opener);
        await poll(() => enabled(selector), 'the native AI count is enabled in the open popup');
        await activate(button('Close'));
        await poll(async () => await selector.count() === 0, 'the AI popup closes');
      }
    } else {
      assert.equal(await page.title(), 'Adicionar futebolista ao draft');
      const round = await page.getByText(/^Ronda \d+\/\d+$/).innerText();
      const [current, total] = round.match(/\d+/g).map(Number);
      assert.ok(current < total, 'A following round is required');
      const picks = button(/^Escolher jogador, /);
      const pick = picks.first();
      await poll(() => enabled(pick), 'the native choices become available');
      const player = (await pick.innerText()).slice('Escolher jogador, '.length);
      await activate(pick);
      const dialog = page.getByRole('dialog');
      const confirm = dialog.getByRole('button', { name: 'Confirmar', exact: true });
      await poll(() => enabled(confirm), 'the native pick confirmation is available');
      assert.ok((await dialog.getByRole('heading').innerText()).includes(player));
      await activate(confirm);
      const next = page.getByText(`Ronda ${current + 1}/${total}`, { exact: true });
      await poll(async () => await next.count() === 1 && await enabled(picks.first()),
        'the native choices return after the next-round animation');
      assert.equal(await button('Escolher jogador, ' + player).count(), 0);
    }
    assert.deepEqual(client.errors, []);
    console.log(JSON.stringify({ scenario, passed: true }));
  } finally {
    await client.browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
