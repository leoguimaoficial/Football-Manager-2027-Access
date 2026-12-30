const assert = require('node:assert/strict');
const {chromium} = require('../companion/node_modules/playwright');

async function run() {
  const port = Number(process.argv[2]);
  assert.ok(Number.isInteger(port) && port > 0 && port <= 65535);
  const origin = 'http://127.0.0.1:' + port;
  const browser = await chromium.launch({headless:true});
  try {
    const page = await browser.newPage();
    const errors = [];
    const exchanges = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.url() === origin + '/events') {
        exchanges.push([response.status(), response.headers()['content-type']]);
      }
    });
    await page.route('**/*', route => {
      const target = new URL(route.request().url());
      return target.origin === origin && ['/', '/body', '/events', '/clientlog'].includes(target.pathname)
        ? route.continue() : route.abort();
    });
    await page.goto(origin, {timeout:5000});
    await page.waitForFunction(() => FMTOKEN === 'squad' && !FM.core.refreshing, null, {timeout:8000});
    await page.locator('#focus').focus();
    await page.waitForFunction(() => document.getElementById('state')?.textContent === 'Second'
      && !FM.core.refreshing && !FM.core.pending, null, {timeout:8000});
    assert.equal(await page.evaluate(() => document.activeElement.id), 'focus');
    assert.equal(await page.evaluate(() => FMES.readyState), 1);
    assert.deepEqual(exchanges, Array.from({length:3}, () => [200,'text/event-stream; charset=utf-8']));
    assert.deepEqual(errors, []);
    await page.evaluate(() => FMES.close());
    console.log('PASS: startup retry, reconnect, fresh body and focus');
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
