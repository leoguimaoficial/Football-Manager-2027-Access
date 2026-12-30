const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../../FM27Access.Plugin/Server/app.js'), 'utf8');

function setup() {
  const calls = [], speech = [], refreshes = [];
  const header = { textContent: 'Box Threats, (1/9)', focus() { document.activeElement = this; } };
  const select = {
    tagName: 'SELECT', value: 'move-id', selectedIndex: 1,
    hasAttribute: name => name === 'data-spmove',
    selectedOptions: [{ getAttribute: name => name === 'data-h' ? 'Box Threats' : null }],
    options: [{text: 'Outside'}]
  };
  const document = { activeElement: select, querySelectorAll: () => [header] };
  const context = vm.createContext({ FM: {}, FMTOKEN: 'set-piece', document });
  for (const name of ['core', 'spmove']) {
    const start = source.indexOf('FM.' + name + ' = {');
    const end = source.indexOf('\n};', start);
    assert.ok(start >= 0 && end > start);
    vm.runInContext(source.slice(start, end + 3), context);
  }
  const { core, spmove } = context.FM;
  context.FM.tablepager = {};
  Object.assign(core, {
    say: text => speech.push(text), refresh: hard => refreshes.push(hard),
    command(url, result, fail) { calls.push({ url, result, fail }); }
  });
  const enter = () => spmove.key({target: select, code: 'Enter', preventDefault() {}});
  return { calls, speech, refreshes, context, document, core, select, header, enter, spmove };
}

test('repeated Enter submits one move while awaiting confirmation', () => {
  const s = setup();
  s.enter();
  s.enter();
  assert.equal(s.calls.length, 1);
  assert.equal(s.calls[0].url, '/activate?id=move-id&screen=set-piece');
});

test('an unrelated refresh cannot consume the destination before confirmation', () => {
  const s = setup();
  s.enter();
  s.spmove.afterRefresh();
  assert.equal(s.document.activeElement, s.select);
  s.calls[0].result('Moved player to Box Threats');
  assert.deepEqual(s.refreshes, [true]);
  s.spmove.afterRefresh();
  assert.equal(s.document.activeElement, s.select);
  s.core.fetchSeq++;
  s.spmove.afterRefresh();
  assert.equal(s.document.activeElement, s.header);
  assert.equal(s.spmove.pending, null);
});

test('a refusal restores the resting value without focusing the destination', () => {
  const s = setup();
  s.enter();
  s.calls[0].result('That category is no longer on screen. Refresh.');
  s.core.fetchSeq++;
  s.spmove.afterRefresh();
  assert.equal(s.document.activeElement, s.select);
  assert.equal(s.select.selectedIndex, 0);
  assert.equal(s.spmove.committing, null);
});

test('a deliberate focus change while the move is in flight wins over the destination', () => {
  const s = setup();
  s.enter();
  const chosen = s.document.activeElement = {id: 'next'};
  s.calls[0].result('Moved player to Box Threats');
  s.core.fetchSeq++;
  s.spmove.afterRefresh();
  assert.equal(s.document.activeElement, chosen);
  assert.deepEqual(s.refreshes, [true]);
});

test('a late confirmation after navigation cannot speak or refocus the old destination', () => {
  const s = setup();
  s.enter();
  s.context.FMTOKEN = 'squad';
  s.core.abandonInteractionForScreenChange();
  const focus = s.document.activeElement = {id: 'squad'};
  s.calls[0].result('Moved player to Box Threats');
  s.spmove.afterRefresh();
  assert.equal(s.document.activeElement, focus);
  assert.deepEqual(s.speech, []);
  assert.deepEqual(s.refreshes, []);
});
