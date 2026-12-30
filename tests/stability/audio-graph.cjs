const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('../companion/node_modules/playwright');
const read = name => fs.readFileSync(require.resolve('../../FM27Access.Plugin/Server/' + name), 'utf8');
const count = Number(process.argv[2] ?? 1000);
const seed = Number(process.argv[3] ?? 3242);
assert.ok(Number.isInteger(count) && count > 0 && count <= 10000 && Number.isSafeInteger(seed));

async function run() {
  const browser = await chromium.launch({headless:true});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.abort());
    await page.setContent('<main id="fmroot"><h1>Match</h1></main>');
    await page.evaluate(() => {
      window.FMTOKEN = 'match';
      window.FM_CAPABILITIES = {matchAudio:false};
      window.EventSource = class extends EventTarget {};
      window.fetch = url => { throw Error('Unexpected request ' + url); };
    });
    await page.addScriptTag({content:read('idiomorph.min.js')});
    await page.addScriptTag({content:read('app.js')});
    const cdp = await page.context().newCDPSession(page);
    const graph = new Map();
    let created = 0, removed = 0;
    cdp.on('WebAudio.audioNodeCreated', ({node}) => {
      created++;
      graph.set(node.nodeId, node.nodeType);
    });
    cdp.on('WebAudio.audioNodeWillBeDestroyed', ({nodeId}) => {
      removed++;
      graph.delete(nodeId);
    });
    await cdp.send('WebAudio.enable');
    await cdp.send('Performance.enable');
    const sample = async index => {
      await cdp.send('HeapProfiler.collectGarbage');
      const {metrics} = await cdp.send('Performance.getMetrics');
      const heap = metrics.find(m => m.name === 'JSHeapUsedSize').value;
      const nodes = {};
      for (const type of graph.values()) nodes[type] = (nodes[type] || 0) + 1;
      console.log(JSON.stringify({index,heap,created,removed,nodes}));
      assert.ok(graph.size <= 64, 'Excess retained nodes at sample ' + index);
    };
    // A silent, offline graph never touches a playback device. Each cycle
    // advances a fixed number of audio frames, without wall-clock sleeps.
    await page.exposeFunction('sampleGraph', sample);
    const result = await page.evaluate(async ({count,seed}) => {
      const rate = 8000, frames = 512;
      const ctx = new OfflineAudioContext(2, count * frames, rate);
      const warnings = [];
      FM.core.clog = message => warnings.push(message);
      FM.audio.connectGraph(ctx);
      FM.audio.ctx = ctx;
      const clip = ctx.createBuffer(1, 128, rate);
      for (const name of ['contested','air','shotattempt','medium','opptick','fastforwarding',
        'replaystart','dronenear','dronefar','pressurelow','pressuremed','pressurehigh']) {
        FM.audio.buffers[name] = clip;
      }
      FM.soundsettings.wingdrones = true;
      FM.soundsettings.pressureon = true;
      FM.soundsettings.apply();
      let state = seed >>> 0, events = 0;
      const send = (type, data) => {
        events++;
        FMES.dispatchEvent(new MessageEvent(type, {data:String(data)}));
      };
      const times = [];
      const initial = ctx.suspend(0);
      const rendering = ctx.startRendering();
      await initial;
      for (let i = 0; i < count; i++) {
        if (Math.round(ctx.currentTime * rate) !== i * frames) throw Error('Unexpected frame ' + i);
        const stop = i + 1 < count ? ctx.suspend((i + 1) * frames / rate) : null;
        state = (Math.imul(state,1664525) + 1013904223) >>> 0;
        const start = performance.now();
        send('pan', state / 2147483648 - 1);
        send('drone', state / 2147483648 - 1);
        send('pressure', state / 4294967296);
        send('cue', 'middle');
        send('cue', 'attacking');
        send('sfx', 'shotattempt');
        send('replay', 'replaystart');
        send('contested', 'on');
        send('contested', 'on');
        send('air', 'on');
        send('ff', 'on');
        if (!FM.cue.timer || !FM.air.src || !FM.contested.src || !FM.ff.src) throw Error('Missing source ' + i);
        FM.soundcues.play('air', 33);
        send('cue', 'off');
        send('contested', 'off');
        send('air', 'off');
        FM.ff.disconnect();
        if (FM.cue.timer || FM.air.src || FM.contested.src || FM.ff.src) throw Error('Live sources ' + i);
        times.push(performance.now() - start);
        if (ctx.state === 'suspended') await ctx.resume();
        if (stop) await stop;
        if ((i+1) % 250 === 0 && stop) await window.sampleGraph(i+1);
      }
      const output = await rendering;
      if (warnings.length) throw Error(warnings[0]);
      if (output.length !== count * frames) throw Error('Missing frames');
      times.sort((a,b) => a-b);
      return {seed,count,events,frames:output.length,p50ms:times[Math.floor(count/2)],p95ms:times[Math.floor(count*0.95)]};
    }, {count,seed});
    await sample(count);
    assert.deepEqual(errors, []);
    console.log(JSON.stringify(result));
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode=1; });
