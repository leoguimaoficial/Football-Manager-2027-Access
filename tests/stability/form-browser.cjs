const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('../companion/node_modules/playwright');
const read = name => fs.readFileSync(require.resolve('../../FM27Access.Plugin/Server/' + name), 'utf8');
const seed = Number(process.argv[2] ?? 3664);
const count = Number(process.argv[3] ?? 256);
assert.ok(Number.isSafeInteger(seed) && Number.isInteger(count) && count > 0 && count <= 10000);

async function run() {
  const browser = await chromium.launch({headless:true});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.abort());
    await page.setContent('<!doctype html><html lang="en"><title>Form</title><main id="fmroot"></main></html>');
    await page.evaluate(() => {
      window.FMTOKEN = 'Form';
      window.FM_CAPABILITIES = {matchAudio:false};
      window.EventSource = class extends EventTarget {};
      window.actions = [];
      window.reads = [];
      window.writes = [];
      window.fetch = (url, options) => {
        if (url.startsWith('/speak?') || url === '/clientlog') return Promise.resolve({ok:true, text:async () => ''});
        if (url.startsWith('/activate?')) {
          actions.push(url);
          return Promise.resolve({ok:true, text:async () => 'Activated Confirm'});
        }
        return new Promise((resolve, reject) => {
          const request = {url, options, reject, reply: (text, token='Form') =>
            resolve({ok:true, headers:new Headers({'X-FM-Token':token,'X-FM-History-Index':'4'}), text:async () => text})};
          if (url === '/body?c=1') reads.push(request);
          else if (url.startsWith('/setvalue?') || url.startsWith('/settext?')) writes.push(request);
          else throw new Error('Unexpected request ' + url);
        });
      };
    });
    await page.addScriptTag({content:read('idiomorph.min.js')});
    await page.addScriptTag({content:read('app.js')});
    const result = await page.evaluate(async ({seed, count}) => {
      let state = seed >>> 0, expected = 0, checks = 0, previous = -1;
      const start = performance.now();
      const totals = Array(8).fill(0);
      const pairs = new Set();
      const fields = {text:0, number:0, password:0};
      const next = () => state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const form = (type, label='Confirm') => '<h1>Form</h1><input id="entry" type="' + type +
        '" aria-label="Entry" value=""' + (type === 'password' ? ' data-fm-command-context="old"' : '') +
        '><button id="submit" type="button" onclick="act(\'submit\')">' + label + '</button>';
      const deliver = async (html, token='Form') => {
        if (reads.length !== 1) throw Error('Expected one body, got ' + reads.length);
        const pending = FM.core.bodyRequest;
        reads.shift().reply(html, token);
        await pending;
      };
      for (let index = 0; index < count; index++) {
        const mode = next() >>> 29, type = ['text','number','password'][next() % 3];
        totals[mode]++;
        fields[type]++;
        if (previous >= 0) pairs.add(previous * 8 + mode);
        previous = mode;
        const check = (condition, detail) => {
          checks++;
          if (!condition) throw Error(JSON.stringify({seed,index,mode,type,detail,expected,actual:actions.length,
            pending:FM.core.textActions.size,reads:reads.length,writes:writes.length}));
        };
        FM.core.refresh();
        await deliver(form(type));
        const field = document.getElementById('entry');
        const value = type === 'number' ? String(1 + index % 30) : 'Entry ' + index;
        field.focus();
        field.value = value;
        const write = type === 'number' ? FM.core.setvalue('entry', value)
          : FM.core.settext('entry', value, type === 'password');
        const button = document.getElementById('submit');
        button.focus();
        const activate = FM.core.act('submit');
        FM.core.act('submit');
        check(writes.length === 1 && actions.length === expected, 'early command or duplicate write');
        const request = writes.shift();
        check(request.options.method === 'POST', 'incorrect transport');
        if (type === 'password') check(request.options.body === value && !request.url.includes(encodeURIComponent(value)),
          'protected field in URL');
        if (mode === 4) {
          FM.core.refresh();
          await deliver(form(type), 'Other');
          FM.core.refresh();
          await deliver(form(type));
        }
        if (mode === 5) request.reject(Error('Disconnected'));
        else request.reply(mode === 1 ? 'Rejected' : type === 'password' ? 'Password updated.' : 'Set to ' + value);
        await new Promise(resolve => setTimeout(resolve, 0));
        check(actions.length === expected, 'command before verification');
        if (mode !== 4) {
          const html = mode === 2 ? form(type, 'Delete') : mode === 3 ? form(type).replace('type="button"', 'type="button" disabled')
            : mode === 6 ? form(type).replace('id="submit"', 'id="new"') : form(type);
          await deliver(html);
        }
        await Promise.all([write, activate]);
        if (mode === 0 || mode === 7) expected++;
        check(actions.length === expected, 'wrong action count');
        if (reads.length) await deliver(form(type));
        check(!FM.core.refreshing && !FM.core.pending && !FM.core.textActions.size && !writes.length && !reads.length,
          'unsettled form');
        if (mode === 0 || mode === 7) check(document.activeElement.id === 'submit', 'focus lost');
        check(!FM.core.buttonActions.size && !Object.keys(FM.core.toggles).length, 'unreleased action guard');
        if (index % 100 === 0) check(performance.now() - start < 120000, 'workload deadline');
      }
      return {seed, count, totals, fields, pairs:pairs.size, expected, actions:actions.length, checks,
        elapsedMs:performance.now() - start};
    }, {seed, count});
    assert.deepEqual(errors, []);
    console.log(JSON.stringify(result));
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode=1; });
