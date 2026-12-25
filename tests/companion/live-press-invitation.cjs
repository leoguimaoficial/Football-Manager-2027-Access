// Start at the Portuguese Arsenal post-match invitation in a disposable career.
const assert = require('node:assert/strict');
const {default: AxeBuilder} = require('@axe-core/playwright');
const originalClient = require('./original-client.cjs');

async function run() {
  const c = await originalClient();
  const {page, poll, settled, fetchText} = c;
  const ribbon = page.locator('button[data-fm-continue]');
  const message = page.locator('[data-fm-message-view-id]');
  const label = 'Ir à Conferência de Imprensa';
  const subject = 'Conferência de imprensa pós-jogo prestes a ter início';
  const button = name => page.getByRole('button', {name, exact: true});
  const invite = page.locator('tr[data-fm-message-id]').filter({has: button(subject)});
  try {
    const status = await fetchText('/continue');
    assert.equal(await ribbon.innerText(), label);
    for (const key of ['Enter', 'Space', 'click', 'Alt+Enter']) {
      const origin = await ribbon.getAttribute('id');
      const fromInbox = await page.title() === 'Mensagens';
      const expected = fromInbox ? await invite.getAttribute('data-fm-message-id') : null;
      const first = c.requests.at(-1)?.id ?? 0;
      await ribbon.focus();
      if (key === 'click') await ribbon.click();
      else await page.keyboard.press(key);
      await poll(async () => await message.count() === 1 && await page.evaluate(
        () => document.activeElement.hasAttribute('data-fm-msg-body')), 'invitation and body focus');
      assert.equal(await page.title(), subject);
      assert.equal(await ribbon.count(), 0);
      assert.equal(await button(label).isEnabled(), true);
      const commands = c.requests.filter(r => r.id > first && r.method === 'POST'
        && ['/activate', '/continue/press', '/message/open'].includes(r.path));
      assert.deepEqual(commands.map(r => r.path), [key === 'Alt+Enter' ? '/continue/press' : '/activate']);
      if (key === 'Enter') {
        const scan = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
        assert.deepEqual(scan.violations.map(v => v.id), []);
      }
      const id = await message.getAttribute('data-fm-message-view-id');
      if (fromInbox) assert.equal(id, expected);
      await page.keyboard.press('Escape');
      await poll(async () => await page.title() === 'Mensagens' && await message.count() === 0, 'inbox');
      await settled();
      assert.equal(await invite.getAttribute('data-fm-message-id'), id);
      if (fromInbox) assert.equal(await page.evaluate(() => document.activeElement.id), origin);
      assert.equal(await fetchText('/continue'), status);
      console.log(key, id, 'opened and closed');
    }
    await button(subject).press('Enter');
    await poll(async () => await page.title() === subject, 'direct message');
    await c.activate(button(label));
    await poll(async () => await page.title() === 'Conferência de Imprensa', 'press room');
    assert.equal(await button('Iniciar Conferência de Imprensa').isEnabled(), true);
    console.log('Direct invitation opened the press room');
  } finally {
    await c.browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
