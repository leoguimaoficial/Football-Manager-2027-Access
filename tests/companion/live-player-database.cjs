// Steam, Portuguese Arsenal QA career. Exercise the actual Alt+4 report,
// delaying delivery after the native operation has completed.
const assert = require('node:assert/strict');
const { default: AxeBuilder } = require('@axe-core/playwright');

(async () => {
  const c = await require('./original-client.cjs')();
  const { page, poll, settled } = c;
  const title = 'Base de dados de Jogadores';
  const table = page.locator('#fmroot table').filter({has: page.locator('tbody input[type=checkbox]')});
  const rows = table.locator('tbody tr');
  const button = name => page.getByRole('button', {name, exact:true}).first();
  const path = r => new URL(r.url()).pathname;
  const requests = [];
  const bodies = [];
  page.on('request', r => requests.push(path(r)));
  page.on('response', r => { if (path(r) === '/body') bodies.push(r); });
  const snapshot = () => rows.evaluateAll(rs => rs.map(r => Array.from(r.cells, cell =>
    [cell.innerText, Array.from(cell.querySelectorAll('button,input,select'), e =>
      [e.tagName, e.innerText, e.getAttribute('aria-label'), e.disabled, e.checked])])));
  async function audit() {
    const result = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    assert.deepEqual(result.violations.map(v => v.id), []);
  }
  async function hold(path, action, observed) {
    const pattern = '**/' + path + '?*';
    let release, done, held = false;
    const gate = new Promise(resolve => { release = resolve; });
    const delivered = new Promise(resolve => { done = resolve; });
    const handler = async route => {
      const response = await route.fetch();
      if (!held) {
        held = true;
        await gate;
      }
      await route.fulfill({response});
      done();
    };
    await page.route(pattern, handler);
    try {
      await action();
      await poll(() => held, 'held ' + path);
      await observed();
    } finally {
      release();
      if (held) await delivered;
      await page.unroute(pattern, handler);
    }
    await settled();
  }
  async function toggle(row, checked) {
    const control = row.getByRole('checkbox');
    const label = await control.getAttribute('aria-label');
    assert.ok(label);
    assert.equal(await control.isChecked(), !checked);
    await control.focus();
    const response = page.waitForResponse(r => path(r) === '/activate');
    await page.keyboard.press('Space');
    const reply = await (await response).text();
    assert.equal(reply, 'Activated ' + label + ', checkbox, ' + (checked ? 'checked' : 'unchecked'));
    await poll(async () => await control.isChecked() === checked, 'selection confirmed');
    await settled();
    assert.ok(await control.evaluate(e => e === document.activeElement));
  }
  try {
    const session = await page.context().newCDPSession(page);
    await session.send('Emulation.setCPUThrottlingRate', {rate:4});
    let first;
    for (const delay of ['body','matchchord','outgoing']) {
      if (await page.title() !== 'Agenda') {
        await page.keyboard.press('Alt+6');
        await poll(async () => await page.title() === 'Agenda', 'Agenda');
        await settled();
      }
      requests.length = bodies.length = 0;
      const before = await page.evaluate(() => FM.core.screenEventRevision);
      const open = () => page.keyboard.press('Alt+4');
      const arrived = () => poll(() => page.evaluate(n => FM.core.screenEventRevision > n, before), 'native arrival');
      if (delay === 'outgoing') {
        await hold('body', () => page.evaluate(() => FM.core.refresh(false,true)), async () => {
          await open();
          await arrived();
        });
      } else {
        await hold(delay, open, async () => {
          await arrived();
          if (delay === 'matchchord') await poll(async () => await page.title() === title, 'body before command');
          else assert.equal(await page.title(), 'Agenda');
        });
      }
      await poll(async () => await page.title() === title && await rows.count() === 50, 'player database');
      await settled();
      assert.equal(requests.filter(p => p === '/matchchord').length, 1);
      const replies = bodies.filter(r => decodeURIComponent(r.headers()['x-fm-title'] || '').replaceAll('+',' ') === title);
      assert.ok(replies.length);
      const html = await replies[0].text();
      assert.ok(Number(replies[0].headers()['x-fm-screen-at']) > 0);
      assert.doesNotMatch(html, /fm-provisional|Eficácia: unavailable/);
      const original = await page.evaluate(raw => {
        const doc = new DOMParser().parseFromString(raw,'text/html');
        return Array.from(doc.querySelectorAll('table tbody tr'), r =>
          Array.from(r.cells, cell => cell.textContent.trim()));
      }, html);
      const current = await snapshot();
      assert.deepEqual(original, await rows.evaluateAll(rs => rs.map(r =>
        Array.from(r.cells, cell => cell.textContent.trim()))));
      if (first) assert.deepEqual(current, first);
      first = current;
      assert.ok(await page.getByRole('button', {name:'Portugal',exact:true}).count());
      await audit();
      console.log(delay, replies.length, 'database responses');
    }
    const next = button('Next page');
    const previous = button('Previous page');
    await next.focus();
    await hold('body', () => page.keyboard.press('Enter'), async () => {
      assert.deepEqual(await snapshot(), first);
    });
    const second = await snapshot();
    assert.equal(second.length, 50);
    assert.notDeepEqual(second, first);
    assert.ok(await next.evaluate(e => e === document.activeElement));
    await audit();
    for (const row of [rows.first(), rows.last()]) {
      await toggle(row, true);
      await toggle(row, false);
      assert.deepEqual(await snapshot(), second);
    }
    for (const [name, count] of [['Select all on page', 50], ['Select all', 1000]]) {
      assert.equal(await c.activate(button(name)), count + ' selected');
      await poll(() => rows.evaluateAll(rs => rs.every(r => r.querySelector('input[type=checkbox]').checked)),
        'selected rows');
      assert.equal(await c.activate(button('Clear selection')), 'selection cleared');
      await settled();
      assert.deepEqual(await snapshot(), second);
    }
    assert.match(await c.activate(previous), /^Page 1 of /);
    assert.deepEqual(await snapshot(), first);
    assert.ok(await next.evaluate(e => e === document.activeElement));
    assert.deepEqual(c.errors, []);
    assert.deepEqual(c.requestFailures, []);
    console.log('Delayed paging, native selection, inverse and exact focus passed.');
  } finally {
    await c.browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
