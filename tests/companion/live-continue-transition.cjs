// Load a copy of the Portuguese Arsenal QA save as FM27 Continue Transition QA.
// Start at Portal on 17 August 2026 at 09:00.
// The activation is delayed in transport while Alt+2 opens the real Squad report.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const originalClient = require('./original-client.cjs');

async function run() {
  const baseline = process.argv.includes('--baseline');
  const c = await originalClient();
  const {page, poll, settled, fetchText} = c;
  const spoken = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.pathname === '/speak') spoken.push(url.searchParams.get('text'));
  });
  const screen = () => page.evaluate(() => FM.core.screenIdentity(FMTOKEN));
  const ribbon = page.locator('button[data-fm-continue]');
  const clock = async () => (await fetchText('/continue')).split('. ').at(-1);
  const screenChanged = 'The screen changed before the action could run.';
  const ribbonChanged = 'The previous Continue action is no longer available.';
  const report = {baseline, health: JSON.parse(await fetchText('/health'))};

  async function holdPresses(count, test) {
    const id = await ribbon.getAttribute('id');
    const activation = url => url.pathname === '/activate' && url.searchParams.get('id') === id;
    await page.evaluate(({id, count}) => {
      const fetchOriginal = window.fetch;
      const held = [];
      window.fetch = function (input, options) {
        const url = new URL(input, location.href);
        if (url.pathname !== '/activate' || url.searchParams.get('id') !== id || held.length === count) {
          return fetchOriginal(input, options);
        }
        return new Promise((release, cancel) => {
          held.push({url: url.href, method: options.method, release, cancel});
        }).then(() => fetchOriginal(input, options));
      };
      window.qaContinue = {held, fetchOriginal};
    }, {id, count});
    try {
      for (let i = 0; i < count; i++) {
        await ribbon.focus();
        await page.keyboard.press(i === 0 ? 'Enter' : 'Space');
        await poll(() => page.evaluate(n => qaContinue.held.length === n, i + 1), 'pending ribbon activation');
      }
      const requests = await page.evaluate(() => qaContinue.held.map(({url, method}) => ({url, method})));
      for (const {url, method} of requests) {
        assert.equal(method, 'POST');
        const {searchParams} = new URL(url);
        assert.equal(searchParams.has('screen'), true);
        if (!baseline) assert.match(searchParams.get('context'), /^continue:/);
      }
      return await test(async index => {
        const replied = page.waitForResponse(r => activation(new URL(r.url())), {timeout: 15000});
        replied.catch(() => {});
        await page.evaluate(i => { qaContinue.held[i].release(); }, index);
        const response = await replied;
        assert.equal(response.status(), 200);
        return response.text();
      });
    } finally {
      await page.evaluate(() => {
        window.fetch = qaContinue.fetchOriginal;
        for (const press of qaContinue.held) press.cancel(new DOMException('Test finished', 'AbortError'));
        delete window.qaContinue;
      });
    }
  }

  try {
    assert.equal(await page.title(), 'Portal');
    assert.match(await clock(), /17\/8\/2026.*09:00/);
    await c.dropdown('FM Menu');
    await c.choose('Gravar Jogo Como');
    const filename = await page.getByRole('textbox', {name: 'File name', exact: true}).inputValue();
    await c.activate(page.getByRole('button', {name: 'Cancelar', exact: true}));
    await poll(async () => await page.title() === 'Portal', 'return to the disposable career');
    assert.equal(filename, 'FM27 Continue Transition QA');
    const initialScreen = await screen();
    const initialClock = await clock();
    const initialLabel = await ribbon.innerText();
    assert.match(initialLabel, /^(Continuar|Próxima mensagem)$/);
    const id = await ribbon.getAttribute('id');

    if (!baseline) {
      await holdPresses(1, async send => {
        await c.dropdown('FM Menu');
        await c.choose('Deixar Jogo e Sair');
        await poll(async () => await page.title() === 'Terminar o Jogo e Sair?', 'native quit dialog');
        assert.equal(await page.locator('[data-fm-continue]').count(), 0);
        assert.equal(await send(0), ribbonChanged);
        await poll(() => spoken.includes(ribbonChanged), 'feedback for a covered ribbon');
        assert.equal(await page.title(), 'Terminar o Jogo e Sair?');
        await c.activate(page.getByRole('button', {name: 'Não', exact: true}));
        await poll(async () => await page.title() === 'Portal', 'native quit cancellation');
        assert.equal(await clock(), initialClock);
        report.modalGuard = true;
      });
    }

    await holdPresses(baseline ? 1 : 2, async send => {
      await page.keyboard.press('Alt+2');
      await poll(async () => await screen() !== initialScreen, 'native Squad report');
      await settled();
      assert.match(await screen(), /\b1381513472#binding:/);
      assert.notEqual(await screen(), initialScreen);
      assert.equal(await ribbon.getAttribute('id'), id);
      assert.equal(await ribbon.innerText(), initialLabel);
      assert.equal(await ribbon.isEnabled(), true);
      assert.equal(await clock(), initialClock);
      const reply = await send(0);
      report.transition = {reply, before: initialClock};
      if (baseline) {
        assert.equal(reply, screenChanged);
        await poll(() => spoken.includes(screenChanged), 'spoken stale-screen warning');
        assert.equal(await clock(), initialClock);
      } else {
        assert.match(reply, /^Activated Continuar\b/);
        assert.equal(await send(1), '', 'The already-dispatched action stays silent');
        report.transition.after = await poll(async () => {
          const status = await fetchText('/continue');
          return /^Mensagens\./.test(status) && status;
        }, 'native flow advances to the Messages command');
        await settled();
        assert.equal(await fetchText('/continue'), report.transition.after);
        assert.match(await screen(), /\b1381513472#binding:/);
        report.duplicateIgnored = true;
        assert.ok(!spoken.includes(screenChanged));
        assert.equal(spoken.filter(message => message === ribbonChanged).length, 1);
      }
    });

    if (!baseline) {
      assert.equal(await ribbon.innerText(), 'Mensagens');
      assert.equal(await ribbon.and(page.getByRole('button', {name: 'Mensagens', exact: true})).count(), 1);
      assert.equal(await clock(), initialClock);
      await page.keyboard.press('Alt+Backslash');
      await poll(() => spoken.includes(`Mensagens. ${initialClock}`), 'status shortcut speaks the same native caption');
      const response = page.waitForResponse(r => new URL(r.url()).pathname === '/activate');
      response.catch(() => {});
      await ribbon.click();
      assert.match(await (await response).text(), /^Activated Mensagens\b/);
      const message = page.locator('[data-fm-message-view-id]');
      await poll(async () => await message.count() || await page.title() === 'Mensagens', 'native Messages after a fresh click');
      if (await message.count()) {
        assert.equal(await message.getAttribute('data-fm-message-view-id'), '2');
        await page.keyboard.press('Escape');
        await poll(async () => await page.title() === 'Mensagens', 'native Messages report after closing the message');
      }
      await settled();
      assert.equal(await clock(), initialClock);
      assert.match(await page.locator('[data-fm-msg-unread-filter]').innerText(), /^Por Ler \((9|10)\)$/,
        'Inbox arrival can read at most one message');
      assert.ok(!spoken.includes(screenChanged));
      report.freshClickReachedInboxWithoutAdvancing = true;
    }
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.requestFailures, []);
    const evidence = path.resolve(__dirname, '../../artifacts/continue-transition');
    fs.mkdirSync(evidence, {recursive: true});
    fs.writeFileSync(path.join(evidence, baseline ? 'baseline.json' : 'fixed.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
  } finally {
    await c.browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
