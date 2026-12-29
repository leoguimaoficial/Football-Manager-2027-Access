// Start at Portal in a Portuguese career with an accessible Agenda.
const assert = require('node:assert/strict');
const { default: AxeBuilder } = require('@axe-core/playwright');

(async () => {
  const c = await require('./original-client.cjs')();
  const {page, poll, settled} = c;
  const agenda = page.getByRole('button', {name: 'Marcar Amigável', exact: true});
  const commands = [];
  const bodies = [];
  page.on('request', request => {
    const path = new URL(request.url()).pathname;
    if (path === '/body') bodies.push(performance.now());
    if (path === '/history' || path === '/activate') commands.push(path);
  });
  try {
    if (await page.title() === 'Portal') {
      await page.keyboard.press('Alt+6');
      await poll(() => agenda.count(), 'Agenda');
    }
    assert.equal(await page.title(), 'Agenda');
    await settled();
    const index = await page.evaluate(() => FM.core.historyIndex);
    const results = [];
    for (const method of ['shortcut', 'button', 'held']) {
      for (const direction of ['back', 'forward']) {
        const back = direction === 'back';
        const target = back ? 'Portal' : 'Agenda';
        const control = page.locator('button[data-fm-history="' + direction + '"]');
        if (method === 'button') await control.focus();
        commands.length = bodies.length = 0;
        const start = performance.now();
        let release, held = false, reply;
        const gate = new Promise(resolve => release = resolve);
        const pattern = '**/history?dir=' + direction;
        if (method === 'held') await page.route(pattern, async route => {
          const response = await route.fetch();
          reply = await response.text();
          held = true;
          await gate;
          await route.fulfill({response});
        });
        try {
          await page.keyboard.press(method === 'button' ? 'Enter' : back ? 'Alt+[' : 'Alt+]');
          if (method === 'held') {
            await poll(() => held, 'native history reply');
            assert.equal(reply, '');
            await poll(() => page.evaluate(() => FM.core.pending), 'queued screen event');
            assert.equal(bodies.length, 0, 'No intermediate native harvest');
            assert.equal(await page.evaluate(() => FM.core.historyMove.inFlight), true);
          }
        } finally {
          release();
          if (method === 'held') await page.unroute(pattern, {behavior: 'wait'});
        }
        await page.waitForFunction(([target, index]) => document.title === target
          && FM.core.historyIndex === index && FM.core.historyReady
          && !FM.core.historyMove && !FM.core.refreshing, [target, back ? index - 1 : index]);
        const elapsed = Math.round(performance.now() - start);
        await settled();
        assert.deepEqual(commands, [method === 'button' ? '/activate' : '/history']);
        assert.ok(bodies.length >= 1);
        assert.equal(await agenda.count(), back ? 0 : 1);
        results.push({method, direction, elapsed, bodies: bodies.length});
        console.log(results.at(-1));
      }
    }
    const audit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    assert.deepEqual(audit.violations.map(v => v.id), []);
    await page.keyboard.press('Alt+[');
    await poll(async () => await page.title() === 'Portal', 'Portal');
    await settled();
    const row = page.locator('tr[data-fm-message-id]').nth(1);
    const news = await row.getAttribute('data-fm-message-id');
    await row.locator('button[onclick^="FM.msgview.open"]').press('Enter');
    const message = page.locator('[data-fm-message-view-id="' + news + '"]');
    await poll(() => message.count(), 'native news item');
    await settled();
    const slot = await page.evaluate(() => FM.core.historyIndex);
    for (const direction of ['back', 'forward', 'back']) {
      const back = direction === 'back';
      const response = page.waitForResponse(r => new URL(r.url()).pathname === '/history');
      await page.keyboard.press(back ? 'Alt+[' : 'Alt+]');
      assert.equal(await (await response).text(), '');
      await poll(async () => await message.count() === (back ? 0 : 1), 'message ' + direction);
      await settled();
      assert.equal(await page.evaluate(() => FM.core.historyIndex), slot);
      if (back) {
        assert.equal(await page.evaluate(() => document.activeElement.closest('tr')?.dataset.fmMessageId), news);
      } else {
        assert.ok(await page.locator('[data-fm-msg-body]').first().evaluate(e => e === document.activeElement));
      }
    }
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.requestFailures, []);
  } finally {
    await c.browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
