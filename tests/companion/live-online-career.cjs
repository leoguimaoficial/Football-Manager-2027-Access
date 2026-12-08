// Run from the real Portuguese main menu. This test never joins a server.
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { default: AxeBuilder } = require('@axe-core/playwright');

(async () => {
  const client = await require('./original-client.cjs')();
  const { page, activate, choose, dropdown, cancelDropdown, poll } = client;
  const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
  const heading = name => page.getByRole('heading', { name, exact: true });
  const focusId = () => page.evaluate(() => document.activeElement?.id);
  const results = page.getByRole('status');

  try {
    assert.equal(await page.title(), 'MainMenu');
    await activate(button(/^ONLINE,/));
    assert.equal(await heading('Começar/Entrar num Jogo Online').count(), 1);
    await activate(button(/^COMEÇAR UM NOVO JOGO ONLINE,/));
    for (const name of ['Novo Jogo Online', 'Online', 'Jogos', 'Jogabilidade', 'Processamento'])
      assert.equal(await heading(name).count(), 1);
    const sliders = await page.getByRole('slider').all();
    assert.equal(sliders.length, 2);
    for (const slider of sliders)
      assert.match(await slider.getAttribute('aria-valuetext'), /^x[\d.,]+$/);
    const visibility = await dropdown('Visibilidade do servidor');
    assert.deepEqual(await visibility.locator('option').allTextContents(), ['Offline', 'Privado', 'Público']);
    await cancelDropdown();
    await activate(button('Close'));
    await poll(async () => await page.title() === 'MainMenu', 'return to main menu');

    await activate(button(/^ONLINE,/));
    await activate(button(/^JUNTAR-SE A UM JOGO ONLINE,/));
    assert.equal(await heading('Juntar-se a um Jogo Online').count(), 1);
    assert.equal(await heading('Critérios de Pesquisa').count(), 1);
    assert.equal(await page.getByRole('heading').count(), 2);
    await dropdown('Modo do jogo');
    await choose('Carreira Online');

    const name = page.getByRole('textbox', { name: /^Nome do servidor/ });
    const statusId = await results.getAttribute('id');
    const query = 'FM27Access QA ' + randomUUID();
    await name.fill(query);
    const edited = page.waitForResponse(r => new URL(r.url()).pathname === '/settext');
    await name.press('Tab');
    assert.equal((await edited).status(), 200);
    const origin = await button('Pesquisar').getAttribute('id');
    await activate(button('Pesquisar'));
    await poll(async () => (await results.count()) === 1
      && (await results.textContent())?.includes('0 servidores')
      && await page.locator('tbody tr').count() === 0, 'native zero-result count and cleared rows');
    assert.equal(await results.getAttribute('role'), 'status');
    assert.equal(await results.getAttribute('id'), statusId);
    assert.equal(await focusId(), origin);
    const join = button('Entrar no jogo');
    assert.ok(await join.count() === 0 || !await join.isEnabled());
    const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    assert.deepEqual(audit.violations, []);
    await activate(button('Close'));
    await poll(async () => await page.title() === 'MainMenu', 'return from the server browser');
    assert.deepEqual(client.errors, []);
    console.log('Online career entry, settings, native empty search, keyboard focus and axe passed.');
  } finally {
    await client.browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
