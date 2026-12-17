// Start on the Portuguese Barcelona Portal at midnight on 14 July in a
// disposable copy named FM27 Continue Messages QA (one day of native holiday
// from the 13 July Barcelona UI checkpoint). The game must be waiting at Messages.
const assert = require('node:assert/strict');
const {default: AxeBuilder} = require('@axe-core/playwright');
const openClient = require('./original-client.cjs');

async function run() {
  const c = await openClient();
  const {page, poll, settled, activate, dropdown, choose, fetchText} = c;
  const button = name => page.getByRole('button', {name, exact: true});
  const tab = name => page.getByRole('tab', {name, exact: true});
  const ribbon = page.locator('button[data-fm-continue]');
  const message = page.locator('[data-fm-message-view-id]');
  const unread = page.locator('[data-fm-msg-unread-filter]');
  const mode = 'Botão Continuar';
  const processing = 'Continuar processamento';
  const read = 'Ler mensagens';
  const selectedMode = () => page.getByRole('combobox', {name: mode, exact: true}).locator('option:checked').innerText();
  const clock = () => fetchText('/continue');
  async function preferences() {
    await dropdown('FM Menu');
    await choose('Preferências');
    for (const name of ['Detalhado', 'Jogabilidade']) {
      const category = tab(name);
      if (await category.getAttribute('aria-selected') !== 'true') await activate(category);
    }
  }
  async function selectMode(label) {
    const control = await dropdown(mode);
    assert.deepEqual(await control.locator('option').allTextContents(), [read, processing]);
    await choose(label);
    assert.equal(await selectedMode(), label);
  }
  async function unreadIds() {
    if (await unread.getAttribute('aria-pressed') !== 'true') await activate(unread);
    const count = Number((await unread.innerText()).match(/\((\d+)\)/)?.[1]);
    const ids = await page.locator('tr[data-fm-message-id]').evaluateAll(rows => rows.map(row => row.dataset.fmMessageId));
    assert.equal(ids.length, count, 'This checkpoint fits in a single native inbox window');
    assert.equal(new Set(ids).size, count);
    return ids;
  }
  try {
    assert.equal(await page.title(), 'Portal');
    assert.equal(await clock(), 'Mensagens. TER, 14/7/2026, 00:00');
    await dropdown('FM Menu');
    await choose('Gravar Jogo Como');
    const file = page.getByRole('textbox', {name: 'File name', exact: true});
    assert.match(await file.inputValue(), /^FM27 Continue Messages QA(?:\.fm)?$/);
    await activate(button('Cancelar'));

    await preferences();
    assert.equal(await selectedMode(), read);
    await selectMode(processing);
    await activate(button('Close'));
    await preferences();
    assert.equal(await selectedMode(), read, 'Closing preferences discards an unconfirmed choice');
    await selectMode(processing);
    await activate(button('Confirmar'));
    await preferences();
    assert.equal(await selectedMode(), processing, 'The confirmed native choice survives reopening preferences');
    const audit = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    assert.deepEqual(audit.violations.map(v => v.id), []);
    await activate(button('Close'));

    // This save has a Messages stop already queued by the game. It still
    // takes the user to Messages. The next command is the processing action.
    await ribbon.click();
    await poll(async () => await message.count() || await page.title() === 'Mensagens', 'the already queued native Messages stop');
    if (await message.count()) await page.keyboard.press('Escape');
    await poll(async () => await page.title() === 'Mensagens', 'the native Inbox');
    await settled();
    assert.equal(await clock(), 'Continuar. TER, 14/7/2026, 00:00');
    const before = await unreadIds();
    assert.ok(before.length >= 2, 'Multiple actual unread items must remain before processing');

    const first = c.requests.at(-1)?.id ?? 0;
    await page.keyboard.press('Alt+Enter');
    const after = await poll(async () => {
      const status = await clock();
      return /14\/7\/2026, 08:00$/.test(status) && status;
    }, 'the native clock advances with unread messages');
    await settled();
    assert.equal(await message.count(), 0);
    assert.equal(await page.title(), 'Portal');
    const remaining = await unreadIds();
    for (const id of before) assert.ok(remaining.includes(id), `NewsItem ${id} remains unread`);
    const steps = c.requests.filter(r => r.id > first && ['/continue/press', '/message/open'].includes(r.path));
    assert.deepEqual(steps.map(r => [r.method, r.path]), [['POST', '/continue/press']]);
    assert.match(after, /^Resposta necessária\./, 'The game still stops for its required response');
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.requestFailures, []);
    console.log(JSON.stringify({health: JSON.parse(await fetchText('/health')), before, remaining, after, axeViolations: 0}, null, 2));
  } finally {
    await c.browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
