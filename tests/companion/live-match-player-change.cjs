// Disposable Portuguese Arsenal-Coventry QA match, paused at kickoff.
// Requires the native White and Rice slots and the Mosquera and Merino bench.
const assert = require('node:assert/strict');
const { default: AxeBuilder } = require('@axe-core/playwright');
const { performance } = require('node:perf_hooks');

(async () => {
  const client = await require('./original-client.cjs')();
  const { page, poll, settled, activate, fetchText } = client;
  const button = name => page.getByRole('button', { name, exact: true });
  const cards = page.locator('button[onclick^="fmplayer"]');
  const card = name => cards.filter({ hasText: name });
  const pending = page.getByRole('heading', { name: /^Substituiç/ });
  const confirm = button('Confirmar Alterações');
  const picker = name => page.getByRole('combobox', { name: 'Replace player, ' + name, exact: true });
  const traffic = [];
  page.on('request', r => traffic.push(new URL(r.url()).pathname));

  async function audit() {
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    assert.deepEqual(result.violations.map(v => v.id), []);
  }

  async function commit(select, name, delay, followUp) {
    const option = select.locator('option:not(:disabled)').filter({ hasText: name });
    assert.equal(await option.count(), 1);
    await select.selectOption(await option.getAttribute('value'));
    const start = traffic.length;
    const route = '**/dropdown/select?*';
    let release;
    const hold = new Promise(resolve => { release = resolve; });
    let intercepted = 0;
    const paused = async r => { intercepted++; await hold; await r.continue(); };
    await page.route(route, paused);
    try {
      const reply = page.waitForResponse(r => new URL(r.url()).pathname === '/dropdown/select');
      await select.press('Enter');
      await poll(() => intercepted === 1, 'selection request');
      await page.keyboard.press('Enter');
      await page.keyboard.press('Escape');
      if (followUp) await followUp();
      await page.waitForTimeout(delay);
      const early = traffic.slice(start);
      assert.equal(intercepted, 1);
      assert.ok(!early.some(p => ['/activate', '/matchchord', '/dropdown/close', '/player/panel', '/body'].includes(p)));
      const dispatch = performance.now();
      release();
      const response = await reply;
      const result = await response.text();
      assert.match(result, new RegExp(name + '.* selected$'));
      console.log(name, 'delay', delay, 'dispatch to reply', Math.round(performance.now() - dispatch));
      await poll(() => page.evaluate(() => !FM.dropdown.committing && !FM.core.dd), 'closed selection');
      await settled();
      assert.equal(traffic.slice(start).filter(p => p === '/dropdown/select').length, 1);
      assert.ok(!traffic.slice(start).includes('/player/panel'));
      console.log('body requests', traffic.slice(start).filter(p => p === '/body').length);
    } finally {
      release();
      await page.unroute(route, paused);
    }
  }

  async function openReplacement(delay = 0) {
    const delayed = async r => { await page.waitForTimeout(delay); await r.continue(); };
    if (delay) await page.route('**/player/panel?*', delayed);
    const start = traffic.length;
    await card('White').press('Enter');
    if (delay) {
      await card('White').press('Enter');
      await page.evaluate(() => FM.core.refreshOrDefer(true));
    }
    const select = page.locator('select[data-player-sub][data-fm-player-change]');
    await select.waitFor();
    if (delay) await page.unroute('**/player/panel?*', delayed);
    assert.equal(traffic.slice(start).filter(p => p === '/player/panel').length, 1);
    assert.match(await select.getAttribute('aria-label'), /Substituir, 5\/5 Substituições, Benjamin White/);
    if (delay) await page.route('**/dropdown/expand?*', delayed);
    await select.press('Enter');
    if (delay) await select.press('Home');
    await poll(() => select.getAttribute('data-loaded'), 'replacement options');
    if (delay) await page.unroute('**/dropdown/expand?*', delayed);
    assert.equal(await select.locator('option').first().isDisabled(), true);
    assert.equal(await select.evaluate(el => el.selectedOptions[0].disabled), false);
    return select;
  }

  async function verifyPending(incoming, outgoing) {
    await poll(async () => await pending.count() && await card(incoming).count(), 'pending replacement');
    await settled();
    assert.equal(await card(outgoing).count(), 0);
    assert.equal(await page.locator('.fm-player-panel select').count(), 0);
    assert.equal(await button('Edit pending changes').count(), 1);
    assert.equal(await button('Cancel pending changes').count(), 1);
    assert.match(await fetchText('/panels'), /Substituiç(?:ão|ões) pendente/);
  }

  try {
    assert.equal(await page.title(), 'Your Squad');
    assert.equal(await button('Play (match paused)').count(), 1);
    assert.equal(await page.getByText('5/5 Substituições', { exact: true }).count(), 1);
    assert.equal(await pending.count(), 0);
    assert.equal(await card('White').count(), 1);
    assert.equal(await card('Rice').count(), 1);
    const browse = await openReplacement(750);
    await audit();
    await browse.press('Escape');
    await poll(() => page.evaluate(() => !FM.core.dd), 'cancelled popup');
    assert.equal(await pending.count(), 0);
    const select = await openReplacement();
    await commit(select, 'Mosquera', 1300);
    await verifyPending('Mosquera', 'White');
    await audit();
    await activate(button('Cancel pending changes'));
    await poll(async () => await card('White').count() && !await pending.count(), 'cancelled native change');
    await activate(button('Tácticas'));
    await poll(() => picker('B. White').count(), 'match player picker');
    const white = await client.dropdown('Replace player, B. White');
    await client.cancelDropdown();
    assert.equal(await white.getAttribute('data-fm-player-change'), '1');
    await commit(await client.dropdown('Replace player, B. White'), 'Mosquera', 500);
    await poll(() => confirm.isEnabled(), 'enabled confirmation');
    await settled();
    const replacement = picker('C. Mosquera');
    assert.match(await replacement.locator('xpath=ancestor::tr').innerText(), /Entrou/);
    assert.match(await picker('B. White').locator('xpath=ancestor::tr').innerText(), /Substituído/);
    await audit();
    await commit(await client.dropdown('Replace player, D. Rice'), 'Merino', 1700, () => confirm.press('Enter'));
    await verifyPending('Mosquera', 'White');
    await verifyPending('Merino', 'Rice');
    await audit();
    assert.deepEqual(client.errors, []);
    console.log('Both changes pending. Match still paused.');
    if (process.argv.includes('--resume')) {
      await page.keyboard.press('Alt+p');
      await button('Pause (match playing)').waitFor();
      await page.getByText('3/5 Substituições', { exact: true }).waitFor({ timeout: 120000 });
      await page.keyboard.press('Alt+p');
      await button('Play (match paused)').waitFor();
      await settled();
      assert.equal(await pending.count(), 0);
      assert.equal(await card('Mosquera').count(), 1);
      assert.equal(await card('Merino').count(), 1);
      assert.equal(await card('White').count(), 0);
      assert.equal(await card('Rice').count(), 0);
      await audit();
    }
  } finally {
    await client.browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
