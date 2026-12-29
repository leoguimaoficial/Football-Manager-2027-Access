// Native report navigation with transport delays. Run in a Portuguese career.
const assert = require('node:assert/strict');
const { default: AxeBuilder } = require('@axe-core/playwright');

(async () => {
  const c = await require('./original-client.cjs')();
  const {page, poll, settled} = c;
  const requests = [];
  const path = r => new URL(r.url()).pathname;
  page.on('request', r => requests.push(path(r)));
  const results = [];
  try {
    if (process.argv.includes('--slow')) {
      // Restrict the slowdown to this disposable browser target.
      const session = await page.context().newCDPSession(page);
      await session.send('Emulation.setCPUThrottlingRate', {rate: 4});
    }
    for (const [key, title, delay] of [
      ['Alt+6', 'Agenda', 'body'], ['Alt+2', 'Arsenal', 'command'],
      ['Alt+6', 'Agenda', 'outgoing'], ['Alt+2', 'Arsenal', 'outgoing'],
      ['Alt+6', 'Agenda', 'none'], ['Alt+2', 'Arsenal', 'none']
    ]) {
      if (await page.title() === title) continue;
      let release;
      const gate = new Promise(resolve => { release = resolve; });
      const pattern = delay === 'command' ? '**/matchchord?*' : '**/body?*';
      let held = false;
      let finished;
      const delivered = new Promise(resolve => { finished = resolve; });
      const hold = async route => {
        const response = await route.fetch();
        if (!held) {
          held = true;
          await gate;
        }
        await route.fulfill({response});
        finished();
      };
      if (delay !== 'none') await page.route(pattern, hold);
      requests.length = 0;
      const before = await page.evaluate(() => FM.core.screenEventRevision);
      const start = performance.now();
      try {
        if (delay === 'outgoing') {
          await page.evaluate(() => FM.core.refresh(false, true));
          await poll(() => held, 'outgoing body captured before navigation');
        }
        await page.keyboard.press(key);
        if (delay !== 'none') {
          await poll(() => held, 'response held');
          await poll(() => page.evaluate(n => FM.core.screenEventRevision > n, before), 'native screen transition');
          if (delay !== 'command') assert.notEqual(await page.title(), title);
          else await poll(async () => await page.title() === title, 'screen before command reply');
        }
      } finally {
        release();
        if (held) await delivered;
        if (delay !== 'none') await page.unroute(pattern, hold);
      }
      await page.waitForFunction(title => document.title === title && FM.core.historyReady
        && !FM.core.pending && !FM.core.refreshing && document.querySelector('table tbody tr'), title);
      const elapsed = Math.round(performance.now() - start);
      await settled();
      assert.equal(requests.filter(p => p === '/matchchord').length, 1);
      const rows = page.locator('table tbody tr input');
      assert.ok(await rows.count() > 0);
      const control = rows.first();
      await control.focus();
      const id = await control.getAttribute('id');
      const bodies = requests.filter(p => p === '/body').length;
      await page.evaluate(() => FM.core.refresh(false, true));
      await settled();
      assert.equal(await page.evaluate(() => document.activeElement.id), id);
      const audit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
      assert.deepEqual(audit.violations.map(v => v.id), []);
      results.push({title, delay, elapsed, bodies});
      console.log(results.at(-1));
    }
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.requestFailures, []);
  } finally {
    await c.browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
