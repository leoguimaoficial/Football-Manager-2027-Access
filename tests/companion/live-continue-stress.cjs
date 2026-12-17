// Use the disposable Arsenal save FM27 Continue Stress QA and the actual Companion.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const originalClient = require('./original-client.cjs');

const save = 'FM27 Continue Stress QA';
const baseline = process.argv.includes('--baseline');
const missingControl = /unknown (?:element|control)|unlabeled icon button|elemento n[aã]o reconhecido/i;

async function run() {
  const c = await originalClient();
  const {page, poll, settled, activate, fetchText} = c;
  const button = name => page.getByRole('button', {name, exact: typeof name === 'string'});
  const ribbon = page.locator('[data-fm-continue]');
  const status = () => fetchText('/continue');
  const spoke = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.pathname === '/speak') spoke.push(url.searchParams.get('text'));
  });
  const nextReply = route => page.waitForResponse(response => new URL(response.url()).pathname === route);
  async function chord(key, route) {
    const reply = nextReply(route);
    reply.catch(() => {});
    await page.keyboard.press(key);
    return (await reply).text();
  }
  async function holdCommands(route, gesture) {
    await page.evaluate(route => {
      const forward = window.fetch;
      const held = [];
      window.fetch = (input, options) => {
        const url = new URL(input, location.href);
        if (url.pathname !== route) return forward(input, options);
        return new Promise(resolve => held.push({url: url.href, release: send => resolve(send
          ? forward(input, options)
          : new Response(''))}));
      };
      window.qaContinue = {forward, held};
    }, route);
    try {
      await gesture();
      const urls = await page.evaluate(() => qaContinue.held.map(request => request.url));
      assert.ok(urls.length > 0, 'The real client submitted a command');
      const result = nextReply(route);
      result.catch(() => {});
      await page.evaluate(() => qaContinue.held[0].release(true));
      const reply = await (await result).text();
      return {count: urls.length, context: new URL(urls[0]).searchParams.get('context'), reply};
    } finally {
      await page.evaluate(() => {
        window.fetch = qaContinue.forward;
        for (const request of qaContinue.held) request.release(false);
        delete window.qaContinue;
      });
    }
  }
  async function load() {
    if (await button(/^CARREGAR JOGO/).count()) {
      await activate(button(/^CARREGAR JOGO/));
    } else {
      await c.dropdown('FM Menu');
      await c.choose('Carregar Jogo');
      if (await page.getByRole('dialog').getByText(/Deseja gravar o jogo antes/i).count()) {
        await activate(button('Não'));
      }
    }
    const radio = page.getByRole('radio', {name: save, exact: true})
      .or(page.getByRole('row', {name: new RegExp(save)}).getByRole('radio'));
    await radio.focus();
    await page.keyboard.press('Space');
    await poll(() => button('Carregar').isEnabled(), 'selected disposable save');
    await activate(button('Carregar'));
    await page.getByRole('heading', {name: 'Navigation', exact: true}).waitFor({timeout: 90000});
    await settled();
  }
  const report = {baseline, health: JSON.parse(await fetchText('/health'))};
  const dir = path.resolve(__dirname, '../../artifacts/continue-stress');

  try {
    if (process.argv.includes('--load')) await load();
    assert.equal(await page.title(), 'Portal');
    await c.dropdown('FM Menu');
    await c.choose('Gravar Jogo Como');
    const filename = await page.getByRole('textbox', {name: 'File name', exact: true}).inputValue();
    await activate(button('Cancelar'));
    assert.equal(filename, save);
    assert.equal(await status(), 'Continuar. SEG, 17/8/2026, 09:00');
    const speechCursor = (await fetchText('/speech')).match(/^cursor: (\d+)/)[1];

    await page.getByRole('textbox', {name: 'Search all screens', exact: true}).focus();
    report.navigationDescription = await chord('Alt+i', '/describe');
    if (baseline) await poll(() => spoke.some(text => missingControl.test(text)), 'technical description spoken');

    await c.dropdown('FM Menu');
    await c.choose('Deixar Jogo e Sair');
    await poll(async () => await page.title() === 'Terminar o Jogo e Sair?', 'native confirmation');
    assert.equal(await ribbon.count(), 0);
    report.covered = {
      before: await status(),
      shortcut: await chord('Alt+Enter', '/continue/press'),
      after: await status(),
      title: await page.title(),
    };
    if (!baseline) {
      for (let i = 0; i < 4; i++) {
        await poll(() => page.evaluate(() => !FM.continuebtn.pending), 'shortcut reply settled');
        assert.equal(await chord('Alt+Enter', '/continue/press'), report.covered.shortcut);
      }
      await poll(() => spoke.includes(report.covered.shortcut), 'one contextual availability announcement');
      assert.equal(spoke.filter(text => text === report.covered.shortcut).length, 1);
      report.covered.presses = 5;
      report.covered.announcements = 1;
    }
    await activate(button('Não'));
    await poll(async () => await page.title() === 'Portal', 'return to Portal');
    report.afterCancel = await status();

    // Hold the shortcut at the transport boundary while reproducing OS key repeat.
    // Only the first request is released to the actual game in either run.
    const shortcut = await holdCommands('/continue/press', async () => {
      await page.keyboard.down('Alt');
      for (let i = 0; i < 12; i++) await page.keyboard.down('Enter');
      await page.keyboard.up('Enter');
      await page.keyboard.up('Alt');
      if (!baseline) {
        for (let i = 0; i < 8; i++) await page.keyboard.press('Alt+Enter');
      }
    });
    report.heldShortcutRequests = shortcut.count;
    report.shortcutReply = shortcut.reply;
    await settled();
    report.afterShortcut = await status();

    if (!baseline) {
      await poll(async () => await ribbon.innerText() === 'Mensagens', 'fresh native Messages command');
      assert.equal(await status(), 'Mensagens. SEG, 17/8/2026, 09:00');
      const focused = await holdCommands('/activate', async () => {
        await ribbon.focus();
        for (let i = 0; i < 12; i++) await page.keyboard.down('Enter');
        await page.keyboard.up('Enter');
      });
      report.heldRibbonRequests = focused.count;
      assert.match(focused.reply, /^Activated Mensagens\b/);
      const message = page.locator('[data-fm-message-view-id]');
      await poll(async () => await message.count() || await page.title() === 'Mensagens', 'one real Messages arrival');
      if (await message.count()) {
        assert.equal(await message.getAttribute('data-fm-message-view-id'), '2');
        await page.keyboard.press('Escape');
        await poll(async () => await page.title() === 'Mensagens', 'return to the native Messages report');
      }
      await settled();
      assert.match(await page.locator('[data-fm-msg-unread-filter]').innerText(), /^Por Ler \((9|10)\)$/,
        'Holding the action can read at most one message');
      assert.match(await status(), /SEG, 17\/8\/2026, 09:00$/);
      report.replacedShortcut = await page.evaluate(async context => {
        const response = await fetch('/continue/press?context=' + encodeURIComponent(context), {method: 'POST'});
        return response.text();
      }, shortcut.context);
      await settled();
      assert.equal(await page.title(), 'Mensagens');
    }

    report.prism = await fetchText('/speech?since=' + speechCursor);
    report.speechRequests = spoke;
    fs.mkdirSync(dir, {recursive: true});
    fs.writeFileSync(path.join(dir, baseline ? 'baseline.json' : 'fixed.json'), JSON.stringify(report, null, 2));
    if (!baseline) {
      assert.equal(report.heldShortcutRequests, 1);
      assert.equal(report.heldRibbonRequests, 1);
      assert.equal(report.shortcutReply, '');
      assert.equal(report.replacedShortcut, '');
      assert.equal(report.covered.title, 'Terminar o Jogo e Sair?');
      assert.equal(report.covered.after, report.covered.before);
      assert.equal(report.afterCancel, 'Continuar. SEG, 17/8/2026, 09:00');
      assert.doesNotMatch(report.prism, missingControl);
      assert.ok(spoke.every(text => !missingControl.test(text)));
      assert.deepEqual(c.errors, []);
      assert.deepEqual(c.requestFailures, []);
    }
    console.log(JSON.stringify(report, null, 2));
  } finally {
    await c.browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
