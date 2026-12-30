const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('../companion/node_modules/playwright');
const read = name => fs.readFileSync(require.resolve('../../FM27Access.Plugin/Server/' + name), 'utf8');
const seed = Number(process.argv[2] ?? 3010);
const count = Number(process.argv[3] ?? 256);
assert.ok(Number.isSafeInteger(seed) && Number.isInteger(count) && count > 0 && count <= 10000);

async function run() {
  const browser = await chromium.launch({headless:true});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.abort());
    await page.setContent('<!doctype html><html lang="en"><title>Squad</title><main id="fmroot"></main></html>');
    await page.evaluate(() => {
      window.FMTOKEN = 'Squad';
      window.FM_CAPABILITIES = {matchAudio:false};
      window.EventSource = class extends EventTarget {};
      window.waiting = [];
      window.fetch = (url, options) => {
        if (url === '/clientlog') return Promise.resolve({ok:true, text:async () => ''});
        if (url !== '/body?c=1' || options.method) throw Error('Unexpected request ' + url);
        return new Promise(resolve => waiting.push(resolve));
      };
    });
    await page.addScriptTag({content:read('idiomorph.min.js')});
    await page.addScriptTag({content:read('app.js')});
    const result = await page.evaluate(async ({seed, count}) => {
      const totals = Array(8).fill(0);
      let random = seed >>> 0;
      let owner = 'Squad';
      let reads = 0;
      let updates = 0;
      let maxRetained = 0;
      const values = (at, map) => {
        updates++;
        FMES.dispatchEvent(new MessageEvent('values', {
          data: JSON.stringify({...map, __fm_value_at:String(at)})
        }));
      };
      const screen = (token, at) => FMES.dispatchEvent(new MessageEvent('screen', {data:token,lastEventId:String(at)}));
      const deliver = async (token, at, label, hide) => {
        if (waiting.length !== 1) throw Error('Wrong request count ' + waiting.length);
        const request = waiting.shift();
        const done = FM.core.bodyRequest;
        const html = '<h1>' + token + '</h1><button id="focus" type="button">Roster</button>' +
          (hide ? '' : '<p id="player">' + label + '</p>') + '<p id="other">Other player</p>';
        request({ok:true, headers:new Headers({'X-FM-Token':token, 'X-FM-Screen-At':String(at), 'X-FM-History-Index':'4'}),
          text:async () => html});
        await done;
        reads++;
      };
      screen(owner, 1);
      await deliver(owner, 2, 'Initial');
      const timers = [];
      const later = window.setTimeout;
      window.setTimeout = (fn, ms, ...args) => {
        if (ms !== 15000) return later(fn, ms, ...args);
        timers.push(fn);
        return -1;
      };
      const busy = async () => {
        const done = FM.core.bodyRequest;
        const status = 'The accessibility mod is busy.';
        waiting.shift()({ok:true, headers:new Headers({'X-FM-Token':'%3F', 'X-FM-Compose-Retry-Ms':'15000'}),
          text:async () => '<h1>' + status + '</h1><p role="status">' + status + '</p>'});
        await done;
      };
      FM.core.refresh();
      await busy();
      if (timers.length !== 1 || waiting.length) throw Error('Expected one idle recovery timer');
      timers[0]();
      if (waiting.length !== 1) throw Error('Idle recovery missed');
      await deliver(owner, 2, 'Initial');
      FM.core.refresh();
      await busy();
      if (timers.length !== 2) throw Error('Next incident did not rearm');
      FM.core.refresh();
      await busy();
      if (timers.length !== 2) throw Error('A second busy response queued another timer');
      timers[1]();
      await busy();
      if (timers.length !== 2 || waiting.length) throw Error('Repeated cooldown loop');
      FM.core.refresh();
      await deliver(owner, 2, 'Initial');
      FM.core.refresh();
      await busy();
      FM.core.refresh();
      await deliver(owner, 2, 'Initial');
      timers[2]();
      if (waiting.length) throw Error('A retired timer re-read a recovered screen');
      window.setTimeout = later;
      // Pause the actual retry between a failed read and its replacement.
      const retry = new Promise(resolve => {
        const later = window.setTimeout;
        window.setTimeout = (fn, ms, ...args) => {
          if (ms !== 1500) return later(fn, ms, ...args);
          window.setTimeout = later;
          resolve(fn);
        };
      });
      screen('Report', 3);
      const failed = FM.core.bodyRequest;
      waiting.shift()(Promise.reject(new Error('Temporary interruption')));
      await failed;
      const resume = await retry;
      values(4, {player:'New report'});
      const duringFailure = document.getElementById('player').textContent;
      const current = FMTOKEN;
      resume();
      values(0, {player:'Unversioned report'});
      assertCurrent('Initial');
      values(6, {player:'Latest report'});
      await deliver('Report', 5, 'New report');
      const final = document.getElementById('player').textContent;
      if (current !== 'Squad' || duringFailure !== 'Initial' || final !== 'Latest report')
        throw Error(JSON.stringify({current,duringFailure,final}));
      screen(owner, 7);
      await deliver(owner, 8, 'Initial');
      function assertCurrent(expected) {
        if (document.getElementById('player').textContent !== expected)
          throw Error('A frame for the incoming screen changed the previous page');
      }
      document.getElementById('focus').focus();
      for (let index = 0; index < count; index++) {
        random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
        const mode = random >>> 29;
        totals[mode]++;
        const at = index * 10 + 10;
        const previous = document.getElementById('player').textContent;
        const latest = 'João ' + index;
        const base = 'Body ' + index;
        const check = (condition, detail) => {
          if (!condition) throw Error(JSON.stringify({seed,index,mode,owner,detail,
            current:document.getElementById('player')?.textContent, pending:FM.core.pendingValues.size}));
        };
        if (mode === 4) {
          FM.core.refresh();
          await deliver(owner, at, base, true);
        }
        if (mode === 5 || mode === 6) {
          owner = owner === 'Squad' ? 'Report' : 'Squad';
          if (mode === 5) screen(owner, at);
        }
        if (mode !== 5) FM.core.refresh(mode === 3);
        if (mode === 6) {
          await deliver(owner, at + 1, base);
          FM.core.refresh();
        }
        if (mode === 0) {
          await deliver(owner, at + 2, base);
          values(at + 1, {player:'Old'});
        } else if (mode === 1) {
          await deliver(owner, at + 2, base);
          values(at + 3, {player:latest});
        } else {
          values(at + 3, {player:latest});
          values(at + 1, {player:'Old'});
          if (mode === 5) check(document.getElementById('player').textContent === previous, 'old owner was overwritten');
          if (mode === 7) values(at + 4, {other:'Newest'});
          await deliver(owner, at + 2, base);
          if (mode === 6) {
            screen(owner, at);
            if (waiting.length) await deliver(owner, at + 2, base);
          }
        }
        check(document.getElementById('player').textContent === (mode === 0 ? base : latest), 'wrong player label');
        check(document.getElementById('other').textContent === (mode === 7 ? 'Newest' : 'Other player'), 'wrong second label');
        check(document.activeElement.id === 'focus', 'focus moved');
        check(!FM.core.refreshing && !FM.core.pending && !waiting.length && !FM.core.pendingValues.size, 'unsettled');
        maxRetained = Math.max(maxRetained, FM.core.liveValues.size);
        check(maxRetained <= 2, 'retention');
      }
      return {seed, count, totals, reads, updates, maxRetained};
    }, {seed, count});
    assert.deepEqual(errors, []);
    console.log(JSON.stringify(result));
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
