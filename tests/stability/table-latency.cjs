const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { performance } = require('node:perf_hooks');
const { chromium } = require('../companion/node_modules/playwright');

const [base = '573003e', candidate = 'HEAD', size = '50', iterations = '60', throttle = '1'] = process.argv.slice(2);
const rows = Number(size), count = Number(iterations), cpuRate = Number(throttle);
assert.ok([base,candidate].every(revision => /^(HEAD|[0-9a-f]{7,40})$/.test(revision)));
assert.ok(Number.isInteger(rows) && rows >= 10 && rows <= 500);
assert.ok(Number.isInteger(count) && count >= 10 && count <= 500);
assert.ok([1,4].includes(cpuRate));
const read = (rev, name) => execFileSync('git', ['show', rev + ':FM27Access.Plugin/Server/' + name],
  {encoding:'utf8', maxBuffer:4 * 1024 * 1024});
const stats = values => {
  const ordered = values.slice().sort((a,b) => a-b);
  const percentile = ratio => +ordered[Math.floor((ordered.length - 1) * ratio)].toFixed(3);
  return {min:percentile(0),p50:percentile(.5),p95:percentile(.95),max:percentile(1)};
};

async function measure(browser, rev, repeat) {
  const code = read(rev, 'app.js');
  const morph = read(rev, 'idiomorph.min.js');
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.route('**/*', route => route.abort());
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', {rate:cpuRate});
  await cdp.send('Performance.enable');
  await cdp.send('Accessibility.enable');
  const metrics = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name,m.value]));
  try {
    await page.setContent('<!doctype html><html lang="pt-BR"><title>Plantel</title><div id="fmroot"></div></html>');
    await page.evaluate(rows => {
      window.FMTOKEN = 'squad';
      window.FM_CAPABILITIES = {matchAudio:false};
      window.EventSource = class extends EventTarget {};
      window.reads = 0;
      window.fetch = url => {
        if (url !== '/body?c=1') throw Error('Unexpected request ' + url);
        const n = ++window.reads;
        const body = '<main><h1>Plantel</h1><table><thead><tr><th scope="col">Jogador</th>' +
          '<th scope="col">Posição</th><th scope="col">Nota</th></tr></thead><tbody>' +
          Array.from({length:rows}, (_,i) => '<tr><td><button type="button" id="player-' + i +
            '" onclick="act(\'player-' + i + '\')">João ' + i + ' ' + n + '</button></td><td>Defesa</td>' +
            '<td id="rating-' + i + '">' + (n+i)%10 + '</td></tr>').join('') + '</tbody></table></main>';
        return Promise.resolve({ok:true,headers:new Headers({'X-FM-Token':'squad','X-FM-Title':'Plantel',
          'X-FM-History-Index':'8','X-FM-Screen-At':String(n*10),'X-FM-Language':'pt-BR'}),text:async () => body});
      };
    }, rows);
    const started = performance.now();
    await page.addScriptTag({content:morph});
    await page.addScriptTag({content:code});
    await page.evaluate(async () => {
      FM.core.refresh();
      await FM.core.bodyRequest;
      document.querySelector('#player-0').focus();
    });
    const {root} = await cdp.send('DOM.getDocument', {depth:0});
    const ax = async expected => {
      const {nodeId} = await cdp.send('DOM.querySelector', {nodeId:root.nodeId,selector:'#player-0'});
      const {nodes} = await cdp.send('Accessibility.getPartialAXTree', {nodeId,fetchRelatives:false});
      assert.equal(nodes[0].role.value, 'button');
      assert.equal(nodes[0].name.value, 'João 0 ' + expected);
      assert.equal(nodes[0].properties.find(p => p.name === 'focused').value.value, true);
    };
    await ax(1);
    const firstMs = performance.now() - started;
    const dom = [], accessible = [], hard = [];
    await cdp.send('HeapProfiler.collectGarbage');
    const before = await metrics();
    for (let i=0; i<count+8; i++) {
      const full = i % 5 === 0;
      const start = performance.now();
      const elapsed = await page.evaluate(async ({full,expected,rows}) => {
        const start = performance.now();
        FM.core.refresh(full);
        await FM.core.bodyRequest;
        const duration = performance.now() - start;
        if (document.activeElement.id !== 'player-0' || document.querySelectorAll('tbody tr').length !== rows
            || window.reads !== expected || FM.core.pending || FM.core.refreshing) throw Error('Unsettled presentation');
        return duration;
      }, {full,expected:i+2,rows});
      await ax(i+2);
      if (i>=8) {
        if (full) hard.push(elapsed);
        else dom.push(elapsed);
        accessible.push(performance.now()-start);
      }
    }
    await cdp.send('HeapProfiler.collectGarbage');
    const after = await metrics();
    assert.deepEqual(errors, []);
    return {rev,repeat,rows,count,cpuRate,firstMs:+firstMs.toFixed(3),dom:stats(dom),hard:stats(hard),
      accessible:stats(accessible),taskMs:+((after.TaskDuration-before.TaskDuration)*1000).toFixed(3),
      heapBefore:before.JSHeapUsedSize,heapAfter:after.JSHeapUsedSize,nodes:after.Nodes,listeners:after.JSEventListeners};
  } finally {
    await page.close();
  }
}

async function run() {
  const browser = await chromium.launch({headless:true});
  try {
    console.log(JSON.stringify({browser:browser.version(),base,candidate}));
    for (const [repeat, rev] of [base,candidate,candidate,base].entries()) {
      console.log(JSON.stringify(await measure(browser,rev,repeat)));
    }
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode=1; });
