const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('../companion/node_modules/playwright');

const read = name => fs.readFileSync(require.resolve('../../FM27Access.Plugin/Server/' + name), 'utf8');
const seed = Number(process.argv[2] ?? 2731);
const count = Number(process.argv[3] ?? 128);
const uniqueReports = process.argv[4] === 'reports';
assert.ok(Number.isSafeInteger(seed) && Number.isSafeInteger(count) && count >= 1 && count <= 10000);

async function run() {
  const browser = await chromium.launch({headless:true});
  const started = performance.now();
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.abort());
    await page.setContent('<!doctype html><html lang="en"><title>Inbox</title><main id="fmroot"></main></html>');
    await page.evaluate(() => {
      window.FMTOKEN = 'Inbox';
      window.FM_CAPABILITIES = {matchAudio:false};
      window.EventSource = class extends EventTarget {};
      window.waiting = [];
      window.reads = 0;
      window.failures = 0;
      window.fetch = (url, options) => {
        if (url === '/clientlog') {
          failures++;
          return Promise.resolve({ok:true, text:async () => ''});
        }
        if (url !== '/body?c=1' || options.method) throw Error('Unexpected request ' + url);
        reads++;
        return new Promise((resolve, reject) => waiting.push({resolve, reject}));
      };
    });
    await page.addScriptTag({content:read('idiomorph.min.js')});
    await page.addScriptTag({content:read('app.js')});
    const tools = await page.context().newCDPSession(page);
    await tools.send('Performance.enable');
    const samples = [];
    let random = seed >>> 0;
    const next = () => { random = (Math.imul(random, 1664525) + 1013904223) >>> 0; return random; };
    const totals = Array(8).fill(0);
    let owner = 'Inbox';
    for (let index = 0; index < count; index++) {
      const mode = next() >>> 29;
      totals[mode]++;
      const first = 'Report' + (index % 7);
      const last = mode === 0 ? owner : uniqueReports ? '42#binding:' + index : 'Page' + (index % 13);
      const step = {index, mode, owner, first, last};
      const result = await page.evaluate(async ({index,mode,owner,first,last}) => {
        const initial = performance.now();
        const clock = index * 10 + 1;
        const screen = (token, at) => FMES.dispatchEvent(new MessageEvent('screen', {data:token,lastEventId:String(at)}));
        const deliver = async (token, at, failed = false) => {
          if (waiting.length !== 1) throw Error('Expected one body, got ' + waiting.length);
          const request = waiting.shift();
          const pending = FM.core.bodyRequest;
          if (failed) request.reject(Error('Disconnected'));
          else request.resolve({
            ok:true,
            headers:new Headers({
              'X-FM-Token':encodeURIComponent(token), 'X-FM-Title':encodeURIComponent(token),
              'X-FM-History-Index':String(index % 20), 'X-FM-Screen-At':String(at), 'X-FM-Language':'pt-BR'
            }),
            text:async () => '<main><h1>' + token + '</h1><button type="button" id="focus">Ação ' + index + '</button></main>'
          });
          await pending;
        };
        const before = reads;
        const previousTitle = document.title;
        const previousMarkup = document.getElementById('fmroot').innerHTML;
        const previousFocus = document.activeElement;
        if (mode === 5) FMES.dispatchEvent(new Event('open'));
        if (mode === 0) FM.core.refresh();
        screen(first, clock);
        if (mode === 3) FM.core.refresh(true);
        if (mode === 4) FMES.dispatchEvent(new MessageEvent('restructure'));
        if (mode === 6) FMES.dispatchEvent(new Event('open'));
        screen(last, clock + 2);
        if (mode === 7) screen(last, clock + 3);
        const obsolete = mode !== 2 && mode !== 3 && mode !== 4;
        const response = mode === 0 ? owner : obsolete ? first : last;
        await deliver(response, obsolete ? clock + 1 : clock + 4, mode === 1);
        if (obsolete && (document.title !== previousTitle || previousMarkup !== document.getElementById('fmroot').innerHTML
            || document.activeElement !== previousFocus)) {
          throw Error('Superseded response changed the page');
        }
        if (waiting.length) await deliver(last, clock + 5);
        if (FMTOKEN !== last || document.title !== last || document.querySelector('h1')?.textContent !== last ||
            FM.core.pending || FM.core.refreshing || waiting.length || !FM.core.historyReady || FM.core.refreshFails) {
          throw Error('Unsettled body ' + JSON.stringify({token:FMTOKEN, title:document.title,expected:last,waiting:waiting.length}));
        }
        const focus = document.getElementById('focus');
        if (index && document.activeElement !== focus) throw Error('Lost focus');
        focus.focus();
        return {elapsed:performance.now() - initial, reads:reads-before, failures};
      }, step).catch(error => { throw Error(JSON.stringify({seed,...step}) + ' ' + error.message); });
      assert.ok(result.reads >= 1 && result.reads <= 2, JSON.stringify(step));
      assert.equal(result.failures, totals[1], JSON.stringify(step));
      samples.push(result.elapsed);
      owner = last;
      if (index % 100 === 99 || index === count - 1) {
        if (uniqueReports && (index % 1000 === 999 || index === count - 1)) {
          await tools.send('HeapProfiler.collectGarbage');
        }
        const {metrics} = await tools.send('Performance.getMetrics');
        const stats = Object.fromEntries(metrics.filter(m => ['JSHeapUsedSize','Nodes','JSEventListeners','TaskDuration'].includes(m.name))
          .map(m => [m.name, m.value]));
        const positions = await page.evaluate(() => Object.keys(FM.core.pos).length);
        console.log(JSON.stringify({seed, index:index+1, ...stats, positions, rss:process.memoryUsage().rss}));
      }
      if (performance.now() - started > 90000) throw Error('Run budget exceeded');
    }
    assert.deepEqual(errors, []);
    samples.sort((a,b) => a-b);
    const percentile = n => samples[Math.floor((samples.length-1)*n)];
    console.log(JSON.stringify({seed,count,totals,reads:await page.evaluate(() => reads),p50ms:percentile(.5),
      p95ms:percentile(.95),elapsedMs:performance.now()-started}));
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
