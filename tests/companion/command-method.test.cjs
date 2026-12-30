const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {test}=require('node:test'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../../FM27Access.Plugin/Server/app.js'),'utf8');
test('a double tap keeps the normal summary then detail order when replies arrive in order', () => {
 const start = source.indexOf('FM.matchchord = {');
 const calls = [], spoken = [];
 const context = {
  FMTOKEN: 'match', Date: { now: () => 1000 },
  FM: { core: {
   screenIdentity: token => token,
   command: (url, reply, failed) => calls.push({ url, reply, failed }),
   refreshNavigation: () => calls.push({ url: 'refresh' }),
   say: text => spoken.push(text)
  } }
 };
 const coreStart = source.indexOf('FM.core = {');
 const core = source.slice(coreStart, source.indexOf('\n};', coreStart)+3);
 const hooks = context.FM.core;
 vm.runInNewContext(core + '\n' + source.slice(start, source.indexOf('\n};', start)+3), context);
 Object.assign(context.FM.core, hooks);
 const press = code => context.FM.matchchord.key({code, altKey:true, preventDefault(){}});
 press('Digit1');
 press('Digit1');
 calls[0].reply('Summary');
 calls[1].reply('Details');
 assert.deepEqual(spoken, ['Summary','Details']);
 press('KeyP');
 press('KeyP');
 calls[3].reply('resuming');
 calls[2].reply('pausing');
 assert.deepEqual(spoken, ['Summary','Details','resuming','pausing']);
 context.FMTOKEN = 'other';
 press('Digit1');
 assert.match(calls[4].url, /taps=1$/);
 press('Digit7');
 calls[5].reply('Distance');
 assert.equal(calls[4].failed(), false);
 calls[4].reply('');
 assert.equal(calls[6].url, 'refresh');
 context.FM.core.screenEventRevision = 2;
 press('Digit7');
 assert.match(calls[7].url, /taps=1$/);
 context.FM.core.bodyVisit += 2;
 press('Digit7');
 assert.match(calls[8].url, /taps=1$/);
 calls[7].reply('Previous visit');
 calls[8].reply('Current visit');
 assert.deepEqual(spoken.slice(-2), ['Distance', 'Current visit']);
});
const body=source.slice(source.indexOf('requestText: function'),source.indexOf('\n  command: function')).replace(/^requestText:/,'requestText:').trim().replace(/,$/,'');
function client(fetch){return vm.runInNewContext('({'+body+'})',{fetch,AbortController,setTimeout,clearTimeout,FM:{core:{refreshing:false}},document:{getElementById(){return null;}}});}
test('the production command transport sends POST exactly once',async()=>{
 const calls=[];const c=client(async(u,o)=>{calls.push({u,o});return{ok:true,text:async()=>"Activated owned"};});
 assert.equal(await c.requestText('/activate?id=owned'),'Activated owned');assert.equal(calls.length,1);assert.equal(calls[0].o.method,'POST');
});
test('an uncertain failed command is never automatically replayed by the client',async()=>{
 let calls=0;const c=client(async()=>{calls++;throw Error('connection closed after dispatch');});
 await assert.rejects(c.requestText('/activate?id=owned'),/after dispatch/);assert.equal(calls,1);
});
test('explicit method and body options survive the shared command wrapper',async()=>{
 let options;const c=client(async(u,o)=>{options=o;return{ok:true,text:async()=>"ok"};});
 await c.requestText('/clientlog',{method:'POST',body:'diagnostic'});assert.equal(options.method,'POST');assert.equal(options.body,'diagnostic');
});

test('protected text uses the POST body while an ordinary edit keeps its original request', () => {
 const start = source.indexOf('  settext: function');
 const setter = source.slice(start, source.indexOf('\n  setvalue:', start)).trim().replace(/,$/, '');
 const call = vm.runInNewContext('({' + setter + '})', {
  FMTOKEN: 'owned-screen',
  document: { getElementById: () => null },
  FM: { core: { sayPost: (url, options) => ({ url, body: options?.body }) } }
 }).settext;
 const password = 'temporary QA text & suffix';
 const protectedEdit = call('test-field', password, true);
 const protectedUrl = new URL(protectedEdit.url, 'http://localhost');
 assert.equal(protectedUrl.searchParams.get('id'), 'test-field');
 assert.equal(protectedUrl.searchParams.get('screen'), 'owned-screen');
 assert.equal(protectedUrl.searchParams.get('protected'), '1');
 assert.equal(protectedUrl.searchParams.has('value'), false);
 assert.equal(protectedEdit.body, password);
 assert.equal(call('test-field', '', true).body, '');
 const ordinaryEdit = call('name-field', 'Example & name');
 assert.equal(new URL(ordinaryEdit.url, 'http://localhost').searchParams.get('value'), 'Example & name');
 assert.equal(ordinaryEdit.body, undefined);
});

test('only the same native password field may keep locally typed text', () => {
 const start = source.indexOf('  localPasswordValue: function');
 const method = source.slice(start, source.indexOf('\n  replaceBody:', start)).trim().replace(/,$/, '');
 const document = { activeElement: null };
 const keep = vm.runInNewContext('({' + method + '})', {
  document, FMTOKEN: 'current', FM: { core: { screenIdentity: value => value } }
 }).localPasswordValue;
 const old = { id: 'id', type: 'password', value: 'local edit', hasAttribute: () => true, getAttribute: () => null };
 const same = { ...old, value: '' };
 assert.equal(keep(old, same, 'current'), old.value);
 assert.equal(keep(old, same, 'different'), null);
 assert.equal(keep(old, { ...same, id: 'different-id' }, 'current'), null);
 assert.equal(keep(old, { ...same, disabled: true }, 'current'), null);
 assert.equal(keep(old, { ...same, getAttribute: key => key === 'data-fm-command-context' ? 'next' : null }, 'current'), null);
 assert.equal(keep(old, { ...same, hasAttribute: () => false }, 'current'), null);
 document.activeElement = old;
 assert.equal(keep(old, same, 'different'), null);
});

test('a missing handle goes to the log while game-action feedback still reaches speech', () => {
 const start = source.indexOf('  say: function');
 const method = source.slice(start, source.indexOf('  // Key dispatch:', start)).trim().replace(/,$/, '');
 const logged = [], spoken = [];
 const core = {
  screenIdentity: token => token, speechGeneration: 0, speechNotice() {},
  clog: line => logged.push(line),
  requestText: url => { spoken.push(new URL(url, 'http://localhost').searchParams.get('text')); return Promise.resolve(); },
 };
 const {say} = vm.runInNewContext('({' + method + '})', {FM: {core}, FMTOKEN: 'current-screen'});
 say('Unknown element. Refresh the screen.');
 assert.equal(logged.length, 1);
 assert.deepEqual(spoken, []);
 say('Continue is unavailable.');
 assert.deepEqual(spoken, ['Continue is unavailable.']);
});

test('an ordinary action waits for the submitted number and its resulting body', async () => {
 const field = {id:'days', type:'number', value:'12', getAttribute:()=>null};
 const button = {id:'confirm', type:'button', tagName:'BUTTON', textContent:'Confirm', matches:()=>true,
  getAttribute:()=>null, isConnected:true};
 const requests = [];
 const context = {
  FM:{}, FMTOKEN:'holiday', AbortController, setTimeout, clearTimeout,
  document:{getElementById:id=>id==='days' ? field : button, activeElement:button},
  fetch:async url=>{requests.push(url);return {ok:true, text:async()=>'Activated Confirm'};}
 };
 const start = source.indexOf('FM.core = {');
 vm.runInNewContext(source.slice(start, source.indexOf('\n};', start)+3), context);
 const {core} = context.FM;
 let confirmWrite, confirmBody;
 core.sayPost = url => {
  requests.push(url);
  return new Promise(resolve => {confirmWrite = resolve;});
 };
 core.bodyRequest = new Promise(resolve => {confirmBody = resolve;});
 const edit = core.setvalue('days', '12');
 const action = core.requestText('/activate?id=confirm&screen=holiday');
 const first = requests.slice();
 confirmWrite('Set to 12');
 await new Promise(setImmediate);
 const second = requests.slice();
 confirmBody();
 assert.equal(await action, 'Activated Confirm');
 await edit;
 const submit = '/setvalue?id=days&value=12&screen=holiday';
 assert.deepEqual([first,second,requests], [[submit],[submit],[submit,'/activate?id=confirm&screen=holiday']]);
});
