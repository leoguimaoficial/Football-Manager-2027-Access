const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { chromium } = require('../companion/node_modules/playwright');
const { setTimeout: delay } = require('node:timers/promises');

const read = name => fs.readFileSync(require.resolve('../../FM27Access.Plugin/Server/' + name), 'utf8');
const digest = text => createHash('sha256').update(text).digest('hex');
const seed = Number(process.argv[2] ?? 2731);
const count = Number(process.argv[3] ?? 128);
const uniqueReports = process.argv[4] === 'reports';
const overlays = process.argv[4] === 'overlays';
const paced = process.argv[4] === 'paced';
const timed = process.argv[4] === 'soak' || paced;
const profile = process.argv[4] === 'profile';
const soak = timed || profile;
const seconds = timed ? Number(process.argv[5]) : 0;
const cpuRate = profile ? Number(process.argv[5]) : 1;
const heapLimit = profile ? Number(process.argv[6]) : 0;
assert.ok(Number.isSafeInteger(seed) && Number.isSafeInteger(count) && count >= 1 && count <= (timed ? 1000000 : 10000));
if (timed) assert.ok(Number.isSafeInteger(seconds) && seconds >= 1 && seconds <= 21600);
assert.ok(Number.isInteger(cpuRate) && cpuRate >= 1 && cpuRate <= 6);
assert.ok(Number.isInteger(heapLimit) && (heapLimit === 0 || heapLimit >= 96 && heapLimit <= 256));

// Only sample the runner and the browser processes in this disposable session.
async function sampleProcesses(browserTools) {
  const {processInfo} = await browserTools.send('SystemInfo.getProcessInfo');
  const browserCpuSeconds = processInfo.reduce((total, item) => total + item.cpuTime, 0);
  const resources = process.getActiveResourcesInfo();
  const sample = {browserCpuSeconds, browserProcesses:processInfo.length,
    runnerTimers:resources.filter(type => type === 'Timeout').length,
    runnerPipes:resources.filter(type => type === 'PipeWrap').length};
  if (process.platform !== 'win32') return sample;
  const ids = [process.pid, ...processInfo.map(item => item.id)];
  assert.ok(ids.every(id => Number.isSafeInteger(id) && id > 0));
  const output = execFileSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command',
    `Get-Process -Id ${ids.join(',')} -ErrorAction SilentlyContinue | Select-Object Id,Handles,WorkingSet64,PrivateMemorySize64 | ConvertTo-Json -Compress`],
    {encoding:'utf8', timeout:5000, windowsHide:true});
  const processes = [JSON.parse(output)].flat();
  const runner = processes.find(item => item.Id === process.pid);
  const children = processes.filter(item => item.Id !== process.pid);
  return {...sample, runnerHandles:runner.Handles, runnerPrivate:runner.PrivateMemorySize64,
    sampledChildren:children.length,
    browserHandles:children.reduce((total, item) => total + item.Handles, 0),
    browserPrivate:children.reduce((total, item) => total + item.PrivateMemorySize64, 0),
    browserWorkingSet:children.reduce((total, item) => total + item.WorkingSet64, 0)};
}

async function run() {
  const args = heapLimit ? ['--js-flags=--max-old-space-size=' + heapLimit] : [];
  const browser = await chromium.launch({headless:true, args});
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
      window.activations = 0;
      window.fetch = (url, options) => {
        if (url === '/activate?id=focus&screen=' + encodeURIComponent(FMTOKEN) && options.method === 'POST') {
          activations++;
          return Promise.resolve({ok:true, text:async () => 'Activated report'});
        }
        if (url === '/clientlog') {
          failures++;
          return Promise.resolve({ok:true, text:async () => ''});
        }
        if (url !== '/body?c=1' || options.method) throw Error('Unexpected request ' + url);
        reads++;
        return new Promise((resolve, reject) => waiting.push({resolve, reject}));
      };
    });
    const morph = read('idiomorph.min.js');
    const client = read('app.js');
    await page.addScriptTag({content:morph});
    await page.addScriptTag({content:client});
    const tools = await page.context().newCDPSession(page);
    const browserTools = paced ? await browser.newBrowserCDPSession() : null;
    await tools.send('Performance.enable');
    if (cpuRate > 1) await tools.send('Emulation.setCPUThrottlingRate', {rate:cpuRate});
    if (profile) {
      const heap = await tools.send('Runtime.getHeapUsage');
      console.log(JSON.stringify({seed, cpuRate, heapLimit, initialHeap:heap.usedSize, count}));
    }
    const samples = [];
    const started = performance.now();
    const cpu = process.cpuUsage();
    let completed = 0;
    let sampleStart = 0;
    let pauses = 0;
    let idleMs = 0;
    let expectedActions = 0;
    let lastReport = started;
    if (timed) console.log(JSON.stringify({seed,seconds,count,paced,started:new Date().toISOString(),
      browser:browser.version(),client:digest(client),morph:digest(morph),harness:digest(fs.readFileSync(__filename))}));
    let random = seed >>> 0;
    const next = () => { random = (Math.imul(random, 1664525) + 1013904223) >>> 0; return random; };
    const totals = Array(8).fill(0);
    let owner = 'Inbox';
    for (let index = 0; index < count; index++) {
      const mode = next() >>> 29;
      totals[mode]++;
      const first = 'Report' + (index % 7);
      const last = mode === 0 ? owner : overlays ? '42#binding:1\x1ffilterpopup:team|' + index
        : uniqueReports ? '42#binding:' + index : 'Page' + (index % 13);
      const step = {index, mode, owner, first, last, soak, paced, overlays};
      const result = await page.evaluate(async ({index,mode,owner,first,last,soak,paced,overlays}) => {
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
              'X-FM-Token':encodeURIComponent(token), 'X-FM-Title':encodeURIComponent(token.replaceAll('\x1f', ' ')),
              // Reuse a bounded history after it fills, without simulating a
              // Back command every time the test sequence wraps.
              'X-FM-History-Index':String(overlays ? 8 : soak ? Math.min(index,20) : index % 20),
              'X-FM-Screen-At':String(at), 'X-FM-Language':'pt-BR'
            }),
            text:async () => {
              const rows = soak ? '<table><thead><tr><th scope="col">Jogador</th><th scope="col">Nota</th></tr></thead><tbody>' +
                Array.from({length:50}, (_,i) => '<tr><td>Jogador ' + i + '</td><td' + (paced ? ' id="rating' + i + '"' : '') + '>' + ((index+i)%20) + '</td></tr>').join('') +
                '</tbody></table>' : '';
              return '<main><h1>' + token.replaceAll('\x1f', ' ') + '</h1><button type="button" id="focus"' + (soak ? ' onclick="act(\'focus\')"' : '') + '>Ação ' +
                index + '</button>' + rows + '</main>';
            }
          });
          await pending;
        };
        const before = reads;
        const previousTitle = document.title;
        const previousMarkup = document.getElementById('fmroot').innerHTML;
        const previousFocus = document.activeElement;
        if (mode === 5) FMES.dispatchEvent(new Event('open'));
        if (mode === 0 && soak && index) {
          previousFocus.dispatchEvent(new KeyboardEvent('keydown', {bubbles:true, key:'Enter', code:'Enter'}));
          await FM.core.act('focus');
        }
        else if (mode === 0) FM.core.refresh();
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
        const title = last.replaceAll('\x1f', ' ');
        if (FMTOKEN !== last || document.title !== title || document.querySelector('h1')?.textContent !== title ||
            FM.core.pending || FM.core.refreshing || waiting.length || !FM.core.historyReady || FM.core.refreshFails) {
          throw Error('Unsettled body ' + JSON.stringify({token:FMTOKEN, title:document.title,expected:last,waiting:waiting.length}));
        }
        const focus = document.getElementById('focus');
        if (index && document.activeElement !== focus) throw Error('Lost focus ' + JSON.stringify({
          active:document.activeElement.id, historyMove:FM.core.historyMove, nativeReturn:FM.core.nativeReturn,
          history:FM.core.historyIndex, previous:previousFocus.id, actions:activations
        }));
        if (soak && (document.querySelectorAll('tbody tr').length !== 50 ||
            document.querySelector('tbody tr td:last-child').textContent !== String(index%20))) {
          throw Error('Stale report rows');
        }
        focus.focus();
        if (paced) {
          // A late value must not undo a newer observation of the same cell.
          const patch = (at, rating) => FMES.dispatchEvent(new MessageEvent('values', {
            data: JSON.stringify({__fm_value_at:String(at), rating0:rating})
          }));
          patch(clock + 7, 'Latest');
          patch(clock + 6, 'Stale');
          if (document.getElementById('rating0').textContent !== 'Latest' || FM.core.liveValues.size !== 1)
            throw Error('Live value ownership changed');
        }
        return {elapsed:performance.now() - initial, reads:reads-before, failures, activations};
      }, step).catch(error => { throw Error(JSON.stringify({seed,...step}) + ' ' + error.message); });
      assert.ok(result.reads >= 1 && result.reads <= 2, JSON.stringify(step));
      assert.equal(result.failures, totals[1], JSON.stringify(step));
      if (soak && mode === 0 && index) expectedActions++;
      assert.equal(result.activations, expectedActions, JSON.stringify(step));
      samples.push(result.elapsed);
      owner = last;
      completed++;
      if (paced) {
        // Alternate browsing bursts with idle time, keeping the navigation
        // seed and the measured action latency independent of the delays.
        const idle = completed % 16 === 0;
        const duration = idle ? 3000 + (index % 7) * 500 : 125 + (index % 4) * 50;
        const remaining = seconds * 1000 - (performance.now() - started);
        if (remaining > 0) {
          const before = performance.now();
          await delay(Math.min(remaining, duration));
          if (idle) {
            pauses++;
            idleMs += performance.now() - before;
          }
        }
      }
      const now = performance.now();
      const finished = timed && now - started >= seconds * 1000;
      if (index % 100 === 99 || index === count - 1 || finished || paced && now - lastReport >= 30000) {
        if (timed && now - lastReport < 30000 && !finished && index !== count - 1) continue;
        lastReport = now;
        if ((uniqueReports || overlays) && (index % 1000 === 999 || index === count - 1)) {
          await tools.send('HeapProfiler.collectGarbage');
        }
        const {metrics} = await tools.send('Performance.getMetrics');
        const stats = Object.fromEntries(metrics.filter(m => ['JSHeapUsedSize','JSHeapTotalSize','Nodes','Documents',
          'JSEventListeners','TaskDuration','ScriptDuration','LayoutCount'].includes(m.name))
          .map(m => [m.name, m.value]));
        const {positions,history,queued} = await page.evaluate(() => ({
          positions:FM.core.pos.size, history:Object.keys(FM.core.historyPos).length, queued:waiting.length
        }));
        const {rss, heapUsed, heapTotal, external, arrayBuffers} = process.memoryUsage();
        const usage = process.cpuUsage(cpu);
        assert.ok(rss < 512*1024*1024 && stats.JSHeapUsedSize < 256*1024*1024 && stats.Nodes < 200000);
        assert.equal(queued, 0);
        assert.ok(positions <= 512);
        if (overlays) assert.ok(history <= 512);
        assert.deepEqual(errors, []);
        const resources = paced ? await sampleProcesses(browserTools) : {};
        if (paced) {
          const heap = await tools.send('Runtime.getHeapUsage');
          Object.assign(resources, {runnerHeapUsed:heapUsed, runnerHeapTotal:heapTotal,
            runnerExternal:external, runnerBuffers:arrayBuffers, runnerSamples:samples.length,
            rendererBacking:heap.backingStorageSize, rendererEmbedder:heap.embedderHeapUsedSize});
        }
        console.log(JSON.stringify({seed, index:index+1, ...stats, ...resources, positions, history, queued, rss,
          elapsedMs:now-started, cpuMs:(usage.user+usage.system)/1000, activations:result.activations,
          failures:result.failures, pauses, idleMs, expectedActions, reads:await page.evaluate(() => reads),
          intervalP95ms:samples.slice(sampleStart).sort((a,b) => a-b)[Math.floor((samples.length-sampleStart-1)*.95)]}));
        sampleStart = samples.length;
      }
      if (finished) break;
      if (!timed && performance.now() - started > 90000) throw Error('Run budget exceeded');
    }
    if (timed) assert.ok(performance.now() - started >= seconds*1000, 'Iteration cap reached before target duration');
    assert.deepEqual(errors, []);
    samples.sort((a,b) => a-b);
    const percentile = n => samples[Math.floor((samples.length-1)*n)];
    console.log(JSON.stringify({seed,count:completed,totals,pauses,idleMs,reads:await page.evaluate(() => reads),p50ms:percentile(.5),
      p95ms:percentile(.95),elapsedMs:performance.now()-started}));
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
