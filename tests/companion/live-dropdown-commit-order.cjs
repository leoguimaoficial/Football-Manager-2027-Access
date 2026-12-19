// Use the game's real wage preference and restore it through the native Confirm button.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { performance } = require('node:perf_hooks');

(async () => {
  const c = await require('./original-client.cjs')();
  const { page, poll, settled, activate, fetchText } = c;
  const baseline = process.argv.includes('--baseline');
  const report = { baseline, health: JSON.parse(await fetchText('/health')), trials: [] };
  const wage = page.getByRole('combobox', { name: 'Ordenados', exact: true });
  const confirm = page.getByRole('button', { name: 'Confirmar', exact: true });
  const value = () => wage.evaluate(s => s.selectedOptions[0]?.textContent);
  let original;

  async function formats() {
    if (await page.title() === 'MainMenu') await activate(page.getByRole('button', { name: 'Preferências', exact: true }));
    const detailed = page.getByRole('tab', { name: 'Detalhado', exact: true });
    const formatsTab = page.getByRole('tab', { name: 'Formatos', exact: true });
    if (!await formatsTab.count()) {
      if (await detailed.getAttribute('aria-selected') === 'true') {
        await page.reload();
        await settled();
      }
      if (!await formatsTab.count() && await detailed.getAttribute('aria-selected') !== 'true') await activate(detailed);
      await poll(() => formatsTab.count(), 'detailed preferences tabs');
    }
    if (await formatsTab.getAttribute('aria-selected') !== 'true') await activate(formatsTab);
    await poll(async () => await wage.count() && await value(), 'the native wage preference');
    await settled();
  }

  async function nativeValue() {
    const tree = (await fetchText('/gui')).split(/\r?\n/);
    const start = tree.findIndex(line => line.includes('WagesPreferencesBlock'));
    assert.ok(start >= 0, 'Native wages block');
    const face = tree.slice(start, start + 19).find(line => /SIText name="text".*text="(?:Semanais|Mensais|Anuais)"/.test(line));
    assert.ok(face, 'Native wages selection text');
    return face.match(/text="([^"]+)"$/)[1];
  }

  async function highlight(target, opener = 'Enter') {
    await wage.focus();
    await page.keyboard.press(opener);
    await poll(() => wage.getAttribute('data-loaded'), 'native wage options');
    const options = await wage.locator('option').allTextContents();
    const start = options.indexOf(await value()), end = options.indexOf(target);
    assert.ok(start >= 0 && end >= 0, JSON.stringify(options));
    for (let i = 0; i < Math.abs(start - end); i++) {
      await page.keyboard.press(end > start ? 'ArrowDown' : 'ArrowUp');
    }
    assert.equal(await value(), target);
  }

  async function choose(target, opener) {
    await highlight(target, opener);
    const response = page.waitForResponse(r => new URL(r.url()).pathname === '/dropdown/select');
    const start = performance.now();
    await page.keyboard.press('Enter');
    const reply = await (await response).text();
    const replyMs = Math.round(performance.now() - start);
    assert.equal(reply, `${target} selected`);
    await poll(async () => await value() === target && !await wage.getAttribute('data-loaded'), 'closed field with native value');
    assert.equal(await nativeValue(), target);
    return replyMs;
  }

  async function overlap(kind, target) {
    await settled();
    await highlight(target, 'Space');
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    const trial = { kind, target, sent: [], replies: [] };
    report.trials.push(trial);
    const watch = request => {
      const route = new URL(request.url()).pathname;
      if (['/dropdown/select', '/dropdown/close', '/activate', '/dropdown/open'].includes(route)) trial.sent.push(route);
    };
    page.on('request', watch);
    await page.route('**/dropdown/select?*', async route => {
      await gate;
      const response = await route.fetch({ maxRetries: 0 });
      const body = await response.text();
      trial.replies.push(body);
      await route.fulfill({ response, body });
    });
    try {
      await page.keyboard.press('Enter');
      await poll(() => trial.sent.includes('/dropdown/select'), 'selection sent by Enter');
      if (kind === 'repeat') {
        await page.keyboard.press('Enter');
        await page.keyboard.press('Enter');
      } else if (kind === 'escape') {
        await page.keyboard.press('Escape');
      } else if (kind === 'next-field') {
        await page.keyboard.press('Tab');
        assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Temperatura');
        await page.keyboard.press('Enter');
      } else {
        await confirm.focus();
        if (kind === 'confirm') await page.keyboard.press('Enter');
      }
      // Delay only the test transport, with the player's next input already delivered.
      await new Promise(resolve => setTimeout(resolve, 230));
      trial.beforeRelease = [...trial.sent];
      release();
      await poll(() => trial.replies.length > 0, 'real selection reply');
      if (kind === 'next-field') {
        const temperature = page.getByRole('combobox', { name: 'Temperatura', exact: true });
        await poll(() => temperature.getAttribute('data-loaded'), 'following native dropdown');
        assert.ok(await temperature.locator('option').count() > 1);
        await c.cancelDropdown();
      }
      await poll(() => page.evaluate(() => !FM.core.dd && !FM.dropdown.pending), 'closed selection');
      if (kind === 'confirm') {
        await poll(async () => await page.title() === 'MainMenu', 'applied Preferences');
      }
      await settled();
      if (kind === 'confirm') await formats();
      trial.native = await nativeValue();
      trial.displayed = await value();
      trial.focus = await page.evaluate(() => document.activeElement?.textContent?.trim().slice(0, 30));
      if (!baseline) {
        assert.deepEqual(trial.beforeRelease, ['/dropdown/select'], kind);
        assert.deepEqual(trial.replies, [`${target} selected`], kind);
        assert.equal(trial.native, target, kind);
        assert.equal(trial.displayed, target, kind);
        if (kind === 'blur') assert.equal(trial.focus, 'Confirmar');
      }
    } finally {
      release();
      await page.unrouteAll({ behavior: 'wait' });
      page.off('request', watch);
    }
  }

  try {
    await formats();
    original = await nativeValue();
    const logCursor = (await fetchText('/log')).match(/^cursor: (\d+)/)[1];
    const timings = [];
    for (let i = 0; i < 8; i++) timings.push(await choose(i % 2 ? 'Anuais' : 'Mensais', i % 2 ? 'Space' : 'Enter'));
    report.normalReplyMs = timings;
    const cases = ['repeat', 'blur', 'escape', 'confirm'];
    if (!baseline) cases.push('next-field');
    for (const kind of cases) {
      await overlap(kind, await nativeValue() === 'Anuais' ? 'Mensais' : 'Anuais');
    }
    const previous = await nativeValue();
    await highlight(previous === 'Mensais' ? 'Anuais' : 'Mensais');
    await c.cancelDropdown();
    assert.equal(await nativeValue(), previous, 'Escape while browsing alone still cancels');
    if (!baseline) {
      const log = await fetchText('/log?since=' + logCursor);
      report.nativeValueChecks = (log.match(/\[DropdownSession\] select \(value verified\)/g) || []).length;
      assert.equal(report.nativeValueChecks, timings.length + cases.length);
    }
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.requestFailures, []);
    report.success = true;
  } catch (error) {
    report.error = error.message;
    throw error;
  } finally {
    try {
      if (original) {
        await formats();
        if (await nativeValue() !== original) await choose(original);
        await activate(confirm);
        await poll(async () => await page.title() === 'MainMenu', 'saved inverse');
        await formats();
        assert.equal(await nativeValue(), original, 'original preference restored');
        report.restored = original;
        await activate(page.getByRole('button', { name: 'Close', exact: true }));
        await poll(async () => await page.title() === 'MainMenu', 'returned to MainMenu');
      }
    } catch (error) {
      report.restorationError = error.message;
      if (!report.error) throw error;
    } finally {
      report.errors = c.errors;
      report.requestFailures = c.requestFailures.map(({path, error}) => ({path, error}));
      const output = path.resolve(__dirname, '../../artifacts/dropdown-commit-order');
      fs.mkdirSync(output, { recursive: true });
      fs.writeFileSync(path.join(output, `${baseline ? 'baseline' : 'verified'}.json`), JSON.stringify(report, null, 2));
      await c.browser.close();
      console.log(JSON.stringify(report));
    }
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
