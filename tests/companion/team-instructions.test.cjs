const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require.resolve('../../FM27Access.Plugin/Server/app.js'), 'utf8');
function setup() {
  const calls = [], speech = [], refreshes = [];
  const attrs = new Map([['data-ti', '1'], ['data-loaded', '1'], ['data-ti-names', '["Hold","Press"]']]);
  const field = {
    tagName: 'SELECT', id: 'instruction', selectedIndex: 1,
    hasAttribute: key => attrs.has(key), getAttribute: key => attrs.get(key) ?? null,
    setAttribute: (key, value) => attrs.set(key, String(value)),
    focus() { document.activeElement = this; }
  };
  const document = { activeElement: field, getElementById: () => field };
  const context = vm.createContext({ FM: {}, FMTOKEN: 'tactics', document, setTimeout, clearTimeout });
  for (const name of ['core', 'ti']) {
    const start = source.indexOf('FM.' + name + ' = {');
    const end = source.indexOf('\n};', start);
    assert.ok(start >= 0 && end > start);
    vm.runInContext(source.slice(start, end + 3), context);
  }
  const { core, ti } = context.FM;
  context.FM.tablepager = {};
  Object.assign(core, {
    dd: field.id, say: text => speech.push(text), refresh: () => refreshes.push(true),
    command(url, result, failure) { calls.push({url, result, failure}); }
  });
  function press(code, repeat = false) {
    let prevented = false;
    assert.equal(ti.key({target: field, code, repeat, preventDefault() { prevented = true; }}), true);
    assert.equal(prevented, true);
  }
  return {context, core, ti, field, document, calls, speech, refreshes, press};
}

test('repeated Enter during a pending instruction sends only one native command', () => {
  const s = setup();
  s.press('Enter');
  s.press('Enter', true);
  s.press('Enter');
  s.press('Escape');
  assert.equal(s.calls.length, 1);
  assert.equal(s.calls[0].url, '/teaminstructions/set?id=instruction&opt=1&screen=tactics');
  s.calls[0].result('ok');
  assert.equal(s.field.getAttribute('data-ti-cur'), '1');
  assert.equal(s.field.getAttribute('data-orig'), 'Press');
  assert.deepEqual(s.speech, ['Press selected']);
  assert.equal(s.refreshes.length, 1);
  assert.equal(s.core.dd, null);
  assert.equal(s.ti.committing, null);
});

test('a late failure cannot clear a new commit with the same control id', () => {
  const s = setup();
  s.press('Enter');
  s.core.abandonInteractionForScreenChange();
  s.context.FMTOKEN = 'new-tactics';
  s.core.dd = s.field.id;
  s.press('Enter');
  assert.equal(s.calls.length, 2);
  s.calls[0].failure();
  assert.equal(s.core.dd, s.field.id);
  s.calls[1].result('ok');
  assert.deepEqual(s.speech, ['Press selected']);
  assert.equal(s.refreshes.length, 1);
});

test('a delayed remote read cannot populate a reused instruction after navigation', async () => {
  const s = setup();
  let respond;
  s.core.requestText = () => new Promise(resolve => { respond = resolve; });
  s.ti.primeRemote(s.field, 'Enter');
  s.core.abandonInteractionForScreenChange();
  s.context.FMTOKEN = 'new-tactics';
  s.core.dd = 'other-control';
  respond('idx:1');
  await new Promise(setImmediate);
  assert.equal(s.ti.pending, null);
  assert.equal(s.core.dd, 'other-control');
  assert.deepEqual(s.speech, []);
});

test('an old instruction reply cannot displace a newer screen or its active dropdown', () => {
  const s = setup();
  s.press('Enter');
  s.context.FMTOKEN = 'other';
  s.core.abandonInteractionForScreenChange();
  s.core.dd = 'other-control';
  const focus = s.document.activeElement = {id: 'other-control'};
  s.calls[0].result('ok');
  assert.equal(s.core.dd, 'other-control');
  assert.equal(s.document.activeElement, focus);
  assert.deepEqual(s.speech, []);
  assert.equal(s.refreshes.length, 0);
});
