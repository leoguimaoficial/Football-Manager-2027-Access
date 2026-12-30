const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { performance } = require('node:perf_hooks');

const source = fs.readFileSync(require.resolve('../../FM27Access.Plugin/Server/app.js'), 'utf8');
const modules = ['dropdown', 'player'].map(name => {
  const start = source.indexOf('FM.' + name + ' = {');
  const end = source.indexOf('\n};', start);
  assert.ok(start >= 0 && end > start);
  return source.slice(start, end + 3);
});
const script = new vm.Script(modules.join('\n'));
const seed = Number(process.argv[2]);
const count = Number(process.argv[3]);
assert.ok(Number.isInteger(seed) && Number.isInteger(count) && count > 0 && count <= 10000);
let state = seed >>> 0;
function pick(size) {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return Math.floor(state / 4294967296 * size);
}

async function run() {
  const started = performance.now();
  const cases = ['current', 'navigation', 'escape', 'replacement', 'new-menu', 'moved-focus'];
  const totals = Object.fromEntries(cases.map(name => [name, 0]));
  const context = vm.createContext({ FM: {}, setTimeout, clearTimeout });
  script.runInContext(context, { timeout: 1000 });
  for (let i = 0; i < count; i++) {
    const scenario = cases[pick(cases.length)];
    totals[scenario]++;
    const owner = { id: 'card', isConnected: true, focus() { document.activeElement = this; } };
    let button = owner;
    const field = { id: 'role' };
    const next = { id: 'next' };
    const panel = { innerHTML: '', contains: element => element === field };
    const document = {
      activeElement: field,
      getElementById(id) { return id === 'card' ? button : panel; }
    };
    const requests = [];
    const core = {
      player: 'card', dd: null, screenIdentity: token => token,
      requestText(url) {
        return new Promise(resolve => requests.push({ url, resolve }));
      }
    };
    context.document = document;
    context.FMTOKEN = 'A';
    context.FM.core = core;
    context.FM.player.panelRefresh('card');
    assert.equal(context.FM.dropdown.pending.id, 'card');
    assert.equal(requests.length, 1);
    if (scenario === 'navigation') context.FMTOKEN = 'B';
    if (scenario === 'escape') core.player = null;
    if (scenario === 'replacement') button = { ...owner };
    if (scenario === 'new-menu') context.FM.dropdown.gen++;
    if (scenario === 'moved-focus') document.activeElement = next;
    requests[0].resolve('<p>Role</p>');
    await new Promise(setImmediate);
    assert.equal(context.FM.dropdown.pending, null);
    const current = scenario === 'current' || scenario === 'moved-focus';
    assert.equal(panel.innerHTML, current ? '<p>Role</p>' : '', scenario);
    assert.equal(document.activeElement, scenario === 'moved-focus' ? next : current ? owner : field, scenario);
    assert.equal(core.dd, current ? 'card' : null, scenario);
    assert.equal(requests.length, 1);
    if (process.memoryUsage().rss > 256 * 1024 * 1024 || performance.now() - started > 30000)
      throw new Error('Resource limit reached');
  }
  console.log({ seed, count, totals, durationMs: performance.now() - started, rss: process.memoryUsage().rss });
}

run().catch(error => { console.error(error); process.exitCode = 1; });
