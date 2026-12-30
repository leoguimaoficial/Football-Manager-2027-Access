const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../../FM27Access.Plugin/Server/app.js'), 'utf8');

function start(AudioContext, matchAudio = true) {
  const logs = [], streams = [], listeners = [], events = new Map();
  const context = vm.createContext({
    window: {AudioContext}, FM_CAPABILITIES: {matchAudio},
    FM: {msgview: {}, core: {clog: text => logs.push(text), requestText: async () => '{}'}},
    document: {addEventListener: (name, callback) => { listeners.push(name); events.set(name, callback); }},
    EventSource: class {
      constructor(url) { streams.push(url); }
      addEventListener(name, callback) { events.set(name, callback); }
    },
    fetch: async () => ({ok: true, arrayBuffer: async () => new ArrayBuffer(0)})
  });
  for (const name of ['soundsettings', 'audio']) {
    const offset = source.indexOf('FM.' + name + ' = {');
    const end = source.indexOf('\n};', offset);
    assert.ok(offset >= 0 && end > offset);
    vm.runInContext(source.slice(offset, end + 3), context);
  }
  const init = source.indexOf("if (typeof FM_CAPABILITIES === 'undefined' || FM_CAPABILITIES.matchAudio");
  const end = source.indexOf('// EventSource auto-reconnects if the stream drops;', init);
  assert.ok(init >= 0 && end > init);
  vm.runInContext(source.slice(init, end), context);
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
  const begin = source.indexOf('FM.loop = function');
  const end = source.indexOf('// --- FM.drone:', begin);
  vm.runInContext(source.slice(begin, end), result.context);
  const { FM } = result.context;
  FM.contested = FM.loop('contested', true, 2);
  FM.air = FM.loop('air', false, 33);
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
  const begin = source.indexOf('FM.loop = function');
  vm.runInContext(source.slice(begin, source.indexOf('// --- FM.drone:', begin)), result.context);
  const ff = source.indexOf('FM.ff = {');
  vm.runInContext(source.slice(ff, source.indexOf('\n};', ff) + 3), result.context);
  const { FM } = result.context;
  FM.contested = FM.loop('contested', true, 2);
  FM.air = FM.loop('air', false, 33);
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
