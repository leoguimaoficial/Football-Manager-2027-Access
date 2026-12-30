const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../../FM27Access.Plugin/Server/app.js'), 'utf8');

function start(AudioContext, matchAudio = true) {
  const logs = [], streams = [], listeners = [], events = new Map();
  const context = vm.createContext({
    window: {AudioContext}, FM_CAPABILITIES: {matchAudio},
    FM: {msgview: {}},
    document: {getElementById: () => null,
      addEventListener: (name, callback) => { listeners.push(name); events.set(name, callback); }},
    EventSource: class {
      constructor(url) { streams.push(url); }
      addEventListener(name, callback) { events.set(name, callback); }
    },
    fetch: async () => ({ok: true, arrayBuffer: async () => new ArrayBuffer(0)})
  });
  for (const name of ['core', 'soundsettings', 'audio', 'soundcues', 'sim']) {
    const offset = source.indexOf('FM.' + name + ' = {');
    const end = source.indexOf('\n};', offset);
    assert.ok(offset >= 0 && end > offset);
    vm.runInContext(source.slice(offset, end + 3), context);
  }
  Object.assign(context.FM.core, {clog: text => logs.push(text), requestText: async () => '{}'});
  const init = source.indexOf("if (typeof FM_CAPABILITIES === 'undefined' || FM_CAPABILITIES.matchAudio");
  const end = source.indexOf('// EventSource auto-reconnects if the stream drops;', init);
  assert.ok(init >= 0 && end > init);
  const metronomes = source.indexOf('FM.tick = {');
  vm.runInContext(source.slice(metronomes, source.indexOf('// --- FM.ff:', metronomes)), context);
  const ff = source.indexOf('FM.ff = {');
  vm.runInContext(source.slice(ff, source.indexOf('\n};', ff) + 3), context);
  vm.runInContext(source.slice(source.indexOf('FM.cue = FM.metronome('), end), context);
  return { audio: context.FM.audio, streams, logs, listeners, context, events };
}

test('the local screen stream starts even when creating an audio device fails', () => {
  const result = start(class { constructor() { throw new Error('Device unavailable'); } });
  assert.deepEqual(result.streams, ['/events']);
  assert.equal(result.audio.ctx, null);
  assert.equal(result.logs.length, 1);
  assert.match(result.logs[0], /Device unavailable/);
});

test('disabled match audio never opens a device', () => {
  const result = start(class { constructor() { assert.fail('Unexpected device'); } }, false);
  assert.deepEqual(result.streams, ['/events']);
  assert.equal(result.audio.ctx, null);
  assert.deepEqual(result.logs, []);
});

test('a routing failure releases a partially created context and keeps screen updates', () => {
  let closed = 0;
  const result = start(class {
    createGain() { throw new Error('Gain node unavailable'); }
    async close() { closed++; }
  });
  assert.equal(closed, 1);
  assert.equal(result.audio.ctx, null);
  assert.deepEqual(result.streams, ['/events']);
  assert.deepEqual(result.listeners, []);
  assert.match(result.logs[0], /Gain node unavailable/);
});

test('an available device retains cue routing and gesture listeners', async () => {
  const devices = [];
  const result = start(class {
    constructor() { this.state = 'running'; devices.push(this); }
    createGain() { return {connect() {}, gain: {setTargetAtTime() {}}}; }
    createStereoPanner() { return {connect() {}}; }
    async decodeAudioData() { return {}; }
  });
  await new Promise(setImmediate);
  assert.equal(result.audio.ctx, devices[0]);
  assert.deepEqual(result.listeners, ['keydown', 'pointerdown']);
  assert.deepEqual(result.streams, ['/events']);
  assert.ok(result.audio.buffers.goalfor);
  assert.ok(result.audio.buffers.goalagainst);
  assert.ok(result.audio.buffers.replaystart);
});

test('rejected resume reports the failure once and a subsequent gesture can resume', async () => {
  let resumeCount = 0;
  const result = start(class {
    state = 'suspended';
    createGain() { return {connect() {}, gain: {setTargetAtTime() {}}}; }
    async decodeAudioData() { return {}; }
    async resume() {
      resumeCount++;
      if (resumeCount === 1) throw new Error('Output unavailable');
      this.state = 'running';
    }
  });
  result.events.get('keydown')();
  result.events.get('pointerdown')();
  await new Promise(setImmediate);
  assert.equal(resumeCount, 1);
  assert.equal(result.logs.filter(text => text.includes('Output unavailable')).length, 1);
  result.events.get('keydown')();
  await new Promise(setImmediate);
  assert.equal(result.audio.ctx.state, 'running');
  assert.equal(resumeCount, 2);
  assert.deepEqual(result.streams, ['/events']);
});

test('reconnecting after a missed stop clears sustained cues without replaying them', async () => {
  const active = new Set();
  const result = start(class {
    state = 'running';
    createGain() { return {connect() {}, gain: {setTargetAtTime() {}}}; }
    async decodeAudioData() { return {}; }
    createBufferSource() {
      return {connect() {}, disconnect() {}, start() { active.add(this); }, stop() { active.delete(this); }};
    }
  });
  await new Promise(setImmediate);
  const { FM } = result.context;
  result.events.get('open')();
  FM.contested.set('on');
  FM.air.set('on');
  assert.equal(active.size, 2);
  result.events.get('open')();
  assert.equal(active.size, 0);
  FM.contested.set('on');
  FM.contested.set('on');
  assert.equal(active.size, 1);
  FM.contested.set('off');
  assert.equal(active.size, 0);
});

test('a disconnected stream stops fast-forward and discards pending match sounds', async () => {
  const active = new Set();
  const result = start(class {
    state = 'running';
    createGain() { return {connect() {}, gain: {cancelScheduledValues() {}, setTargetAtTime() {}}}; }
    async decodeAudioData() { return {}; }
    createBufferSource() {
      return {connect() {}, disconnect() {}, start() { active.add(this); }, stop() { active.delete(this); }};
    }
  });
  await new Promise(setImmediate);
  const { FM } = result.context;
  FM.contested.set('on');
  FM.ff.set('on');
  assert.equal(active.size, 2);
  result.events.get('error')();
  assert.equal(active.size, 0);
  assert.equal(FM.ff.active, false);
  assert.equal(FM.ff.src, null);
  result.events.get('error')();
  result.events.get('open')();
  FM.ff.set('on');
  assert.equal(active.size, 1);
  FM.ff.set('off');
  assert.equal(FM.ff.src.loop, false);
  assert.equal(active.size, 1);
});

test('a fresh stream starts with neutral positioning until its own readings arrive', async () => {
  const result = start(class {
    state = 'running';
    currentTime = 2;
    createStereoPanner() {
      return {connect() {}, pan: {setTargetAtTime(value) { this.value = value; }}};
    }
    createGain() { return {connect() {}, gain: {setTargetAtTime() {}}}; }
    async decodeAudioData() { return {}; }
  });
  await new Promise(setImmediate);
  const { FM } = result.context;
  const floor = FM.air.gain;
  FM.tick.setDist(1);
  FM.audio.setPan(0.9);
  FM.air.level(1);
  assert.ok(FM.tick.ms() < FM.tick.BASE);
  assert.ok(FM.air.gain > floor);
  result.events.get('error')();
  result.events.get('open')();
  assert.equal(FM.tick.ms(), FM.tick.BASE);
  assert.equal(FM.audio.panner.pan.value, 0);
  assert.equal(FM.air.gain, floor);
  FM.tick.setDist(1);
  FM.audio.setPan(-0.5);
  FM.air.level(1);
  assert.equal(FM.audio.panner.pan.value, -0.5);
  assert.ok(FM.tick.ms() < FM.tick.BASE);
  assert.ok(FM.air.gain > floor);
});

test('late audio decoding starts only the still-active sustained cues', async () => {
  const sources = [], decoders = [];
  const result = start(class {
    state = 'running';
    createGain() { return {connect() {}, gain: {cancelScheduledValues() {}, setTargetAtTime() {}}}; }
    decodeAudioData() { return new Promise(resolve => decoders.push(resolve)); }
    createBufferSource() {
      return {connect() {}, disconnect() {}, start() { sources.push(this); }, stop() {}};
    }
  });
  const { FM } = result.context;
  FM.air.set('on');
  FM.air.set('off');
  FM.contested.set('on');
  FM.ff.set('on');
  await new Promise(setImmediate);
  assert.ok(decoders.length > 0);
  for (const resolve of decoders) resolve({});
  await new Promise(setImmediate);
  assert.equal(sources.length, 2);
  assert.equal(FM.contested.src.buffer, FM.audio.buffers.contested);
  assert.equal(FM.ff.src.buffer, FM.audio.buffers.fastforwarding);
  assert.equal(FM.air.src, null);
});

async function delayedBeds(loadSettings = false) {
  const decoders = [], starts = [];
  const result = start(class {
    state = 'running';
    currentTime = 1;
    createGain() {
      return {connect() {}, gain: {setTargetAtTime(value) { this.value = value; }}};
    }
    decodeAudioData() { return new Promise(resolve => decoders.push(resolve)); }
    createBufferSource() {
      return {connect() {}, start(time) { starts.push(time); }};
    }
  });
  const { FM } = result.context;
  await new Promise(setImmediate);
  let load, resolveSettings;
  if (loadSettings) {
    FM.core.requestText = () => new Promise(resolve => { resolveSettings = resolve; });
    load = FM.soundsettings.load();
  } else {
    FM.soundsettings.wingdrones = true;
    FM.soundsettings.pressureon = true;
  }
  FM.drone.set(-0.5);
  FM.drone.set(0.8);
  FM.pressure.level(0.2);
  FM.pressure.level(0.9);
  assert.equal(starts.length, 0);
  return {FM, decoders, starts, load, resolveSettings, events:result.events};
}

for (const kind of ['drone','pressure']) {
  test('a failed ' + kind + ' startup releases partial sources before the next reading', async () => {
    const active = new Set();
    let attempts = 0;
    const result = start(class {
      state = 'running';
      currentTime = 10;
      createGain() {
        return {connect() {}, disconnect() {}, gain: {setTargetAtTime() {}}};
      }
      async decodeAudioData() { return {}; }
      createBufferSource() {
        return {connect() {}, disconnect() {}, stop() { active.delete(this); }, start() {
          if (++attempts === 2) throw new Error('Interrupted source');
          active.add(this);
        }};
      }
    });
    await new Promise(setImmediate);
    const {FM} = result.context;
    FM.soundsettings.wingdrones = true;
    FM.soundsettings.pressureon = true;
    const signal = () => kind === 'drone' ? FM.drone.set(-0.7) : FM.pressure.level(0.9);
    let failed = false;
    try { signal(); } catch (_) { failed = true; }
    const retained = active.size;
    signal();
    assert.deepEqual({failed, retained, active: active.size, running: FM[kind].started},
      {failed:false, retained:0, active:kind === 'drone' ? 2 : 3, running:true});
    assert.equal(result.logs.filter(x => x.includes('Interrupted source')).length, 1);
  });
}

test('a failed audio cleanup cannot block screen events or retain partial graph nodes', () => {
  const result = start(class {
    createGain() { return {connect() {}}; }
    createStereoPanner() { throw Error('No routing'); }
    close() { throw Error('Cleanup unavailable'); }
  });
  assert.deepEqual(result.streams, ['/events']);
  assert.equal(result.audio.master, null);
  assert.equal(result.audio.ctx, null);
  assert.equal(result.logs.filter(x => x.includes('Cleanup unavailable')).length, 1);
});

test('repeated failed bed setup leaves no sources and reports once per failure episode', async () => {
  const active = new Set();
  let attempts = 0, failing = true;
  const result = start(class {
    state = 'running';
    currentTime = 10;
    createGain() { return {connect() {}, disconnect() {}, gain: {setTargetAtTime() {}}}; }
    async decodeAudioData() { return {}; }
    createBufferSource() {
      return {
        connect() {}, disconnect() {}, stop() { active.delete(this); },
        start() {
          if (++attempts % 2 === 0 && failing) throw Error('Unavailable stem');
          active.add(this);
        }
      };
    }
  });
  await new Promise(setImmediate);
  const {FM} = result.context;
  FM.soundsettings.pressureon = true;
  for (let i = 0; i < 1000; i++) {
    FM.pressure.level(0.8);
    assert.equal(active.size, 0);
    assert.equal(FM.pressure.started, false);
  }
  assert.equal(result.logs.filter(text => text.includes('Unavailable stem')).length, 1);
  result.events.get('error')();
  assert.equal(FM.pressure.pending, null);
  failing = false;
  FM.pressure.level(0.9);
  assert.equal(active.size, 3);
  assert.equal(FM.pressure.stage, 3);
  assert.equal(FM.audio.failedStarts.size, 0);
});

test('a fresh event stream discards the previous stream’s pending levels', async () => {
  const {events, decoders, starts} = await delayedBeds();
  events.get('open')();
  for (const resolve of decoders) resolve({});
  await new Promise(setImmediate);
  assert.equal(starts.length, 0);
});

test('malformed switches cannot enable a pending audio bed', async () => {
  const {FM, decoders, starts, load, resolveSettings} = await delayedBeds(true);
  resolveSettings('{"wingdrones":"false","pressureon":"false","master":1e999}');
  await load;
  for (const resolve of decoders) resolve({});
  await new Promise(setImmediate);
  assert.equal(FM.soundsettings.wingdrones, false);
  assert.equal(FM.soundsettings.pressureon, false);
  assert.equal(starts.length, 0);
  assert.equal(FM.soundsettings.levels.master, 100);
});

test('inherited object keys cannot start a cue, sound effect or replay', async () => {
  const result = start(class {
    state = 'running';
    createGain() { return {connect() {}, gain: {setTargetAtTime() {}}}; }
    async decodeAudioData() { return {}; }
    createBufferSource() { throw Error('Unknown sound reached the audio graph'); }
  });
  await new Promise(setImmediate);
  const {FM} = result.context;
  result.context.setTimeout = () => 1;
  result.context.clearTimeout = () => {};
  for (const key of ['constructor', '__proto__', 'toString']) {
    FM.cue.set(key);
    assert.equal(FM.cue.timer, null);
    FM.audio.play(key);
    FM.audio.playDirect(key);
  }
});

test('unknown sound names cannot reach the audio graph', async () => {
  const result = start(class {
    state = 'running';
    createGain() { return {connect() {}, gain: {setTargetAtTime() {}}}; }
    async decodeAudioData() { return {}; }
    createBufferSource() { throw Error('Unknown sound reached the audio graph'); }
  });
  await new Promise(setImmediate);
  result.audio.play('constructor');
  result.audio.playDirect('toString');
});

test('a late settings read also restores the first active levels', async () => {
  const {FM, decoders, starts, load, resolveSettings} = await delayedBeds(true);
  for (const resolve of decoders) resolve({});
  await new Promise(setImmediate);
  assert.equal(starts.length, 0);
  resolveSettings('{"wingdrones":true,"pressureon":true}');
  await load;
  assert.equal(starts.length, 5);
  assert.equal(FM.pressure.stage, 3);
  assert.ok(FM.drone.far.gain.value > 0);
});

test('disabled saved settings leave no pending sounds when the player opts in later', async () => {
  const {FM, decoders, starts, load, resolveSettings} = await delayedBeds(true);
  resolveSettings('{"wingdrones":false,"pressureon":false}');
  await load;
  assert.equal(FM.drone.pending, null);
  assert.equal(FM.pressure.pending, null);
  FM.soundsettings.wingdrones = true;
  FM.soundsettings.pressureon = true;
  for (const resolve of decoders) resolve({});
  await new Promise(setImmediate);
  assert.equal(starts.length, 0);
});

test('enabled beds use the last pressure and wing readings when decoding finishes', async () => {
  const {FM, decoders, starts} = await delayedBeds();
  for (const resolve of decoders) resolve({});
  await new Promise(setImmediate);
  assert.equal(starts.length, 5);
  assert.equal(FM.drone.near.gain.value, 0);
  assert.ok(FM.drone.far.gain.value > 0);
  assert.equal(FM.pressure.stage, 3);
  assert.ok(FM.pressure.gains.every(g => g.gain.value > 0));
  assert.deepEqual(starts.slice(-3), [1.05, 1.05, 1.05]);
  FM.pressure.level(0.9);
  FM.drone.set(0.8);
  assert.equal(starts.length, 5);
});

test('disabling beds during decoding discards their pending readings', async () => {
  const {FM, decoders, starts} = await delayedBeds();
  FM.soundsettings.save = () => {};
  for (const key of ['wingdrones', 'pressureon']) {
    FM.soundsettings.setToggle(key, {checked:false});
    FM.soundsettings.setToggle(key, {checked:true});
  }
  for (const resolve of decoders) resolve({});
  await new Promise(setImmediate);
  assert.equal(starts.length, 0);
  FM.drone.set(-0.5);
  FM.pressure.level(0.2);
  assert.equal(starts.length, 5);
  assert.equal(FM.pressure.stage, 1);
});

test('a nonfinite observation cannot replace a pending or active audio reading', async () => {
  const {FM, decoders, starts} = await delayedBeds();
  FM.drone.set(Infinity);
  FM.pressure.level(-Infinity);
  assert.deepEqual([FM.drone.pending, FM.pressure.pending], [0.8, 0.9]);
  for (const resolve of decoders) resolve({});
  await new Promise(setImmediate);
  FM.audio.panner = {pan:{setTargetAtTime(value) { this.value = value; }}};
  FM.audio.setPan(0.3);
  FM.tick.setDist(12);
  FM.air.level(0.4);
  const level = FM.air.gain;
  for (const invalid of [Infinity, -Infinity, NaN]) {
    FM.audio.setPan(invalid);
    FM.tick.setDist(invalid);
    FM.air.level(invalid);
    FM.drone.set(invalid);
    FM.pressure.level(invalid);
    assert.deepEqual([FM.audio.panner.pan.value, FM.tick.dist, FM.air.gain], [0.3, 12, level]);
    assert.equal(FM.pressure.stage, 3);
  }
  assert.equal(starts.length, 5);
});

test('touchline gain stays within the authored ceiling for out-of-range positions', async () => {
  const {FM, decoders} = await delayedBeds();
  for (const resolve of decoders) resolve({});
  await new Promise(setImmediate);
  FM.drone.set(1);
  const ceiling = FM.drone.far.gain.value;
  FM.drone.set(4);
  assert.equal(FM.drone.far.gain.value, ceiling);
  FM.drone.set(-4);
  assert.equal(FM.drone.near.gain.value, ceiling);
  assert.equal(FM.drone.far.gain.value, 0);
});

test('a failed tick does not stop the possession cadence', async () => {
  let attempts = 0;
  const timers = new Map();
  const result = start(class {
    state = 'running';
    createGain() { return {connect() {}, gain: {setTargetAtTime() {}}}; }
    async decodeAudioData() { return {}; }
    createBufferSource() {
      return {
        connect() {}, disconnect() {},
        start() { if (++attempts === 1) throw Error('Tick unavailable'); }
      };
    }
  });
  await new Promise(setImmediate);
  const { FM } = result.context;
  result.context.setTimeout = callback => { timers.set(1, callback); return 1; };
  result.context.clearTimeout = id => timers.delete(id);
  const failure = capture(() => FM.cue.set('middle'));
  timers.get(1)?.();
  FM.cue.set('off');
  assert.deepEqual({failure, attempts, timers: timers.size}, {failure:null, attempts:2, timers:0});
});

function capture(action) {
  try { action(); return null; } catch (error) { return error.message; }
}

test('a failed fast-forward disconnect cannot prevent a fresh stream from clearing the old cues', async () => {
  const result = start(class {
    state = 'running';
    createGain() { return {connect() {}, gain: {cancelScheduledValues() {}, setTargetAtTime() {}}}; }
    async decodeAudioData() { return {}; }
    createBufferSource() {
      return {connect() {}, start() {}, stop() {}, disconnect() { throw Error('Device removed'); }};
    }
  });
  await new Promise(setImmediate);
  const { FM } = result.context;
  FM.ff.set('on');
  FM.air.set('on');
  FM.contested.set('on');
  FM.core.confirmedScreen = 'old';
  FM.tick.setDist(1);
  const failure = capture(() => result.events.get('open')());
  assert.deepEqual([failure, FM.ff.src, FM.air.src, FM.contested.src, FM.core.confirmedScreen, FM.tick.ms()],
    [null, null, null, null, null, FM.tick.BASE]);
});

test('a finished flight releases its clip and can only play again on the next flight', async () => {
  let starts = 0;
  const result = start(class {
    state = 'running';
    createGain() { return {connect() {}, disconnect() {}, gain: {setTargetAtTime() {}}}; }
    async decodeAudioData() { return {}; }
    createBufferSource() {
      return {connect() {}, start() { starts++; }, stop() {}, disconnect() {}};
    }
  });
  await new Promise(setImmediate);
  const { FM } = result.context;
  FM.air.set('on');
  const first = FM.air.src;
  first.onended?.();
  const retained = !!FM.air.src || !!FM.air.g;
  FM.air.set('on');
  FM.air.set('off');
  FM.air.set('on');
  first.onended?.();
  assert.deepEqual([retained, starts, FM.air.src !== first, !!FM.air.src], [false, 2, true, true]);
});

test('an ended preview releases its source without clearing a later preview', async () => {
  const result = start(class {
    state = 'running';
    createGain() { return {connect() {}, gain: {setTargetAtTime() {}}}; }
    async decodeAudioData() { return {duration: 1}; }
    createBufferSource() { return {connect() {}, start() {}, stop() {}, disconnect() {}}; }
  });
  await new Promise(setImmediate);
  const { FM } = result.context;
  FM.soundcues.play('air');
  const old = FM.soundcues.cur;
  FM.soundcues.play('contested');
  const current = FM.soundcues.cur;
  old.onended?.();
  assert.equal(FM.soundcues.cur, current);
  current.onended?.();
  assert.equal(FM.soundcues.cur, null);
});

test('failed effects leave the tick bus alone and recover without replay or diagnostic floods', async () => {
  let failing = true, played = 0, ducks = 0;
  const connected = new Set();
  const result = start(class {
    state = 'running';
    currentTime = 1;
    createGain() {
      return {connect() {}, disconnect() {}, gain: {cancelScheduledValues() { ducks++; }, setTargetAtTime() {}}};
    }
    async decodeAudioData() { return {}; }
    createBufferSource() {
      return {
        connect() { connected.add(this); },
        disconnect() { connected.delete(this); },
        start() { if (failing) throw Error('Effect unavailable'); played++; }
      };
    }
  });
  await new Promise(setImmediate);
  const { FM } = result.context;
  for (let i = 0; i < 1000; i++) FM.audio.play('shotattempt');
  assert.equal(connected.size, 0);
  assert.equal(ducks, 0);
  assert.equal(result.logs.filter(line => line.includes('Effect unavailable')).length, 1);
  failing = false;
  FM.audio.play('shotattempt');
  assert.deepEqual([played, ducks, FM.audio.failedStarts.size], [1, 1, 0]);
});
