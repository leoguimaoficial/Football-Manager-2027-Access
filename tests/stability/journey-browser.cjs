const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { chromium } = require('../companion/node_modules/playwright');

const root = path.resolve(__dirname, '../..');
const read = name => fs.readFileSync(path.join(root, 'FM27Access.Plugin/Server', name), 'utf8');
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const seed = Number(process.argv[2] ?? 4223);
const count = Number(process.argv[3] ?? 128);
const seconds = Number(process.argv[4] ?? 0);
assert.ok(Number.isSafeInteger(seed) && Number.isSafeInteger(count) && count >= 1 && count <= 100000);
assert.ok(Number.isInteger(seconds) && seconds >= 0 && seconds <= 21600);

async function run() {
  const fixtureSource = execFileSync('pwsh', ['-NoProfile','-File',path.join(__dirname, 'fixture-headings.ps1')],
    {cwd:root, encoding:'utf8', timeout:30000});
  const fixtures = JSON.parse(fixtureSource).filter(item => item.name.startsWith('page-') && item.name !== 'page-mixed');
  const client = read('app.js'), morph = read('idiomorph.min.js');
  const browser = await chromium.launch({headless:true});
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', route => route.abort());
    await page.setContent('<!doctype html><html lang="en"><title>Career</title><div id="fmroot"></div></html>');
    await page.evaluate(() => {
      window.FMTOKEN = 'start';
      window.FM_CAPABILITIES = {matchAudio:false};
      window.EventSource = class extends EventTarget {};
      window.stats = {reads:0, actions:0, writes:0, closes:0, speech:0, faults:0};
      window.requests = [];
      window.fetch = (url, options) => {
        const route = url.split('?')[0];
        if (route === '/speak' || route === '/clientlog') {
          stats[route === '/speak' ? 'speech' : 'faults']++;
          return Promise.resolve({ok:true, text:async () => ''});
        }
        if (route === '/body') stats.reads++;
        else {
          if (options.method !== 'POST') throw Error('Unexpected method for ' + route);
          if (route === '/message/close') stats.closes++;
          else if (route === '/settext' || route === '/setvalue') stats.writes++;
          else if (['/activate','/continue/press','/tactics/move'].includes(route)) stats.actions++;
          else throw Error('Unexpected route ' + route);
        }
        return new Promise((resolve,reject) => requests.push({url,options,reject,reply:(text,token) => resolve({
          ok:true,headers:new Headers({'X-FM-Token':token || FMTOKEN, 'X-FM-History-Index':'4', 'X-FM-Message-Complete':'1'}),
          text:async () => text
        })}));
      };
    });
    await page.addScriptTag({content:morph});
    await page.addScriptTag({content:client});
    await page.evaluate(fixtures => {
      const get = id => document.getElementById(id);
      const check = (ok, detail) => { if (!ok) throw Error(detail); };
      const key = (code, altKey = false, repeat = false) => document.activeElement.dispatchEvent(
        new KeyboardEvent('keydown',{code,key:code,altKey,repeat,bubbles:true,cancelable:true}));
      const take = route => {
        const request = requests.shift();
        check(request && request.url.startsWith(route), 'Expected ' + route + ', got ' + request?.url);
        return request;
      };
      const settle = async () => {
        for (let i = 0; i < 32 && !requests.length; i++) await Promise.resolve();
      };
      const answer = async (route, text) => { take(route).reply(text); await settle(); };
      const body = async (html, token) => {
        const pending = FM.core.bodyRequest;
        take('/body').reply(html, token);
        await pending;
      };
      const open = async (html, token) => {
        FMES.dispatchEvent(new MessageEvent('screen',{data:token}));
        await body(html, token);
        check(FMTOKEN === token, 'Wrong screen ' + FMTOKEN);
      };
      const inbox = list => '<main><h1>Messages</h1><button id="continue" data-fm-continue data-fm-command-context="continue:1" onclick="act(\'continue\')">Continue</button>' +
        '<table><thead><tr><th>Subject</th></tr></thead><tbody>' + list.map(([id,message]) =>
          '<tr data-fm-message-id="' + message + '"><td><button id="' + id + '" onclick="FM.msgview.open(\'' + id + '\')">Subject ' +
          message + '</button></td></tr>').join('') + '</tbody></table></main>';
      const advance = async (index, mode) => {
        const list = [['first',index*10+1],['middle',index*10+2],['last',index*10+3]];
        const added = index*10+4;
        await open(inbox(list),'inbox');
        get('last').focus();
        key('Enter',true);
        key('Enter',true,true);
        await answer('/continue/press','');
        if (mode === 1) {
          await body('<main><h1>Message</h1><button id="close" data-fm-message-view-id="' + added +
            '" onclick="act(\'close\')">Close</button><p id="content" tabindex="-1" data-fm-msg-body>Message</p></main>','inbox\x1fmsgview:open');
          // A previously focused body is blurred and re-announced on the next task.
          if (document.activeElement === document.body) await new Promise(resolve => setTimeout(resolve,0));
          check(document.activeElement.id === 'content', 'Modal did not take focus ' + JSON.stringify({
            active:document.activeElement.id, token:FMTOKEN, wantBody:FM.msgview.wantBody,
            previous:FM.msgview.viewObserved, message:FM.msgview.returnMessageId, history:FM.core.historyFocus,
            pending:FM.core.pending, body:!!get('content')
          }));
          key('Escape');
          await answer('/message/close','');
        }
        if (mode === 2) {
          await body(inbox(list),'inbox');
          FMES.dispatchEvent(new MessageEvent('restructure'));
        }
        if (mode === 3) {
          key('Tab');
          get('middle').focus();
        }
        await body(inbox([['new',added],...list]),'inbox');
        check(document.activeElement.id === (mode === 3 ? 'middle' : 'new'), 'Inbox cursor ' + document.activeElement.id);
        return 1;
      };
      const form = async (index, mode) => {
        const type = ['text','number','password'][index%3];
        const field = '<input id="entry" type="' + type + '" aria-label="Entry" value=""' +
          (type === 'password' ? ' data-fm-command-context="old"' : '') + '>';
        const markup = '<main><h1>Form</h1>' + field + '<button id="submit" type="button" onclick="act(\'submit\')">Confirm</button></main>';
        await open(markup,'form');
        const value = type === 'number' ? String(1 + index % 30) : 'Entry ' + index;
        get('entry').focus();
        get('entry').value = value;
        const write = type === 'number' ? FM.core.setvalue('entry',value) : FM.core.settext('entry',value,type === 'password');
        get('submit').focus();
        const action = FM.core.act('submit');
        FM.core.act('submit');
        const request = take(type === 'number' ? '/setvalue' : '/settext');
        if (type === 'password') check(request.options.body === value && !request.url.includes(encodeURIComponent(value)), 'Protected input');
        if (mode === 1) request.reject(Error('Lost acknowledgement'));
        else request.reply(type === 'password' ? 'Password updated.' : 'Set to ' + value);
        await settle();
        await body(mode === 2 ? markup.replace('Confirm','Delete') : markup,'form');
        if (mode === 0 || mode === 3) {
          await answer('/activate?id=submit','Activated Confirm');
          await body(markup,'form');
        }
        await Promise.all([write,action]);
        if (requests.length) await body(markup,'form');
        check(!FM.core.textActions.size && !FM.core.buttonActions.size, 'Pending form action ' +
          JSON.stringify({fields:FM.core.textActions.size, buttons:FM.core.buttonActions.size, requests:requests.map(r=>r.url)}));
        return Number(mode === 0 || mode === 3);
      };
      const calendar = async () => {
        const markup = item => '<main><h1>Calendar</h1>' + item.html + '</main>';
        await open(markup(fixtures[0]),'calendar');
        const next = document.querySelector('button:not([disabled])');
        next.focus();
        next.click();
        await answer('/activate','Page 2 of 2');
        await body(markup(fixtures[1]),'calendar');
        check(document.querySelector('h3').textContent === 'Upcoming fixtures', 'Calendar heading');
        check(document.querySelectorAll('tbody tr').length === 3, 'Upcoming rows');
        check(document.activeElement.textContent === 'Previous page', 'Page focus');
        return 1;
      };
      const pitch = (left,right) => '<main><h1>Formation</h1><div id="fm-pitch-widget" class="fm-pitch">' +
        '<table role="grid" id="fm-pitch-browse" data-pitch="browse" aria-label="Formation"><tbody><tr role="row">' +
        '<td role="gridcell" id="bc-MC" data-slot="MC" tabindex="0" data-right="bc-MCR" data-move="first">' + left + '</td>' +
        '<td role="gridcell" id="bc-MCR" data-slot="MCR" tabindex="-1" data-left="bc-MC" data-move="second">' + right + '</td></tr></tbody></table>' +
        '<div role="menu" id="fm-pitch-actions" hidden><button type="button" role="menuitem" tabindex="-1" data-act="role">Change player role</button>' +
        '<button type="button" role="menuitem" tabindex="-1" data-act="pi">Edit player instructions</button>' +
        '<button type="button" role="menuitem" tabindex="-1" data-act="move">Change pitch position</button></div>' +
        '<table role="grid" id="fm-pitch-move" data-pitch="move" aria-label="Choose position" hidden><tbody><tr role="row">' +
        '<td role="gridcell" id="mc-MC" data-slot="MC" tabindex="-1" data-pos="Midfield centre" data-occ="1" data-name="' + left + '" data-right="mc-MCR">' + left + '</td>' +
        '<td role="gridcell" id="mc-MCR" data-slot="MCR" tabindex="-1" data-pos="Midfield centre right" data-occ="1" data-name="' + right + '" data-left="mc-MC">' + right + '</td>' +
        '</tr></tbody></table></div></main>';
      const move = async (index,mode) => {
        await open(pitch('Ana','Bia'),'tactics');
        get('bc-MC').focus();
        key('Enter'); key('ArrowDown'); key('ArrowDown'); key('Enter');
        check(document.activeElement.id === 'mc-MC', 'Pitch move focus');
        key('ArrowRight');
        key('Enter'); key('Enter',false,true);
        const applied = mode !== 1;
        await answer('/tactics/move?source=MC&dest=MCR&id=first',applied ? 'Swapped Ana and Bia.' : 'The game did not confirm the position change.');
        await body(applied ? pitch('Bia','Ana') : pitch('Ana','Bia'),'tactics');
        check(document.activeElement.id === (applied ? 'bc-MCR' : 'bc-MC'), 'Pitch destination');
        check(document.activeElement.textContent === 'Ana', 'Pitch occupant');
        return 1;
      };
      const reconnect = async (index,mode) => {
        const old = get('fmroot').innerHTML;
        FMES.dispatchEvent(new Event('open'));
        FMES.dispatchEvent(new MessageEvent('screen',{data:'obsolete'}));
        FMES.dispatchEvent(new MessageEvent('screen',{data:'other'}));
        const pending = FM.core.bodyRequest;
        const stale = take('/body');
        if (mode === 1) stale.reject(Error('Disconnected'));
        else stale.reply('<h1>Stale</h1>','obsolete');
        await pending;
        check(get('fmroot').innerHTML === old, 'Old reply replaced current document');
        await body('<main><h1>Reports</h1><button id="report">Report ' + index + '</button></main>','other');
        check(FMTOKEN === 'other' && get('report').textContent === 'Report ' + index, 'Stale report');
        return 0;
      };
      const sequences = [advance,form,calendar,move,reconnect];
      window.runJourney = async ({index,kind,mode}) => {
        const started = performance.now(), actions = stats.actions;
        const expected = await sequences[kind](index,mode);
        check(stats.actions === actions + expected, 'Unexpected action count');
        check(!requests.length && !FM.core.refreshing && !FM.core.pending, 'Unsettled requests ' + requests.map(r=>r.url));
        check(!FM.core.textActions.size && !FM.core.buttonActions.size && !FM.tablepager.turns.size &&
          !FM.continuebtn.pending && !FM.pitch.pending, 'Unsettled action');
        return {elapsed:performance.now()-started,expected,stats};
      };
    },fixtures);
    const tools = await context.newCDPSession(page);
    await tools.send('Performance.enable');
    const started = performance.now(), cpu = process.cpuUsage();
    let state = seed >>> 0, previous = -1, completed = 0, actions = 0, lastReport = started;
    let pauses = 0, idleMs = 0, expectedCloses = 0;
    const totals = Array(5).fill(0), pairs = new Set(), times = [];
    const next = () => state = (Math.imul(state,1664525)+1013904223)>>>0;
    console.log(JSON.stringify({seed,count,seconds,started:new Date().toISOString(),client:digest(client),morph:digest(morph),
      fixture:digest(fixtureSource),harness:digest(fs.readFileSync(__filename)),browser:browser.version()}));
    for (let index = 0; index < count; index++) {
      const kind = next()%5, mode = next()>>>30;
      const step = {index,kind,mode};
      const result = await page.evaluate(step => window.runJourney(step),step)
        .catch(e => { throw Error(JSON.stringify({seed,...step}) + ' ' + e.message); });
      if (previous >= 0) pairs.add(previous*5+kind);
      previous = kind;
      totals[kind]++;
      completed++;
      actions += result.expected;
      if (kind === 0 && mode === 1) expectedCloses++;
      assert.equal(result.stats.closes,expectedCloses);
      assert.equal(result.stats.writes,totals[1]);
      times.push(result.elapsed);
      if (seconds) {
        const duration = completed%12 === 0 ? 3500+mode*500 : 150+mode*50;
        const left = seconds*1000-(performance.now()-started);
        if (left > 0) {
          const before = performance.now();
          await new Promise(resolve => setTimeout(resolve,Math.min(duration,left)));
          if (completed%12 === 0) {
            pauses++;
            idleMs += performance.now()-before;
          }
        }
      }
      const now = performance.now();
      const done = completed === count || seconds && now-started >= seconds*1000;
      if (done || now-lastReport >= 30000) {
        const {metrics} = await tools.send('Performance.getMetrics');
        const values = Object.fromEntries(metrics.filter(m=>['JSHeapUsedSize','Nodes','Documents','JSEventListeners','TaskDuration'].includes(m.name))
          .map(m=>[m.name,m.value]));
        const rss = process.memoryUsage().rss, used = process.cpuUsage(cpu);
        assert.ok(rss < 512*1024*1024 && values.JSHeapUsedSize < 256*1024*1024 && values.Nodes < 200000);
        assert.deepEqual(errors, []);
        assert.equal(result.stats.actions,actions);
        const sorted = times.slice().sort((a,b)=>a-b);
        console.log(JSON.stringify({seed,completed,totals,pairs:pairs.size,expectedActions:actions,...result.stats,...values,rss,
          pauses,idleMs,cpuMs:(used.user+used.system)/1000,elapsedMs:now-started,
          p50ms:sorted[Math.floor((sorted.length-1)*.50)],p95ms:sorted[Math.floor((sorted.length-1)*.95)]}));
        lastReport = now;
      }
      if (done) break;
      if (!seconds && now-started > 90000) throw Error('Smoke deadline');
    }
    if (seconds) assert.ok(performance.now()-started >= seconds*1000, 'Iteration cap reached early');
  } finally { await browser.close(); }
}
run().catch(error=>{console.error(error); process.exitCode=1;});
