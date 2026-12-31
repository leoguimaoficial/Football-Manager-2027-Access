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
  const button = { id: 'card', isConnected: true, focus: field.focus, hasAttribute: () => false,
    getAttribute: () => null, setAttribute() {} };
  const panel = { id: 'card-panel', innerHTML: '<select>', contains: element => element === field };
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
  for (const name of ['core', 'dropdown', 'player', 'search', 'date']) {
    const start = source.indexOf('FM.' + name + ' = {');
    const end = source.indexOf('\n};', start);
    assert.ok(start >= 0 && end > start);
    vm.runInContext(source.slice(start, end + 3), context);
  }
  const { core, player, dropdown } = context.FM;
  context.FM.dialog = { rememberOrigin() {} };
  context.FM.takers = { addCommit: () => false };
  context.FM.tablepager = {};
  const refresh = core.refresh;
  Object.assign(core, {
    dd: owner.id, player: card ? owner.id : null, rememberRow() {}, rememberNativeAction() {},
    say: text => speech.push(text), clog() {}, refresh: () => refreshes.push(true)
  });
  return { context, core, dropdown, player, field, button, document, panel, calls, speech, refreshes, refresh };
}

for (const outcome of ['confirmed', 'refused', 'lost', 'navigation']) {
  test('a root player selection protects a later command through ' + outcome, async () => {
    const s = setup();
    s.button.getAttribute = () => null;
    s.button.matches = () => false;
    s.player.select(0);
    s.player.select(1);
    const activation = s.core.command('/activate?id=card', () => {});
    assert.deepEqual(s.calls.map(c => c.url), ['/dropdown/select?path=&index=0&id=card']);
    assert.equal(s.document.activeElement, s.button);
    if (outcome === 'navigation') s.core.bodyVisit += 2;
    if (outcome === 'lost') s.calls[0].reject(new Error('Lost response'));
    else s.calls[0].reply(outcome === 'refused' ? 'Menu unavailable' : 'Profile selected');
    await new Promise(setImmediate);
    assert.equal(s.dropdown.committing, null);
    if (outcome === 'confirmed') {
      assert.equal(s.calls[1].url, '/activate?id=card');
      s.calls[1].reply('Activated');
    } else {
      assert.equal(s.calls.length, 1);
    }
    await activation;
    assert.equal(s.refreshes.length, outcome === 'navigation' ? 0 : 1);
  });
}

for (const outcome of ['destination', 'failed read', 'pending read', 'same page']) {
  test('a root selection rechecks the queued action after ' + outcome, async () => {
    const s = setup();
    s.button.getAttribute = () => null;
    let deliver;
    s.core.refresh = () => {
      s.core.refreshing = true;
      s.core.bodyRequest = new Promise(resolve => { deliver = resolve; });
    };
    s.player.select(0);
    const activation = s.core.command('/activate?id=card', () => {});
    s.calls[0].reply('Profile selected');
    await new Promise(setImmediate);
    const beforeBody = s.calls.map(c => c.url);
    if (outcome === 'destination') {
      s.context.FMTOKEN = 'profile';
      s.core.bodyVisit++;
    }
    if (outcome === 'failed read') s.core.refreshFails = 1;
    if (outcome === 'pending read') s.core.pending = true;
    s.core.refreshing = false;
    deliver();
    await new Promise(setImmediate);
    if (s.calls[1]) s.calls[1].reply('Activated');
    await activation;
    assert.deepEqual(beforeBody, ['/dropdown/select?path=&index=0&id=card']);
    assert.equal(s.calls.length, outcome === 'same page' ? 2 : 1);
    assert.equal(s.dropdown.committing, null);
  });
}

for (const [change, replacement] of [
  ['name', {textContent: 'Open player B'}],
  ['accessible name', {getAttribute: name => name === 'aria-label' ? 'Player B' : null}],
  ['context', {getAttribute: name => name === 'data-fm-command-context' ? 'B' : null}],
  ['availability', {disabled: true}],
  ['removal', null],
  ['equivalent replacement', {}]
]) {
  test('a root selection checks a queued command after ' + change, async () => {
    const s = setup();
    const original = { id: 'target', textContent: 'Open player A', getAttribute: () => null };
    const lookup = s.document.getElementById;
    let target = original;
    s.document.getElementById = id => id === 'target' ? target : lookup(id);
    s.player.select(0);
    const activation = s.core.command('/activate?id=target', () => {});
    target = replacement && { ...original, ...replacement };
    s.calls[0].reply('Profile selected');
    await new Promise(setImmediate);
    if (s.calls[1]) s.calls[1].reply('Activated');
    await activation;
    const expected = ['/dropdown/select?path=&index=0&id=card'];
    if (change === 'equivalent replacement') expected.push('/activate?id=target');
    assert.deepEqual(s.calls.map(c => c.url), expected);
  });
}

for (const kind of ['aria-disabled', 'role', 'element type', 'handler', 'detached', 'same']) {
  test('queued root activation rechecks ' + kind, async () => {
    const s = setup();
    const original = {
      id: 'target', tagName: 'BUTTON', type: 'button', textContent: 'Open', isConnected: true,
      getAttribute: name => name === 'onclick' ? "act('target')" : null
    };
    const lookup = s.document.getElementById;
    let target = original;
    s.document.getElementById = id => id === 'target' ? target : lookup(id);
    s.player.select(0);
    const activation = s.core.command('/activate?id=target', () => {});
    target = { ...original };
    if (kind === 'aria-disabled') target.getAttribute = name => name === 'aria-disabled' ? 'true' : original.getAttribute(name);
    if (kind === 'role') target.getAttribute = name => name === 'role' ? 'menuitem' : original.getAttribute(name);
    if (kind === 'element type') target.type = 'submit';
    if (kind === 'handler') target.getAttribute = name => name === 'onclick' ? 'other()' : original.getAttribute(name);
    if (kind === 'detached') target.isConnected = false;
    s.calls[0].reply('Profile selected');
    await new Promise(setImmediate);
    if (s.calls[1]) s.calls[1].reply('Activated');
    await activation;
    assert.equal(s.calls.length, kind === 'same' ? 2 : 1, kind);
  });
}

for (const mode of ['open retired', 'open changed', 'open disabled', 'open aria-disabled', 'open unchanged']) {
  test('player panel owner is checked once the response arrives, ' + mode, async () => {
    const s = setup({card: false});
    s.core.dd = null;
    Object.assign(s.button, {textContent: 'Player A', getAttribute: () => null});
    s.player.open('card');
    if (mode === 'open retired') s.button.isConnected = false;
    if (mode === 'open changed') s.button.textContent = 'Player B';
    if (mode === 'open disabled') s.button.disabled = true;
    if (mode === 'open aria-disabled') s.button.getAttribute = name => name === 'aria-disabled' ? 'true' : null;
    s.calls[0].reply('<button>Instructions</button>');
    await new Promise(setImmediate);
    if (s.calls[1]) s.calls[1].reply('Dropdown closed.');
    await new Promise(setImmediate);
    assert.equal(s.core.player, mode === 'open unchanged' ? 'card' : null);
    assert.equal(s.calls.length, mode === 'open unchanged' ? 1 : 2);
  });
}

for (const mode of ['missing', 'changed', 'disabled']) {
  test('a delayed card switch checks the original owner after an earlier close, ' + mode, async () => {
    const s = setup({card: false});
    Object.assign(s.button, {textContent: 'Player A', getAttribute: () => null});
    const lookup = s.document.getElementById;
    s.player.toggle('card');
    if (mode === 'missing') s.document.getElementById = id => id === 'card' ? null : lookup(id);
    if (mode === 'changed') s.button.textContent = 'Player B';
    if (mode === 'disabled') s.button.disabled = true;
    s.calls[0].reply('Dropdown closed.');
    await new Promise(setImmediate);
    if (s.calls[1]) s.calls[1].reply('Unavailable');
    await new Promise(setImmediate);
    assert.equal(s.calls.length, 1);
    assert.equal(s.core.player, null);
  });
}

for (const mode of ['removed', 'disabled', 'aria-disabled']) {
  test('a root leaf cannot select after its card is ' + mode, async () => {
    const s = setup();
    if (mode === 'removed') s.button.isConnected = false;
    if (mode === 'disabled') s.button.disabled = true;
    if (mode === 'aria-disabled') s.button.getAttribute = name => name === 'aria-disabled' ? 'true' : null;
    s.player.select(0);
    const sent = s.calls.map(c => c.url);
    if (s.calls[0]) s.calls[0].reply('Dropdown closed.');
    await new Promise(setImmediate);
    assert.deepEqual(sent, ['/dropdown/close?id=card']);
    assert.equal(s.core.player, null);
    assert.equal(s.core.dd, null);
  });
}

for (const kind of ['dropdown', 'searchdropdown']) {
  test('calendar opens after an acknowledged ' + kind + ' close', async () => {
    const s = setup({card: false});
    if (kind === 'searchdropdown') {
      s.field.tagName = 'INPUT';
      s.field.hasAttribute = key => key === 'data-sdd';
      s.field.removeAttribute = () => {};
    }
    s.context.FM.date.openCal('date', 0, 0);
    assert.equal(s.calls[0].url, '/' + kind + '/close?id=picker');
    s.calls[0].reply('');
    await new Promise(setImmediate);
    assert.equal(s.calls[1].url, '/date/cal?id=date&screen=42');
    assert.equal(s.core.dd, 'date');
    s.calls[1].reply('Unavailable');
    await new Promise(setImmediate);
    assert.equal(s.core.dd, null);
    assert.deepEqual(s.speech, ['Unavailable']);
  });
}

for (const change of ['screen', 'newer calendar']) {
  test('a late dropdown close cannot open an obsolete calendar after a ' + change, async () => {
    const s = setup();
    const { date } = s.context.FM;
    date.openCal('date', 0, 0);
    assert.equal(s.calls[0].url, '/dropdown/close?id=card');
    if (change === 'screen') {
      s.core.abandonInteractionForScreenChange();
      s.context.FMTOKEN = '43';
    } else {
      date.openCal('other', 2026, 9);
    }
    s.calls[0].reply('');
    await new Promise(setImmediate);
    assert.equal(date.openId, change === 'screen' ? null : 'other');
    assert.equal(s.calls.length, change === 'screen' ? 1 : 2);
    if (change !== 'screen') {
      s.calls[1].reply('Unavailable');
      await new Promise(setImmediate);
    }
  });
}

for (const outcome of ['confirmed', 'refused', 'lost', 'navigation']) {
  test('calendar protects a subsequent activation after a ' + outcome + ' date change', async () => {
    const s = setup();
    const { date } = s.context.FM;
    date.openId = 'card';
    s.button.getAttribute = () => null;
    s.button.matches = () => false;
    s.panel.contains = element => element === s.field;
    s.field.matches = () => false;
    const pick = date.pick('card', '18/08/2026');
    date.close('card');
    date.pick('card', '19/08/2026');
    date.fetchMonth('card', 2026, 9);
    const activation = s.core.command('/activate?id=card', () => {});
    assert.equal(s.calls.length, 1);
    assert.match(s.calls[0].url, /^\/date\/set/);
    if (outcome === 'navigation') {
      s.context.FMTOKEN = '43';
      date.teardown();
    }
    if (outcome === 'lost') s.calls[0].reject(new Error('Lost response'));
    else s.calls[0].reply(outcome === 'refused' ? 'That date is not available.' : 'Set to 18/8/2026');
    await pick;
    assert.equal(date.committing, null);
    assert.equal(date.picking, false);
    assert.equal(date.openId, outcome === 'refused' ? 'card' : null);
    if (outcome === 'confirmed') {
      assert.match(s.calls[1].url, /^\/activate/);
      s.calls[1].reply('OK');
    } else {
      assert.equal(s.calls.length, 1);
    }
    await activation;
  });
}

for (const scenario of ['typing', 'enter', 'cancel', 'blur', 'navigation', 'refusal']) {
  test('preparing a search during typing handles ' + scenario, async () => {
    const s = setup({card: false, change: false});
    const { search } = s.context.FM;
    const input = s.field;
    s.core.dd = null;
    input.tagName = 'INPUT';
    input.hasAttribute = key => key === 'data-sdd';
    input.removeAttribute = () => {};
    input.value = 'L';
    const timers = new Map();
    s.context.setTimeout = (callback, ms) => {
      if (ms !== 300) return setTimeout(callback, ms);
      timers.set(callback, callback);
      return callback;
    };
    s.context.clearTimeout = timer => {
      if (!timers.delete(timer)) clearTimeout(timer);
    };
    search.onInput(input);
    await Promise.resolve();
    assert.match(s.calls[0].url, /^\/searchdropdown\/open/);
    assert.equal(s.calls.length, 1);
    if (scenario === 'typing') {
      input.value = 'Lisboa';
      search.onInput(input);
    } else if (scenario === 'enter') {
      search.commit(input);
    } else if (scenario === 'cancel' || scenario === 'blur') {
      if (scenario === 'blur') s.document.activeElement = s.button;
      search.cancel(input);
    } else if (scenario === 'navigation') {
      s.context.FMTOKEN = '43';
      search.abandon();
      s.core.dd = null;
    }
    s.calls[0].reply(scenario === 'refusal' ? 'Unavailable' : '');
    await new Promise(setImmediate);
    if (scenario === 'typing') {
      assert.equal(s.calls.length, 1);
      assert.equal(timers.size, 1);
      [...timers.values()][0]();
      await Promise.resolve();
    }
    if (scenario === 'typing' || scenario === 'enter') {
      assert.equal(s.calls.length, 2);
      assert.match(s.calls[1].url, new RegExp('/searchdropdown/filter\\?q=' + input.value));
      s.calls[1].reply('No results for ' + input.value + '.');
    } else if (scenario !== 'navigation') {
      assert.equal(s.calls.length, 2);
      assert.match(s.calls[1].url, /^\/searchdropdown\/close/);
      s.calls[1].reply('Search closed.');
    }
    await search.tail;
    assert.equal(timers.size, 0);
    if (scenario !== 'typing' && scenario !== 'enter') {
      assert.equal(search.session, null);
      assert.equal(s.core.dd, null);
    }
    assert.equal(s.calls.filter(call => call.url.includes('/open')).length, 1);
  });
}

for (const situation of ['repeat', 'lost', 'screen change']) {
  test('search cancellation dispatches no duplicate or obsolete close for ' + situation, async () => {
    const s = setup({ card: false, change: false });
    const { search } = s.context.FM;
    const input = s.field;
    input.tagName = 'INPUT';
    input.hasAttribute = name => name === 'data-sdd';
    input.removeAttribute = () => {};
    input.matches = () => false;
    search.session = { input, owner: '42' };
    search.cancel(input);
    await new Promise(setImmediate);
    if (situation === 'repeat') search.cancel(input);
    if (situation === 'screen change') {
      s.context.FMTOKEN = '43';
      s.core.abandonInteractionForScreenChange();
      s.core.dd = 'new-owner';
    }
    if (situation === 'repeat') s.calls[0].reply('Search closed.');
    else s.calls[0].reject(new Error('Lost close response'));
    await new Promise(setImmediate);
    for (const call of s.calls.slice(1)) call.reply('Search closed.');
    await search.tail;
    assert.equal(s.calls.filter(call => call.url.startsWith('/searchdropdown/close')).length, 1);
    assert.equal(s.core.dd, situation === 'screen change' ? 'new-owner' : null);
    assert.equal(s.refreshes.length, situation === 'screen change' ? 0 : 1);
  });
}

test('Enter and Down reuse a pending filter and highlight the first result', async () => {
  const s = setup({ card: false, change: false });
  const { search } = s.context.FM;
  const input = s.field;
  input.value = 'Porto';
  input.removeAttribute = () => {};
  search.session = {input, owner: '42'};
  const option = {classList: {add() {}, remove() {}}};
  const list = {querySelectorAll: () => list.innerHTML ? [option] : []};
  search.listbox = () => list;
  const pending = search.run(input, input.value, false);
  await Promise.resolve();
  search.move(input, 1);
  search.commit(input);
  assert.equal(s.calls.length, 1);
  assert.match(s.calls[0].url, /^\/searchdropdown\/filter/);
  s.calls[0].reply('<li role="option">Porto</li>');
  await pending;
  assert.equal(input.getAttribute('aria-activedescendant'), 'picker-lb-o0');
  assert.equal(search.filtering, null);
  assert.equal(s.calls.length, 1);
});

for (const outcome of ['success', 'refusal', 'lost', 'navigation']) {
  test('editable selection and subsequent activation with ' + outcome, async () => {
    const s = setup({ card: false, change: false });
    const { search } = s.context.FM;
    const input = s.field;
    const attributes = new Map([['data-sdd', '1'], ['data-search-query', 'Port']]);
    Object.assign(input, {
      tagName: 'INPUT', value: 'Port', matches: () => false,
      hasAttribute: key => attributes.has(key),
      getAttribute: key => attributes.get(key),
      setAttribute: (key, value) => attributes.set(key, value),
      removeAttribute: key => attributes.delete(key)
    });
    search.activeIndex = () => 0;
    const pending = search.commit(input);
    await Promise.resolve();
    assert.equal(input.readOnly, true);
    search.commit(input);
    search.cancel(input);
    s.document.activeElement = s.button;
    s.button.getAttribute = () => null;
    const activation = s.core.requestText('/activate?id=card');
    assert.equal(s.calls.length, 1);
    if (outcome === 'navigation') {
      s.context.FMTOKEN = '43';
      search.abandon();
    }
    if (outcome === 'lost') {
      s.calls[0].reject(new Error('Lost response'));
      await new Promise(resolve => setImmediate(resolve));
      assert.match(s.calls[1].url, /^\/searchdropdown\/close/);
      s.calls[1].reply('Search closed.');
    } else {
      s.calls[0].reply(outcome === 'refusal' ? 'Unconfirmed' : 'Porto selected');
    }
    await pending;
    assert.equal(input.readOnly, false);
    assert.equal(search.committing, null);
    assert.equal(s.document.activeElement, s.button);
    assert.equal(s.calls.filter(c => c.url.startsWith('/searchdropdown/select')).length, 1);
    assert.equal(input.value, outcome === 'success' ? 'Porto' : 'Port');
    if (outcome === 'success') {
      assert.match(s.calls[1].url, /^\/activate/);
      s.calls[1].reply('OK');
    } else {
      assert.ok(!s.calls.some(c => c.url.startsWith('/activate')));
      assert.ok(!s.speech.includes('Porto selected'));
    }
    await activation;
  });
}

test('a Portal card swap restores its rebuilt selector only while it owns focus', async () => {
  for (const moved of [false, true]) {
    const s = setup({ card: false, change: false });
    s.field.setAttribute('data-card-options', '1');
    const replacement = { ...s.field };
    s.dropdown.teardown = () => {
      if (s.document.activeElement === s.field) s.document.activeElement = null;
      s.document.getElementById = id => id === replacement.id ? replacement : null;
    };
    s.dropdown.resolve(s.field);
    const commit = s.dropdown.committing.promise;
    if (moved) s.button.focus();
    s.calls[0].reply('Base de Dados selected');
    await commit;
    assert.equal(s.field.getAttribute('data-orig'), 'Base de Dados');
    assert.equal(s.document.activeElement, moved ? s.button : replacement);
    assert.equal(s.refreshes.length, 1);
  }
});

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

test('returning to the same match screen cannot revive a queued confirmation', async () => {
  const s = setup({card:false});
  s.dropdown.resolve(s.field);
  const after = s.core.requestText('/activate?id=confirm');
  s.core.abandonInteractionForScreenChange();
  s.context.FMTOKEN = '99';
  s.core.screenEventRevision++;
  s.context.FMTOKEN = '42';
  s.core.screenEventRevision++;
  s.calls[0].reply('Replacement selected');
  await new Promise(setImmediate);
  if (s.calls[1]) s.calls[1].reply('Unexpected confirmation');
  assert.equal(s.calls.length, 1);
  assert.match(await after, /screen changed/);
});

for (const followUp of ['/activate?id=confirm', '/matchchord?digit=p&taps=1']) {
  test('an HTTP-only round trip invalidates queued ' + followUp, async () => {
    const s = setup({card:false});
    s.dropdown.resolve(s.field);
    const after = s.core.requestText(followUp);
    s.context.FMTOKEN = '99';
    s.core.bodyVisit++;
    s.context.FMTOKEN = '42';
    s.core.bodyVisit++;
    s.calls[0].reply('Replacement selected');
    await new Promise(setImmediate);
    if (s.calls[1]) s.calls[1].reply('Unexpected command');
    assert.equal(s.calls.length, 1);
    assert.match(await after, /screen changed/);
    assert.deepEqual(s.speech, []);
    assert.deepEqual(s.refreshes, []);
  });
}

test('a dropped selection cannot authorize playback before the new body arrives', async () => {
  const s = setup({card:false});
  s.dropdown.resolve(s.field);
  const after = s.core.requestText('/matchchord?digit=p&taps=1');
  s.core.abandonInteractionForScreenChange();
  s.calls[0].reply('Replacement selected');
  await new Promise(setImmediate);
  if (s.calls[1]) s.calls[1].reply('Unexpected playback');
  assert.equal(s.calls.length, 1);
  assert.match(await after, /could not be confirmed/);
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
  assert.equal(s.refreshes.length, 0);
  s.calls[1].reply('<p>Role</p>');
  await new Promise(setImmediate);
  assert.equal(s.calls[1].url, '/player/panel?id=card&screen=42');
  assert.equal(s.panel.innerHTML, '<p>Role</p>');
  assert.equal(s.document.activeElement, s.button);
  assert.equal(s.core.dd, 'card');
});

test('an old role response cannot reopen a reused card or steal focus after navigation', async () => {
  const s = setup({ change: false });
  s.dropdown.resolve(s.field);
  const commit = s.dropdown.committing.promise;
  s.calls[0].reply('Role selected');
  await commit;
  s.context.FMTOKEN = '43';
  s.core.abandonInteractionForScreenChange();
  const nextPanel = { innerHTML: '' };
  const nextButton = { ...s.button };
  s.document.getElementById = id => id === 'card' ? nextButton : nextPanel;
  const focus = s.document.activeElement = { id: 'new-screen' };
  s.calls[1].reply('<p>Old role</p>');
  await new Promise(setImmediate);
  assert.equal(nextPanel.innerHTML, '');
  assert.equal(s.document.activeElement, focus);
  assert.equal(s.core.dd, null);
  assert.equal(s.core.player, null);
  assert.equal(s.calls.length, 2);
});

test('a late role response cannot undo a completed Escape', async () => {
  const s = setup({ change: false });
  s.dropdown.resolve(s.field);
  const commit = s.dropdown.committing.promise;
  s.calls[0].reply('Role selected');
  await commit;
  s.refresh();
  assert.equal(s.core.ddpend, true);
  const escape = { target: s.field, code: 'Escape', preventDefault() {} };
  assert.equal(s.player.key(escape), true);
  assert.equal(s.dropdown.pending, null);
  s.calls[2].reply('');
  await new Promise(setImmediate);
  assert.equal(s.refreshes.length, 1);
  s.calls[1].reply('<p>Old role</p>');
  await new Promise(setImmediate);
  assert.equal(s.panel.innerHTML, '');
  assert.equal(s.core.player, null);
  assert.equal(s.core.dd, null);
  assert.equal(s.calls.length, 3);
});

for (const close of ['collapse','cancel','switch']) {
  test('a delayed ' + close + ' cannot change a replacement screen with a reused player id', async () => {
    const s = setup();
    if (close === 'collapse') s.player.collapse('card');
    if (close === 'cancel') s.dropdown.cancel(true);
    if (close === 'switch') s.player.toggle('card2');
    assert.equal(s.calls.length, 1);
    s.core.abandonInteractionForScreenChange();
    s.context.FMTOKEN = '43';
    s.core.dd = s.core.player = 'card';
    s.panel.innerHTML = '<p>New options</p>';
    const focus = s.document.activeElement = { id: 'next' };
    s.calls[0].reply('');
    await new Promise(setImmediate);
    assert.equal(s.panel.innerHTML, '<p>New options</p>');
    assert.equal(s.document.activeElement, focus);
    assert.equal(s.core.dd, 'card');
    assert.equal(s.core.player, 'card');
    assert.equal(s.calls.length, 1);
  });
}

test('a completed close cannot steal focus after the user tabs away', async () => {
  const s = setup();
  s.player.collapse('card');
  const focus = s.document.activeElement = { id: 'next' };
  s.calls[0].reply('');
  await new Promise(setImmediate);
  assert.equal(s.panel.innerHTML, '');
  assert.equal(s.document.activeElement, focus);
});

test('reopening the same player menu waits for its close', async () => {
  const s = setup();
  s.button.matches = () => true;
  s.button.focus();
  s.player.collapse('card');
  s.player.toggle('card');
  assert.equal(s.calls.length, 1);
  s.calls[0].reply('Dropdown closed.');
  await new Promise(setImmediate);
  assert.equal(s.calls[1].url, '/player/panel?id=card&screen=42');
  s.calls[1].reply('<p>New menu</p>');
  await new Promise(setImmediate);
  assert.equal(s.panel.innerHTML, '<p>New menu</p>');
  assert.equal(s.core.player, 'card');
  assert.equal(s.core.dd, 'card');
});

test('a lost role panel response announces uncertainty and recovers without replaying the role', async () => {
  const s = setup({ change: false });
  s.dropdown.resolve(s.field);
  const commit = s.dropdown.committing.promise;
  s.calls[0].reply('Role selected');
  await commit;
  s.calls[1].reject(new Error('Lost reply'));
  await new Promise(setImmediate);
  assert.deepEqual(s.speech, ['Role selected', 'The player menu could not be confirmed.']);
  assert.equal(s.core.player, null);
  assert.equal(s.core.dd, null);
  assert.equal(s.panel.innerHTML, '');
  assert.equal(s.document.activeElement, s.button);
  assert.equal(s.calls[2].url, '/dropdown/close?id=card');
  s.calls[2].reply('');
  await new Promise(setImmediate);
  assert.equal(s.refreshes.length, 1);
  assert.equal(s.calls.length, 3);
});

test('a stale failure leaves the new screen alone and sends no close command', async () => {
  const s = setup({ change: false });
  s.dropdown.resolve(s.field);
  const commit = s.dropdown.committing.promise;
  s.calls[0].reply('Role selected');
  await commit;
  s.context.FMTOKEN = '43';
  s.core.abandonInteractionForScreenChange();
  s.calls[1].reject(new Error('Lost reply'));
  await new Promise(setImmediate);
  assert.deepEqual(s.speech, ['Role selected']);
  assert.equal(s.calls.length, 2);
  assert.equal(s.refreshes.length, 0);
});

for (const change of ['same-screen', 'new-screen', 'abandoned-before-token-change']) {
  test('a player panel deferred behind a body read respects ' + change, async () => {
    const s = setup();
    s.core.dd = s.core.player = null;
    s.core.refreshing = true;
    let finish;
    s.core.bodyRequest = new Promise(resolve => { finish = resolve; });
    s.player.toggle('card');
    assert.equal(s.calls.length, 0);
    if (change !== 'same-screen') s.core.abandonInteractionForScreenChange();
    if (change === 'new-screen') s.context.FMTOKEN = '43';
    if (change === 'same-screen') s.context.FMTOKEN = '42\x1Fnames:1';
    s.core.refreshing = false;
    finish();
    await new Promise(setImmediate);
    if (change === 'same-screen') {
      assert.equal(s.calls.length, 1);
      s.calls[0].reply('<p>Menu</p>');
      await new Promise(setImmediate);
      assert.equal(s.core.dd, 'card');
    } else {
      for (const call of s.calls) call.reply('<p>Old menu</p>');
      assert.equal(s.calls.length, 0);
      assert.equal(s.core.dd, null);
    }
  });
}

for (const outcome of ['refused', 'lost', 'escape']) {
  test('a deferred screen refresh resumes after dropdown ' + outcome, async () => {
    const s = setup({ card: false, change: false });
    s.core.dd = null;
    s.field.tagName = 'SELECT';
    s.field.hasAttribute = name => name === 'data-dd';
    s.dropdown.load(s.field, []);
    s.refresh();
    assert.equal(s.core.ddpend, true);
    if (outcome === 'escape') s.dropdown.buffer('Escape');
    if (outcome === 'lost') s.calls[0].reject(new Error('Disconnected'));
    else s.calls[0].reply(outcome === 'escape' ? '<select></select>' : 'Unavailable');
    await new Promise(setImmediate);
    if (s.calls[1]) {
      assert.equal(s.calls[1].url, '/dropdown/close?id=picker');
      s.calls[1].reply('Dropdown closed.');
      await new Promise(setImmediate);
    }
    assert.equal(s.dropdown.pending, null);
    assert.equal(s.core.dd, null);
    assert.equal(s.core.ddpend, false);
    assert.equal(s.refreshes.length, 1);
    assert.equal(s.calls.length, outcome === 'refused' ? 1 : 2);
  });
}

test('a successful dropdown opening keeps the refresh deferred while browsing', async () => {
  const s = setup({ card: false, change: false });
  s.core.dd = null;
  s.field.tagName = 'SELECT';
  s.field.hasAttribute = name => name === 'data-dd';
  s.field.options[0].text = 'Original';
  s.dropdown.load(s.field, []);
  s.refresh();
  s.calls[0].reply('<select><option>Original</option></select>');
  await new Promise(setImmediate);
  assert.equal(s.core.dd, 'picker');
  assert.equal(s.core.ddpend, true);
  assert.equal(s.refreshes.length, 0);
  assert.equal(s.document.activeElement, s.field);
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
  assert.equal(s.calls[0].url, '/player/panel?id=card&screen=42');
  assert.equal(s.dropdown.pending, null);
  assert.equal(s.core.dd, 'card');
  assert.equal(s.panel.innerHTML, '<p>Menu</p>');
});

test('a delayed player request carries its original screen through transport', async () => {
  const s = setup();
  s.core.dd = s.core.player = null;
  s.context.FMTOKEN = 'match#binding:1\x1Fnames:3';
  s.player.toggle('card');
  s.context.FMTOKEN = 'match#binding:2';
  s.core.abandonInteractionForScreenChange();
  const request = new URL(s.calls[0].url, 'http://localhost');
  s.calls[0].reply('The screen changed before the action could run.');
  await new Promise(setImmediate);
  assert.equal(request.searchParams.get('screen'), 'match#binding:1\x1Fnames:3');
  assert.equal(s.calls.length, 1);
  assert.equal(s.core.dd, null);
  assert.deepEqual(s.speech, []);
});

for (const path of ['return', 'collapse', 'cancel']) {
  test('a new player session works after a lost selection and ' + path, async () => {
    const s = setup();
    s.dropdown.resolve(s.field);
    const commit = s.dropdown.committing.promise;
    s.calls[0].reject(new Error('Lost reply'));
    await commit;
    s.dropdown.resolve(s.field);
    assert.equal(s.calls.length, 1);
    if (path === 'return') {
      s.core.abandonInteractionForScreenChange();
      s.core.screenEventRevision += 2;
    } else {
      s.button.focus();
      if (path === 'collapse') s.player.collapse('card');
      else s.dropdown.cancel(true);
      assert.equal(s.calls[1].url, '/dropdown/close?id=card');
      s.calls[1].reply('Dropdown closed.');
      await new Promise(setImmediate);
      assert.equal(s.refreshes.length, 1);
    }
    const opened = s.calls.length;
    s.button.focus();
    s.player.open('card');
    s.calls[opened].reply('<p>New options</p>');
    await new Promise(setImmediate);
    assert.equal(s.core.dd, 'card');
    assert.equal(s.dropdown.uncertainOwner, null);
    const next = { ...s.field };
    s.document.activeElement = next;
    s.dropdown.resolve(next);
    assert.equal(s.calls.length, opened + 2);
    const selection = s.dropdown.committing.promise;
    s.calls[opened + 1].reply('Replacement selected');
    await selection;
    assert.equal(s.speech.at(-1), 'Replacement selected');
  });
}

test('a lost player selection prevents another action on the same menu', async () => {
  const s = setup();
  s.dropdown.resolve(s.field);
  const commit = s.dropdown.committing.promise;
  s.calls[0].reject(new Error('Lost reply'));
  await commit;
  const leaf = s.player.select(0);
  const other = s.player.subload(s.field, []);
  const sent = s.calls.length;
  for (const call of s.calls.slice(1)) call.reply('Menu unavailable');
  await Promise.all([leaf, other]);
  assert.equal(sent, 1);
  assert.equal(s.core.dd, 'card');
  assert.equal(s.dropdown.uncertainOwner, 'card');
});

for (const card of [true, false]) {
  for (const outcome of ['played', 'refused', 'unavailable', 'changed-visit']) {
    test('a queued playback settles the player view after ' + outcome + ' on ' + (card ? 'card' : 'table'), async () => {
      const s = setup({ card });
      s.dropdown.resolve(s.field);
      const selection = s.dropdown.committing.promise;
      const playback = s.core.requestText('/matchchord?digit=p&taps=1');
      s.calls[0].reply(outcome === 'refused' ? 'The player change could not be confirmed.' : 'Replacement selected');
      await selection;
      assert.equal(s.calls.length, outcome === 'refused' ? 1 : 2);
      assert.equal(s.core.dd, null);
      assert.equal(s.core.player, null);
      if (outcome !== 'refused') {
        assert.equal(s.refreshes.length, 0, 'no body read may overtake the queued command');
        if (outcome === 'changed-visit') s.core.screenEventRevision++;
        s.calls[1].reply(outcome === 'unavailable' ? 'play pause unavailable' : 'resuming');
      }
      const reply = await playback;
      assert.equal(s.calls.filter(call => call.url.startsWith('/dropdown/select')).length, 1);
      if (outcome === 'refused') assert.match(reply, /could not be confirmed/);
      assert.equal(s.refreshes.length, outcome === 'changed-visit' ? 0 : 1);
    });
  }
}

for (const [outcome, message] of [['played', 'resuming'], ['unavailable', 'play pause unavailable'], ['refused', 'The player change could not be confirmed.'], ['navigation', ''], ['lost', '']]) {
  test('Alt+P leaves one authoritative read after a queued substitution and ' + outcome, async () => {
    const s = setup();
    s.button.matches = () => false;
    const start = source.indexOf('FM.matchchord = {');
    const end = source.indexOf('\n};', start);
    vm.runInContext(source.slice(start, end + 3), s.context);
    s.dropdown.resolve(s.field);
    const selection = s.dropdown.committing.promise;
    const key = { altKey: true, code: 'KeyP', preventDefault() {} };
    assert.equal(s.context.FM.matchchord.key(key), true);
    assert.equal(s.calls.length, 1);
    s.calls[0].reply(outcome === 'refused' ? message : 'Replacement selected');
    await selection;
    if (outcome !== 'refused') {
      assert.equal(s.refreshes.length, 0);
      assert.equal(s.calls[1].url, '/matchchord?digit=p&taps=1');
      if (outcome === 'lost') s.calls[1].reject(new Error('lost response'));
      else s.calls[1].reply(message);
    }
    await new Promise(setImmediate);
    assert.equal(s.refreshes.length, 1);
    assert.equal(s.calls.length, outcome === 'refused' ? 1 : 2);
    if (outcome === 'played' || outcome === 'unavailable') assert.equal(s.speech.at(-1), message);
  });
}
