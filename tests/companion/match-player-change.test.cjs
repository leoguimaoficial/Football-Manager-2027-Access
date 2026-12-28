const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../../FM27Access.Plugin/Server/app.js'), 'utf8');

// Use the production objects with controlled transport. The live test exercises
// the actual native position, popup and match engine separately.
function setup({ card = true, change = true } = {}) {
  const calls = [], speech = [], refreshes = [];
  const attrs = new Map([['data-loaded', '1']]);
  if (change) attrs.set('data-fm-player-change', '1');
  if (card) attrs.set('data-player-sub', '1');
  const field = {
    id: card ? '' : 'picker', selectedIndex: 0,
    options: [{ value: '1', textContent: 'Replacement', getAttribute: () => null }],
    hasAttribute: key => attrs.has(key), getAttribute: key => attrs.get(key),
    setAttribute: (key, value) => attrs.set(key, value), isConnected: true,
    closest: () => card ? null : {}, focus() { document.activeElement = this; }
  };
  const button = { id: 'card', isConnected: true, focus: field.focus, hasAttribute: () => false, setAttribute() {} };
  const panel = { id: 'card-panel', innerHTML: '<select>' };
  const owner = card ? button : field;
  const document = {
    activeElement: field,
    getElementById: id => ({ card: button, picker: field, 'card-panel': panel })[id],
    querySelectorAll: selector => selector === '.fm-player-panel' ? [panel] : []
  };
  const context = { FM: {}, FMTOKEN: '42', document, setTimeout, clearTimeout, AbortController,
    fetch(url) {
      return new Promise((resolve, reject) => calls.push({
        url, reject, reply: text => resolve({ ok: true, text: () => text })
      }));
    }
  };
  vm.createContext(context);
  for (const name of ['core', 'dropdown', 'player']) {
    const start = source.indexOf('FM.' + name + ' = {');
    const end = source.indexOf('\n};', start);
    assert.ok(start >= 0 && end > start);
    vm.runInContext(source.slice(start, end + 3), context);
  }
  const { core, player, dropdown } = context.FM;
  context.FM.dialog = { rememberOrigin() {} };
  context.FM.takers = { addCommit: () => false };
  context.FM.tablepager = {};
  Object.assign(core, {
    dd: owner.id, player: card ? owner.id : null, rememberRow() {}, rememberNativeAction() {},
    say: text => speech.push(text), clog() {}, refresh: () => refreshes.push(true)
  });
  return { context, core, dropdown, player, field, button, document, panel, calls, speech, refreshes };
}

test('a delayed substitution cannot be cancelled by Escape, repeated Enter or a second card', async () => {
  const s = setup();
  s.dropdown.resolve(s.field);
  const commit = s.dropdown.committing.promise;
  s.dropdown.resolve(s.field);
  s.player.collapse('card');
  s.player.toggle('other');
  assert.equal(s.calls.length, 1);
  s.calls[0].reply('Replacement selected');
  await commit;
  assert.equal(s.core.dd, null);
  assert.equal(s.core.player, null);
  assert.equal(s.document.activeElement, s.button);
  assert.equal(s.panel.innerHTML, '');
  assert.deepEqual(s.speech, ['Replacement selected']);
  assert.equal(s.refreshes.length, 1);
  assert.equal(s.calls.length, 1, 'do not reopen the old player menu');
});

for (const [card, followUp] of [[true, '/matchchord?digit=p&taps=1'], [false, '/activate?id=confirm']]) {
  test('a verified selection precedes ' + followUp, async () => {
    const s = setup({ card });
    s.dropdown.resolve(s.field);
    const commit = s.dropdown.committing.promise;
    const after = s.core.requestText(followUp);
    assert.equal(s.calls.length, 1);
    s.calls[0].reply('Replacement selected');
    await commit;
    assert.equal(s.calls.length, 2);
    assert.equal(s.calls[1].url, followUp);
    assert.equal(s.refreshes.length, 0, 'the next command owns the refresh');
    s.calls[1].reply('Activated');
    await after;
  });

  test('an unverified selection blocks ' + followUp, async () => {
    const s = setup({ card });
    s.dropdown.resolve(s.field);
    const after = s.core.requestText(followUp);
    s.calls[0].reply('The player change could not be confirmed.');
    assert.match(await after, /could not be confirmed/);
    assert.equal(s.calls.length, 1);
  });
}

test('a lost selection response never replays or starts playback', async () => {
  const s = setup();
  s.dropdown.resolve(s.field);
  const after = s.core.requestText('/matchchord?digit=p&taps=1');
  s.calls[0].reject(new Error('lost response'));
  assert.match(await after, /could not be confirmed/);
  assert.equal(s.calls.length, 1);
  assert.equal(s.dropdown.uncertainOwner, 'card');
});

test('a different match screen invalidates the queued confirmation', async () => {
  const s = setup({ card: false });
  s.dropdown.resolve(s.field);
  const after = s.core.requestText('/activate?id=confirm');
  s.context.FMTOKEN = '99';
  s.core.abandonInteractionForScreenChange();
  s.calls[0].reply('Replacement selected');
  assert.match(await after, /screen changed/);
  assert.equal(s.calls.length, 1);
  assert.equal(s.refreshes.length, 0);
});

test('the disabled allowance cannot be committed', () => {
  const s = setup();
  s.field.options[0].disabled = true;
  s.dropdown.resolve(s.field);
  assert.equal(s.calls.length, 0);
});

test('a delayed replacement list starts on an eligible player after Home', () => {
  const s = setup();
  s.field.options = [{ text: '5/5', disabled: true }, { text: 'Eligible', disabled: false }];
  s.dropdown.replay(s.field, ['Home']);
  assert.equal(s.field.selectedIndex, 1);
  assert.deepEqual(s.speech, ['Eligible']);
  assert.equal(s.calls.length, 0);
});

test('a player role selection still refreshes the open card', async () => {
  const s = setup({ change: false });
  s.dropdown.resolve(s.field);
  const commit = s.dropdown.committing.promise;
  s.calls[0].reply('Role selected');
  await commit;
  assert.equal(s.calls[1].url, '/player/panel?id=card');
  assert.equal(s.refreshes.length, 0);
  s.calls[1].reply('<p>Role</p>');
});

test('the player menu holds off refreshes and ignores duplicate opens', async () => {
  const s = setup();
  s.core.dd = s.core.player = null;
  s.player.toggle('card');
  s.player.toggle('card');
  assert.equal(s.calls.length, 1);
  assert.equal(s.dropdown.pending.id, 'card');
  s.calls[0].reply('<p>Menu</p>');
  await new Promise(setImmediate);
  assert.equal(s.dropdown.pending, null);
  assert.equal(s.core.dd, 'card');
  assert.equal(s.panel.innerHTML, '<p>Menu</p>');
});
