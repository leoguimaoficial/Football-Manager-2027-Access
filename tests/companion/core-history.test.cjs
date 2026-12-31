// Game-independent coordination tests of the production FM.core functions.
// Native availability/frames are controlled inputs, never real-game evidence.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const test=require('node:test'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.resolve(__dirname,'../../FM27Access.Plugin/Server/app.js'),'utf8');
const start=source.indexOf('FM.core = {'),end=source.indexOf('\n};',start);
assert.ok(start>=0&&end>start,'Load the complete production core object');
function create(realRefresh=false){
 let now=0,sequence=0,reads=0;const timers=new Map(),feedback=[],logs=[];
 const context={FM:{},Date:class extends Date{static now(){return now;}},setTimeout(fn,delay){const id=++sequence;timers.set(id,{fn,at:now+delay});return id;},clearTimeout(id){timers.delete(id);}};
 vm.runInNewContext(source.slice(start,end+3),context,{filename:'production-app-core.js'});
 const core=context.FM.core;core.historyIndex=8;if(!realRefresh)core.refresh=()=>{reads++;core.refreshing=true;};core.say=t=>feedback.push(t);core.clog=t=>logs.push(t);
 context.hasMenu=token=>token.includes('menu:');
 context.hasMsgView=token=>token.includes('msgview:');
 return{context,core,timers,feedback,logs,get reads(){return reads;},advance(value){now=value;},land(index=7){core.historyIndex=index;core.historyReady=true;core.refreshing=false;const waiters=core.historyWaiters;core.historyWaiters=[];waiters.forEach(f=>f());},expire(){for(const[id,timer]of timers)if(timer.at<=now){timers.delete(id);timer.fn();}}};
}
test('FMPedia Back restores only a unique related link on the original history slot',()=>{
 const {core,context,advance}=create();
 const toolbar={id:'previous',hasAttribute:name=>name==='data-fm-article-back'};
 const link={textContent:'Tutoria',disabled:false,tabIndex:0,getAttribute:()=>null,getClientRects:()=>[{}],
  focus(){context.document.activeElement=this;}};
 const body={};
 let links=[link];
 context.document={title:'Tutoria',body,activeElement:toolbar,getElementById:id=>id===toolbar.id?toolbar:null,
  querySelector:()=>null,querySelectorAll:()=>links};
 context.FMTOKEN='article\x1fnames:1';
 core.rememberNativeAction(toolbar.id);
 core.restoreArticleLink();
 assert.equal(context.document.activeElement,toolbar,'The old article is still on screen');
 context.document.title='Treino';
 context.FMTOKEN='article\x1fnames:2';
 links=[link,link];
 core.restoreArticleLink();
 assert.equal(context.document.activeElement,toolbar,'Ambiguous links cannot take focus');
 links=[link];
 core.historyIndex=9;
 core.restoreArticleLink();
 assert.equal(context.document.activeElement,toolbar,'A different history entry retains its focus');
 core.historyIndex=8;
 context.document.activeElement={};
 core.restoreArticleLink();
 assert.notEqual(context.document.activeElement,link,'A later choice owns the cursor');
 context.document.activeElement=toolbar;
 core.restoreArticleLink();
 assert.equal(context.document.activeElement,link);
 assert.equal(core.nativeReturn,null);
 context.document.activeElement=toolbar;
 context.document.title='Tutoria';
 core.rememberNativeAction(toolbar.id);
 context.document.title='Treino';
 advance(25001);
 core.restoreArticleLink();
 assert.equal(context.document.activeElement,toolbar,'Expired returns cannot steal focus');
});

test('confirmed menu opens stay silent and failed menu opens remain audible',()=>{
 const s=create();
 assert.equal(s.core.actResult('Opened menu'),false);
 assert.equal(s.core.actResult('That menu is unavailable in the current context.'),true);
 assert.deepEqual(s.feedback,['That menu is unavailable in the current context.']);
});

test('only a complete later read covers an earlier queued native screen event',()=>{
 for(const reason of ['covered','newer','unknown','provisional','different names','structure','hard','neutral','history','menu','message']){
  const {core}=create();
  const token='report\x1fnames:3';
  const body={t:token,readAt:120};
  Object.assign(core,{historyReady:true,pending:true,pendingScreen:token,screenEventAt:100});
  if(reason==='newer')core.screenEventAt=130;
  if(reason==='unknown')core.screenEventAt=0;
  if(reason==='provisional')body.readAt=0;
  if(reason==='different names')core.pendingScreen='report\x1fnames:4';
  if(reason==='structure')core.pendingScreen=null;
  if(reason==='hard')core.pendingHard=true;
  if(reason==='neutral')core.pendingNeutral=true;
  if(reason==='history')core.historyReady=false;
  if(reason==='menu'||reason==='message'){
   body.t+=reason==='menu'?'\x1fmenu:open':'\x1fmsgview:open';
   core.pendingScreen=body.t;
  }
  core.acknowledgeScreen(body,true,false,false);
  assert.equal(core.pending,reason!=='covered',reason);
 }
});

test('a report that includes a newer name covers the earlier arrival and its delayed answer once',()=>{
 for(const first of ['report','report\x1fnames:2']){
  const {core,context}=create();
  context.FMTOKEN='report\x1fnames:3';
  Object.assign(core,{historyReady:true,pending:true,pendingScreen:first,screenEventAt:90});
  core.acknowledgeScreen({t:context.FMTOKEN,readAt:120},true,false,false);
  assert.equal(core.pending,false);
  assert.equal(core.consumeScreenEvent(context.FMTOKEN,110),true);
  assert.equal(core.consumeScreenEvent(context.FMTOKEN,110),false);
 }
});

test('a newer name cannot cover a different owner or a later screen observation',()=>{
 for(const [queued,at] of [['other\x1fnames:2',90],['report\x1fnames:2',120],['report\x1fnames:4',90]]){
  const {core}=create();
  Object.assign(core,{historyReady:true,pending:true,pendingScreen:queued,screenEventAt:at});
  core.acknowledgeScreen({t:'report\x1fnames:3',readAt:120},true,false,false);
  assert.equal(core.pending,true);
 }
});

test('a delayed screen transition is consumed once, with exact token and earlier native observation',()=>{
 for(const at of [0,100,120,150,NaN]){
  const {core,context}=create();
  context.FMTOKEN='report';
  core.historyReady=true;
  core.screenEventOwner='old';
  core.acknowledgeScreen({t:'report',readAt:120},true,false,false);
  assert.equal(core.consumeScreenEvent('report',at),at===100);
  assert.equal(core.consumeScreenEvent('report',100),false);
 }
});

test('same-owner updates and later unrelated events cannot consume a pending screen',()=>{
 const {core,context}=create();
 context.FMTOKEN='report';
 core.historyReady=true;
 core.acknowledgeScreen({t:'report',readAt:120},false,false,false);
 assert.equal(core.consumeScreenEvent('report',100),false);
 core.acknowledgeScreen({t:'report',readAt:120},true,false,false);
 assert.equal(core.consumeScreenEvent('other',100),false);
 assert.equal(core.consumeScreenEvent('report',105),false);
});

test('an acknowledged fixed destination can cover its delayed command reply only after the native arrival',()=>{
 const {core,context}=create();
 context.FMTOKEN='report';
 Object.assign(core,{historyReady:true,screenEventRevision:3,screenEventAt:100,screenEventOwner:'report'});
 core.acknowledgeScreen({t:'report',readAt:120},true,false,false);
 assert.equal(core.navigationDelivered('old',2),true);
 assert.equal(core.navigationDelivered('old',3),false);
 assert.equal(core.navigationDelivered('report',2),false);
 core.pending=true;
 assert.equal(core.navigationDelivered('old',2),false);
 core.pending=false;
 core.screenEventAt=130;
 assert.equal(core.navigationDelivered('old',2),false);
 core.screenEventAt=100;
 core.acknowledgeScreen({t:'report',readAt:0},false,false,false);
 assert.equal(core.navigationDelivered('old',2),false);
});

test('a delayed shortcut reply joins the active destination read without masking a provisional result',()=>{
 for(const readAt of [0,90,120]){
  const {core,context}=create(true);
  context.FMTOKEN='report\x1fnames:4';
  Object.assign(core,{historyReady:true,screenEventRevision:4,screenEventOwner:'report',refreshing:true});
  core.consumeScreenEvent(context.FMTOKEN,100);
  core.refreshNavigation('origin',3);
  assert.equal(core.pendingScreen,context.FMTOKEN);
  core.acknowledgeScreen({t:context.FMTOKEN,readAt},false,false,false);
  assert.equal(core.pending,readAt!==120);
 }
});

test('an active structural read cannot be replaced by a shortcut notification',()=>{
 const {core,context}=create(true);
 context.FMTOKEN='report';
 Object.assign(core,{historyReady:true,screenEventRevision:4,screenEventOwner:'report',refreshing:true});
 core.consumeScreenEvent(context.FMTOKEN,100);
 core.refresh(false,true);
 core.refreshNavigation('origin',3);
 core.acknowledgeScreen({t:context.FMTOKEN,readAt:120},true,false,false);
 assert.equal(core.pending,true);
 assert.equal(core.pendingScreen,null);
});

test('live condition updates keep the same text node and skip an unchanged value', () => {
 const {core, context} = create();
 context.Node = {TEXT_NODE: 3};
 let text = 'Player, 92% condition';
 const changes = [];
 const node = {
  nodeType: 3,
  get data() { return text; },
  set data(value) { changes.push(value); text = value; },
 };
 const card = {
  firstChild: node,
  lastChild: node,
  get textContent() { return text; },
  set textContent(_) { assert.fail('Replacing the card text would discard its reading anchor'); },
 };
 core.writeLiveText(card, 'Player, 91% condition');
 core.writeLiveText(card, 'Player, 91% condition');
 assert.equal(card.firstChild, node);
 assert.deepEqual(changes, ['Player, 91% condition']);
});

test('an activated button can keep its position when its native command becomes unavailable', () => {
 const { context, core } = create();
 const attributes = new Map();
 const previous = { id: 'mark', tagName: 'BUTTON', hasAttribute: () => false };
 const next = { id: 'mark', tagName: 'BUTTON', type: 'button', disabled: true,
  hasAttribute: name => attributes.has(name), setAttribute: (name, value) => attributes.set(name, value) };
 context.document = { activeElement: previous };
 context.FMTOKEN = 'inbox';
 core.actionFocus = { id: 'mark', owner: 'inbox', candidates: [] };
 core.preserveDisabledButton(previous, next, 'other');
 assert.equal(next.disabled, true);
 core.preserveDisabledButton(previous, next, 'inbox\x1fnames:2');
 assert.equal(next.disabled, false);
 assert.equal(next.tabIndex, -1);
 assert.equal(attributes.get('aria-disabled'), 'true');
 assert.equal(next.hasAttribute('onclick'), false);
});

test('an ordinary button sends once through its reply and the first fresh body', async () => {
 const {context, core} = create();
 const tasks = {id: 'tasks', matches: () => true, hasAttribute: () => false};
 const all = {...tasks, id: 'all'};
 const calls = [];
 context.document = {getElementById: id => id === tasks.id ? tasks : all, querySelector: () => null};
 context.FMTOKEN = 'inbox';
 core.rememberNativeAction = () => {};
 core.command = (url, result, failure) => new Promise(resolve => {
  calls.push({url, reply: () => { result('Activated filter'); resolve(); }, failure: () => { failure(); resolve(); }});
 });

 const action = core.act(tasks.id);
 core.act(tasks.id);
 const distinctAction = core.act(all.id);
 assert.equal(calls.length, 2);
 core.fetchSeq = 4;
 calls[0].reply();
 await action;
 core.retireButtonActions(4);
 core.act(tasks.id);
 assert.equal(calls.length, 2, 'A body requested before the reply cannot release the button');
 core.retireButtonActions(5);
 const nextAction = core.act(tasks.id);
 assert.equal(calls.length, 3, 'A later deliberate press is accepted after the fresh body');

 calls[2].failure();
 await nextAction;
 core.retireButtonActions(6);
 assert.equal(core.buttonActions.has(tasks.id), false);
 assert.equal(core.buttonActions.has(all.id), true);
 context.FMTOKEN = 'other screen';
 core.retireButtonActions(7);
 assert.equal(core.buttonActions.size, 0);
 calls[1].reply();
 await distinctAction;
 assert.equal(core.buttonActions.size, 0, 'A late reply does not reserve a button on the new screen');
});

test('a removed ordinary button anchors to its section instead of an unrelated form field', () => {
 const { context, core } = create();
 const body = {};
 const heading = { id: 'fmsec1-h', getClientRects: () => [{}],
  focus() { context.document.activeElement = this; } };
 const combo = { id: 'salary', focus() { assert.fail('Unrelated selector received focus'); } };
 const root = { contains: () => true, querySelector: () => null, querySelectorAll: () => [button, combo] };
 const button = { id: 'submit', tagName: 'BUTTON', closest: () => null, matches: () => false,
  hasAttribute: () => false, getAttribute: () => null, getClientRects: () => [{}] };
 context.FMTOKEN = 'negotiation';
 context.document = { body, activeElement: button, querySelectorAll: () => [],
  getElementById: id => ({ fmroot: root, [heading.id]: heading, [combo.id]: combo })[id] };
 core.sectionHeading = () => heading;
 core.rememberActionFocus(button.id);
 context.document.activeElement = body;
 core.restoreActionFocus(button.id);
 assert.equal(context.document.activeElement, heading);
 assert.equal(core.provisionalFocus.origin, button.id);
});

test('only the native search field paired with the activated opener receives focus', () => {
 const { context, core } = create();
 const button = { id: 'open', tabIndex: 0, getClientRects: () => [{}], getAttribute: () => null };
 let opener = 'different';
 const query = { id: 'query', tabIndex: 0, getClientRects: () => [{}],
  getAttribute: name => name === 'data-fm-message-query-opener' ? opener : null,
  focus() { context.document.activeElement = this; } };
 context.document = { activeElement: button, querySelectorAll: () => [query], getElementById: () => button };
 context.FM.msgview = { restoreSearchDisclosure() {} };
 context.FMTOKEN = 'inbox';
 core.actionFocus = { id: button.id, owner: 'inbox', search: true };
 core.restoreActionFocus(button.id);
 assert.equal(context.document.activeElement, button);
 opener = button.id;
 core.restoreActionFocus(button.id);
 assert.equal(context.document.activeElement, query);
 assert.equal(core.actionFocus, null);
});

test('the optional name disclosure focuses only the unique middle name field in the same visit', () => {
 const { context, core } = create();
 const body = {}, field = { id: 'middle', tabIndex: 0, getClientRects: () => [{}],
  getAttribute: () => null, focus() { context.document.activeElement = this; } };
 const opener = { id: 'options', tabIndex: 0, getClientRects: () => [{}], getAttribute: () => null };
 let fields = [field], original = opener;
 context.FMTOKEN = 'biography';
 context.document = { body, activeElement: opener, getElementById: id => id === opener.id ? original : null,
  querySelectorAll: selector => selector === '[data-fm-middle-name]' ? fields : [] };
 const action = { id: opener.id, owner: 'biography', nameOptions: true, candidates: [] };
 core.actionFocus = action;
 core.restoreActionFocus(opener.id);
 assert.equal(context.document.activeElement, opener, 'The disclosure is still visible');
 original = null;
 context.document.activeElement = body;
 core.restoreActionFocus(opener.id);
 assert.equal(context.document.activeElement, field);
 assert.equal(core.actionFocus, null);
 for (const state of ['moved', 'duplicate', 'another screen', 'ordinary button']) {
  context.document.activeElement = state === 'moved' ? { id: 'new-choice' } : body;
  const focus = context.document.activeElement;
  fields = state === 'duplicate' ? [field, field] : [field];
  context.FMTOKEN = state === 'another screen' ? 'other' : 'biography';
  core.actionFocus = { ...action, nameOptions: state !== 'ordinary button' };
  core.restoreActionFocus(opener.id);
  assert.equal(context.document.activeElement, focus, state);
 }
});

test('a changed agent reply receives focus only while the reader is still at the originating action', () => {
 const { context, core } = create();
 const start = source.indexOf('FM.conversation = {');
 const end = source.indexOf('\n};', start);
 vm.runInNewContext(source.slice(start, end + 3), context);
 const body = {}, button = { id: 'propose', hasAttribute: () => true };
 let question = { textContent: 'Original question' };
 context.FMTOKEN = 'contract';
 context.document = { body, activeElement: button, querySelectorAll: () => [question] };
 context.FM.conversation.begin(button);
 question = { textContent: 'New reply', isConnected: true,
  focus() { context.document.activeElement = this; } };
 context.document.activeElement = { id: 'chosen' };
 context.FM.conversation.restore();
 assert.equal(context.document.activeElement.id, 'chosen');
 assert.equal(context.FM.conversation.waiting, null);
 context.document.activeElement = button;
 const reply = question;
 question = { textContent: 'Original question' };
 context.FM.conversation.begin(button);
 question = reply;
 context.document.activeElement = body;
 context.FM.conversation.restore();
 assert.equal(context.document.activeElement, question);
 assert.equal(core.actionFocus, null);
});

test('a delayed page turn preserves new focus and an uninterrupted edge turn focuses its partner', () => {
 const { context, core } = create();
 const start = source.indexOf('FM.tablepager = {');
 const end = source.indexOf('\n};', start);
 vm.runInNewContext(source.slice(start, end + 3), context);
 const pager = context.FM.tablepager;
 const body = {}, chosen = { id: 'chosen' };
 const previous = { id: 'previous', disabled: false,
  focus() { context.document.activeElement = this; } };
 const next = { id: 'next', disabled: false,
  focus() { context.document.activeElement = this; } };
 context.FMTOKEN = 'database';
 context.document = { body, activeElement: next,
  getElementById: id => ({ previous, next })[id] };
 let reply;
 core.command = (url, result) => { reply = result; };
 pager.go(next.id, previous.id);
 context.document.activeElement = chosen;
 pager.pending = null;
 reply('Page 2 of 2');
 pager.afterRefresh();
 assert.equal(context.document.activeElement, chosen);
 context.document.activeElement = next;
 pager.go(next.id, previous.id);
 next.disabled = true;
 context.document.activeElement = body;
 reply('Page 2 of 2');
 pager.afterRefresh();
 assert.equal(context.document.activeElement, previous);
});
test('a confirmed idle body dispatches exactly once from its actual index',async()=>{const s=create();s.core.historyReady=true;let sends=0;await s.core.historyCommand('back',()=>sends++);assert.equal(sends,1);assert.equal(s.core.historyMove.from,8);assert.equal(s.core.historyMove.waiting,false);assert.equal(s.reads,0);});
test('a missing index starts one read and waits for the actual confirmed body',async()=>{const s=create();let sends=0;const work=s.core.historyCommand('forward',()=>sends++);assert.equal(sends,0);assert.equal(s.reads,1);s.land(6);await work;assert.equal(sends,1);assert.equal(s.core.historyMove.from,6);assert.equal(s.timers.size,0);});
test('a body arriving after the deadline cannot dispatch before the timer task runs',async()=>{const s=create();let sends=0;const work=s.core.historyCommand('forward',()=>sends++);s.advance(25001);s.land();await work;assert.equal(sends,0);assert.equal(s.feedback.length,1);assert.equal(s.logs.length,1);assert.equal(s.core.historyMove,null);assert.equal(s.timers.size,0);});
test('an already confirmed body cannot dispatch after its queued continuation expires',async()=>{const s=create();s.core.historyReady=true;let sends=0;const work=s.core.historyCommand('back',()=>sends++);s.advance(25000);await work;assert.equal(sends,0);assert.equal(s.feedback.length,1);assert.equal(s.core.historyMove,null);});
test('new input cancels an undispatched command and its eventual feedback',async()=>{const s=create();let sends=0;const work=s.core.historyCommand('forward',()=>sends++);s.core.historyMove=null;s.land();await work;assert.equal(sends,0);assert.equal(s.feedback.length,0);assert.equal(s.timers.size,0);});
test('deadline failure removes its waiter and a late body never replays the command',async()=>{const s=create();let sends=0;const work=s.core.historyCommand('back',()=>sends++);s.advance(25000);s.expire();await work;assert.equal(sends,0);assert.equal(s.feedback.length,1);assert.equal(s.core.historyWaiters.length,0);s.land();assert.equal(sends,0);});
test('a newer pending history intent supersedes the old one without another read',async()=>{const s=create();const sends=[];const old=s.core.historyCommand('back',()=>sends.push('back')),current=s.core.historyCommand('forward',()=>sends.push('forward'));assert.equal(s.reads,1);s.land(12);await Promise.all([old,current]);assert.deepEqual(sends,['forward']);assert.equal(s.core.historyMove.from,12);assert.equal(s.feedback.length,0);assert.equal(s.timers.size,0);});

test('an opposite history command may follow only the acknowledged adjacent arrival',async()=>{
 for (const scenario of ['back','forward','wrong index','wrong owner','extra visit','new event','same direction','cancel']) {
  const s=create();
  const first=scenario==='forward'?'forward':'back';
  const second=scenario==='same direction'?first:first==='back'?'forward':'back';
  s.context.FMTOKEN='agenda';
  s.core.historyReady=true;
  await s.core.historyCommand(first,async()=>'');
  assert.equal(s.core.refreshing,true);
  s.core.screenEventOwner='portal';
  let sends=0;
  const work=s.core.historyCommand(second,()=>sends++);
  assert.equal(sends,0);
  s.context.FMTOKEN=scenario==='wrong owner'?'squad':'portal';
  s.core.bodyVisit+=scenario==='extra visit'?2:1;
  if(scenario==='new event')s.core.screenEventRevision++;
  if(scenario==='cancel')s.core.historyMove=null;
  s.land(scenario==='wrong index'?4:first==='back'?7:9);
  await work;
  const accepted=scenario==='back'||scenario==='forward';
  assert.equal(sends,accepted?1:0,scenario);
  if(accepted)assert.equal(s.core.historyMove.from,s.core.historyIndex);
  else assert.equal(s.core.historyMove,null);
 }
});

test('same-index native replacement arrives only at a different observed page owner',()=>{const s=create();const key=s.core.historyKey(8,'123#binding:1');const move={from:8,fromKey:key,direction:'back'};assert.equal(s.core.historyArrived(move,8,'123#binding:2'),false);assert.equal(s.core.historyArrived(move,8,'456#binding:3'),true);assert.equal(s.core.historyArrived({...move,waiting:true},8,'456'),false);assert.equal(s.core.historyArrived(move,null,'456'),false);});
test('same-index virtual message transitions are destinations in both directions',()=>{const s=create();for(const direction of ['back','forward']){const move={from:8,fromKey:s.core.historyKey(8,'123'),direction};assert.equal(s.core.historyArrived(move,8,'123\x1fmsgview:open'),true);assert.equal(s.core.historyArrived(move,9,'456'),direction==='forward');}});

test('a later native body can restore an exact history control after its provisional removal',()=>{const s=create(),body={},target={focus(){s.context.document.activeElement=this;}};let realized=false;s.context.FMTOKEN='123\x1fmsgview:open';s.context.document={body,activeElement:body,getElementById:()=>realized?target:null};s.core.historyFocus={key:s.core.historyKey(8,s.context.FMTOKEN),id:'native-origin'};s.core.restoreHistoryFocus();assert.equal(s.context.document.activeElement,body);realized=true;s.core.restoreHistoryFocus();assert.equal(s.context.document.activeElement,target);});
test('late history focus never replaces a newer chosen control or another native destination',()=>{const s=create(),body={},chosen={hasAttribute:()=>false};let calls=0;s.context.FMTOKEN='123';s.context.document={body,activeElement:chosen,getElementById:()=>({focus(){calls++;}})};s.core.historyFocus={key:s.core.historyKey(8,'123'),id:'origin'};s.core.restoreHistoryFocus();assert.equal(calls,0);s.context.document.activeElement=body;s.context.FMTOKEN='456';s.core.restoreHistoryFocus();assert.equal(calls,0);s.core.historyFocus=null;s.context.FMTOKEN='123';s.core.restoreHistoryFocus();assert.equal(calls,0);});

test('a completed history return cannot refocus an old control on a later neutral refresh',()=>{
 const s=create(),body={};let calls=0;
 const target={id:'origin',focus(){calls++;s.context.document.activeElement=this;}};
 s.context.FMTOKEN='123';s.context.document={body,activeElement:body,getElementById:()=>target};
 s.core.historyFocus={key:s.core.historyKey(8,'123'),id:'origin'};
 s.core.restoreHistoryFocus();assert.equal(calls,1);assert.equal(s.core.historyFocus,null);
 s.context.document.activeElement=body;s.core.restoreHistoryFocus();assert.equal(calls,1);
});
test('a history return already focused by the body commit consumes its handoff without speaking it again',()=>{
 const s=create(),target={id:'origin',focus(){throw Error('Already focused');}};
 s.context.FMTOKEN='123';s.context.document={activeElement:target,getElementById:()=>target};
 s.core.historyFocus={key:s.core.historyKey(8,'123'),id:'origin'};
 s.core.restoreHistoryFocus();assert.equal(s.core.historyFocus,null);
});
test('returning to a rebound overlay preserves the exact history link instead of focusing its heading',()=>{
 const s=create(),start=source.indexOf('FM.dialog = {'),end=source.indexOf('\n};',start);
 vm.runInNewContext(source.slice(start,end+3),s.context);
 const dialog=s.context.FM.dialog,link={id:'player-link'};
 const heading={setAttribute(){},focus(){s.context.document.activeElement=this;}};
 s.context.FMTOKEN='123#binding:2';
 const overlay={getAttribute:name=>name==='data-fm-native-overlay'?s.context.FMTOKEN:null,contains:el=>el===link};
 s.context.document={activeElement:link,querySelector:()=>overlay,getElementById:()=>heading};
 dialog.state={key:'123#binding:2'};
 dialog.pending=dialog.state.key;
 s.core.historyFocus={key:s.core.historyKey(8,'123#binding:1'),id:link.id};
 dialog.afterRefresh();s.core.restoreHistoryFocus();
 assert.equal(s.context.document.activeElement,link);
 assert.equal(s.core.historyFocus,null);
 assert.equal(dialog.pending,null);
 dialog.pending=dialog.state.key;
 dialog.afterRefresh();
 assert.equal(s.context.document.activeElement,heading);
});
test('nested cancellation restores only its original overlay across a brief base view',()=>{
 for(const mode of ['return','different','expired','input']){
  const s=create(),start=source.indexOf('FM.dialog = {'),end=source.indexOf('\n};',start);
  vm.runInNewContext(source.slice(start,end+3),s.context);
  const dialog=s.context.FM.dialog,owner={key:'parent'},child={key:'confirmation',origin:'command',base:'parent'};
  dialog.stack=[owner,child];dialog.state=child;
  let shown=null;
  const overlay=key=>({getAttribute:name=>name==='data-fm-native-overlay'?key:null});
  const target={id:'command',getClientRects:()=>[1],getAttribute:()=>null,focus(){s.context.document.activeElement=this;}};
  s.context.document={querySelector:selector=>selector==='[data-fm-native-loading]'?null:shown,
    querySelectorAll:()=>[],getElementById:id=>id==='command'?target:null,
    createElement:()=>({content:{querySelector:()=>overlay('parent')}})};
  s.context.FMTOKEN='match';
  dialog.beforeRefresh('',null,'match');dialog.afterRefresh();
  dialog.beforeRefresh('',null,'match');dialog.afterRefresh();
  if(mode==='different')dialog.beforeRefresh('',null,'another-match');
  if(mode==='expired')s.advance(2501);
  if(mode==='input')dialog.parentReturn=null;
  dialog.beforeRefresh(' data-fm-native-overlay="parent"',null,'parent');
  if(mode!=='return'){assert.equal(dialog.returning,null);continue;}
  shown=overlay('parent');s.context.FMTOKEN='parent';dialog.afterRefresh();
  assert.equal(s.context.document.activeElement,target);
  assert.equal(dialog.parentReturn,null);
 }
});
test('an unrealized or hidden history target retains its pending exact return',()=>{
 const s=create(),body={};const hidden={focus(){}};
 s.context.FMTOKEN='123';s.context.document={body,activeElement:body,getElementById:()=>hidden};
 const pending=s.core.historyFocus={key:s.core.historyKey(8,'123'),id:'origin'};
 s.core.restoreHistoryFocus();assert.equal(s.core.historyFocus,pending);
});
test('a component revealing its hidden menu leaf completes the history handoff in the same refresh',()=>{
 const s=create(),body={};let revealed=false;
 const target={id:'menu-leaf',focus(){if(revealed)s.context.document.activeElement=this;}};
 s.context.FMTOKEN='123';s.context.document={body,activeElement:body,getElementById:()=>target};
 s.core.historyFocus={key:s.core.historyKey(8,'123'),id:'menu-leaf'};
 s.core.onRefresh(()=>{revealed=true;target.focus();});s.core.onRefresh(s.core.restoreHistoryFocus);
 s.core.runAfterRefresh();assert.equal(s.context.document.activeElement,target);assert.equal(s.core.historyFocus,null);
 s.context.document.activeElement=body;s.core.runAfterRefresh=()=>s.core.restoreHistoryFocus();s.core.runAfterRefresh();assert.equal(s.context.document.activeElement,body);
 // Execute the production refresh-hook order, rather than testing a different
 // ordering that leaves the browser's actual deferred repair unobserved.
 assert.ok(source.indexOf('FM.core.onRefresh(FM.navigator.focusBox);')<source.indexOf('FM.core.onRefresh(FM.core.restoreHistoryFocus);'));
});

test('intermediate native Inbox cannot consume a message return while the own command is in flight',async()=>{const s=create();s.core.historyReady=true;let finish;const reply=new Promise(r=>finish=r),work=s.core.historyCommand('back',()=>reply);await Promise.resolve();const move=s.core.historyMove;assert.equal(move.inFlight,true);assert.equal(s.core.historyArrived(move,8,'different-page'),false);finish();await work;assert.equal(move.inFlight,false);assert.equal(s.reads,1);assert.equal(s.core.historyArrived(move,8,'different-page'),true);});
test('new input prevents a completed older history command from installing another focus handoff',async()=>{const s=create();s.core.historyReady=true;let finish;const reply=new Promise(r=>finish=r),work=s.core.historyCommand('back',()=>reply);await Promise.resolve();s.core.historyMove=null;finish();await work;assert.equal(s.reads,0);assert.equal(s.core.historyMove,null);});

test('a verified message return recovers its exact action across a smaller native slot and renewed binding',()=>{
 const s=create(),before='190#binding:1\x1f319#binding:7\x1fmsgview:open',after='190#binding:2\x1f319#binding:10\x1fmsgview:open';
 s.core.rememberHistoryFocus(2,before,'offer-action','80448');
 s.core.rememberHistoryFocus(2,'190#binding:1\x1f319#binding:7','message-row',null);
 s.core.rememberHistoryFocus(1,'190\x1f242','offer-editor',null);
 assert.equal(s.core.historyOriginPositions({index:2,token:before,message:'80449'},1),null);
 assert.equal(s.core.historyOriginPositions({index:2,token:'190\x1f555\x1fmsgview:open',message:'80448'},1),null);
 const origin=s.core.historyOriginPositions({index:2,token:before,message:'80448'},1);
 // Actual native branch truncation removes the old slot before its return.
 s.core.historyPos={};s.core.historyMessagePos={};s.core.restoreHistoryOrigin(origin);
 assert.equal(s.core.historyTarget(1,after,'<button data-fm-message-view-id="80448">'), 'offer-action');
 assert.equal(s.core.historyTarget(1,'190\x1f319',''), 'message-row');
 assert.equal(s.core.historyTarget(1,after,'<button data-fm-message-view-id="80449">'), null);
 assert.equal(s.core.historyTarget(1,'190\x1f555\x1fmsgview:open','<button data-fm-message-view-id="80448">'), undefined);
});

test('another selected message cannot inherit the action cursor of a recycled message slot',()=>{
 const s=create(),token='190\x1f319\x1fmsgview:open';
 s.core.rememberHistoryFocus(1,token,'old-action','80448');
 assert.equal(s.core.historyTarget(1,token,'<button data-fm-message-view-id="80449">'),null);
 s.core.rememberHistoryFocus(1,token,'new-action','80449');
 assert.equal(s.core.historyTarget(1,token,'<button data-fm-message-view-id="80449">'),'new-action');
});

test('a native forward arrival retains the source action through a same-template rebind before its index changes',()=>{
 const s=create(),source='190#binding:1\x1f314#binding:10',destination='190#binding:1\x1f314#binding:20';
 s.core.nativeReturn={from:4,token:source,id:'mci-link',message:null,until:25000};
 s.core.rememberHistoryFocus(4,destination,'surviving-header',null);
 assert.ok(s.core.confirmNativeArrival(5));
 assert.equal(s.core.historyTarget(4,'190#binding:2\x1f314#binding:30',''),'mci-link');
});
test('native origin retention preserves the exact message identity for later composite history',()=>{
 const s=create(),token='190\x1f319\x1fmsgview:open';
 s.core.nativeReturn={from:2,token,id:'player-link',message:'80448',until:25000};s.core.confirmNativeArrival(3);
 assert.equal(s.core.historyTarget(2,token,'<button data-fm-message-view-id="80448">'),'player-link');
 assert.equal(s.core.historyTarget(2,token,'<button data-fm-message-view-id="80449">'),null);
});
test('native arrival retains the dispatched message return snapshot after an intermediate Inbox consumed live state',()=>{
 const s=create(),token='190\x1f319\x1fmsgview:open',returnState={message:'81482',search:{query:'Cerci'}};
 s.context.FM.msgview={returnMessageId:null};
 s.core.nativeReturn={from:5,token,id:'player-link',message:'81482',returnState,until:25000};
 s.core.confirmNativeArrival(6);
 const key=s.core.historyKey(5,token);assert.equal(s.core.historyMessagePos[key].returnState,returnState);
 s.core.rememberHistoryFocus(5,token,'returned-player-link','81482');assert.equal(s.core.historyMessagePos[key].returnState,returnState);
});
test('a mismatched dispatched message snapshot is not attached to another native history message',()=>{
 const s=create(),token='190\x1f319\x1fmsgview:open';
 s.core.nativeReturn={from:5,token,id:'new-link',message:'44',returnState:{message:'22',search:{query:'old query'}},until:25000};
 s.core.confirmNativeArrival(6);assert.equal(s.core.historyMessagePos[s.core.historyKey(5,token)].returnState,null);
});
test('a new native message at a reused slot retires the preceding message return snapshot',()=>{
 const s=create(),token='190\x1f319\x1fmsgview:open',key=s.core.historyKey(5,token);
 s.core.historyMessagePos[key]={message:'22',id:'old',returnState:{message:'22'}};
 s.core.rememberHistoryFocus(5,token,'new','44');assert.equal(s.core.historyMessagePos[key].returnState,null);
});
test('native earlier-slot provenance transfers the dispatch-time message return context with its exact NewsItem',()=>{
 const s=create(),token='190\x1f319\x1fmsgview:open',state={message:'81482',search:{query:'Cerci'}};
 s.core.rememberHistoryFocus(5,token,'player-link','81482',state);
 const origin=s.core.historyOriginPositions({index:5,token,message:'81482'},3);assert.ok(origin);
 s.core.restoreHistoryOrigin(origin);
 assert.equal(s.core.historyMessagePos[s.core.historyKey(3,token)].returnState,state);
 assert.equal(s.core.historyOriginPositions({index:5,token,message:'44'},3),null);
});
test('an expired, cancelled or non-forward native return cannot overwrite a newer cursor',()=>{
 const s=create(),token='190\x1f314';s.core.rememberHistoryFocus(4,token,'new-choice',null);
 const origin={from:4,token,id:'old-choice',until:25000};s.core.nativeReturn=origin;
 assert.equal(s.core.confirmNativeArrival(4),null);assert.equal(s.core.confirmNativeArrival(3),null);
 s.advance(25001);assert.equal(s.core.confirmNativeArrival(5),null);s.core.nativeReturn=null;s.advance(0);assert.equal(s.core.confirmNativeArrival(5),null);
 assert.equal(s.core.historyTarget(4,token,''),'new-choice');
});

test('only a confirmed destination can satisfy a queued screen event', () => {
 const {core} = create(true);
 core.historyMove = {from: 8, direction: 'back', fromKey: '8|123'};
 core.refreshing = true;
 const token = '456#binding:1\x1fnames:4';
 core.refreshOrDefer(false, token);
 core.acknowledgeHistoryScreen({t: token, history: null});
 assert.equal(core.pending, true);
 core.acknowledgeHistoryScreen({t: token.replace('names:4', 'names:3'), history: 7});
 assert.equal(core.pending, true);
 core.acknowledgeHistoryScreen({t: token, history: 7});
 assert.equal(core.pending, false);
 assert.equal(core.pendingScreen, null);
});

test('a matching history response preserves other refreshes and newer input', () => {
 const {core} = create(true);
 const body = {t: '456', history: 7};
 core.historyMove = {from: 8, direction: 'back', fromKey: '8|123'};
 core.refreshing = true;
 core.refreshOrDefer(false, body.t);
 core.refreshOrDefer(true);
 core.acknowledgeHistoryScreen(body);
 assert.equal(core.pending, true);
 assert.equal(core.pendingScreen, null);
 core.pending = false;
 core.refreshOrDefer(false, body.t);
 core.historyMove = null;
 core.acknowledgeHistoryScreen(body);
 assert.equal(core.pending, true);
});

for (const direction of ['back', 'forward']) {
 test('one final history read coalesces the command and native updates for ' + direction, async () => {
  const {core} = create(true);
  core.historyReady = true;
  const refresh = core.refresh;
  const reads = [];
  core.refresh = function (hard, neutral) {
   if (core.historyMove?.inFlight) return refresh(hard, neutral);
   reads.push([hard, neutral]);
  };
  let finish;
  const reply = new Promise(resolve => finish = resolve);
  const work = core.historyCommand(direction, () => reply.then(() => core.refresh()));
  await Promise.resolve();
  core.refreshOrDefer(true);
  core.refresh(true, true);
  assert.deepEqual(reads, []);
  assert.equal(core.pending, true);
  finish();
  await work;
  assert.deepEqual(reads, [[true, false]]);
  assert.equal(core.pending, false);
  assert.equal(core.historyMove.inFlight, false);
 });
}

test('cancelling a history handoff releases a deferred screen update without reviving focus', async () => {
 const {core} = create(true);
 core.historyReady = true;
 const refresh = core.refresh;
 let reads = 0;
 core.refresh = function (hard, neutral) {
  if (core.historyMove?.inFlight) return refresh(hard, neutral);
  reads++;
 };
 let finish;
 const work = core.historyCommand('back', () => new Promise(resolve => finish = resolve));
 await Promise.resolve();
 core.refreshOrDefer();
 core.historyMove = null;
 finish();
 await work;
 assert.equal(reads, 1);
 assert.equal(core.historyMove, null);
 assert.equal(core.pending, false);
});

function openingRefresh(){const context={FM:{msgview:{opening:1}}};vm.runInNewContext(source.slice(start,end+3),context);return context.FM.core;}

function nativeOrigin(active,owner='world',history=false){
 const s=create(),root={hasAttribute:name=>name==='data-fm-history'&&history};
 s.context.FMTOKEN='190#binding:1\x1f314#binding:2';s.context.document={activeElement:active,getElementById:id=>id==='world'?root:null,querySelector:()=>null};s.context.FM.dropdown={own:()=>owner};return s;
}
const nativeChain=()=>({id:'',tagName:'SELECT',hasAttribute:name=>name==='data-chain'||name==='data-dd',closest:()=>({})});
test('a hierarchical native navigation retains its owning root before the idless chain is removed',()=>{
 const s=nativeOrigin(nativeChain());s.core.rememberNativeAction('world',true);assert.equal(s.core.nativeReturn.id,'world');assert.equal(s.core.historyTarget(8,'190#binding:9\x1f314#binding:10',''),'world');
 s.core.rememberHistoryFocus(8,s.context.FMTOKEN,'surviving-header',null);s.core.confirmNativeArrival(9);assert.equal(s.core.historyTarget(8,s.context.FMTOKEN,''),'world');
});
test('a dropdown cannot borrow another owner or an unrelated focused control as its history origin',()=>{
 for(const [active,owner] of [[nativeChain(),'other'],[{id:'chosen',tagName:'BUTTON',hasAttribute:()=>false},'world'],[{...nativeChain(),tagName:'DIV'},'world']]){const s=nativeOrigin(active,owner);s.core.rememberNativeAction('world',true);assert.equal(s.core.nativeReturn.id,null);assert.equal(Object.keys(s.core.historyPos).length,0);}
});
test('ordinary focused native buttons use the same exact source-slot memory',()=>{
 const s=nativeOrigin({id:'world'});s.core.rememberNativeAction('world');assert.equal(s.core.nativeReturn.id,'world');assert.equal(s.core.historyTarget(8,s.context.FMTOKEN,''),'world');
});
test('a history button or an unavailable native history index never creates a forward-return origin',()=>{
 const s=nativeOrigin({id:'world'},'world',true);s.core.rememberNativeAction('world');assert.equal(s.core.nativeReturn,null);assert.equal(Object.keys(s.core.historyPos).length,0);
 const missing=nativeOrigin(nativeChain());missing.core.historyIndex=null;missing.core.rememberNativeAction('world',true);assert.equal(missing.core.nativeReturn,null);
});
test('a chained native owner is checked with the existing encoded transport identity',()=>{
 const s=nativeOrigin(nativeChain(),'world%3Acontext');s.context.document.getElementById=id=>id==='world:context'?{hasAttribute:()=>false}:null;
 s.core.rememberNativeAction('world:context',true);assert.equal(s.core.nativeReturn.id,'world:context');
});
test('a body request beginning after message dispatch is queued without touching native handles',()=>{const core=openingRefresh();core.refresh(false,true);assert.equal(core.refreshing,false);assert.equal(core.pending,true);assert.equal(core.pendingNeutral,true);});
test('refreshes queued behind a message command preserve hard and nonneutral intent',()=>{const core=openingRefresh();core.refresh(false,true);core.refresh(true,false);core.refresh(false,true);assert.equal(core.refreshing,false);assert.equal(core.pending,true);assert.equal(core.pendingHard,true);assert.equal(core.pendingNeutral,false);});
test('a body overtaken by a native screen event cannot replace the title or focus',async()=>{
 const {context,core,logs}=create(true);
 context.AbortController=AbortController;
 context.document={title:'Inbox'};
 const requests=[];
 context.fetch=url=>{
  requests.push(url);
  if(requests.length>1)return new Promise(()=>{});
  const headers=new Map([['X-FM-Token','inbox'],['X-FM-Title','Old+Inbox']]);
  return Promise.resolve({ok:true,headers:{get:key=>headers.get(key)??null},text:async()=>'<button>Old inbox</button>'});
 };
 const refresh=core.refresh,calls=[];
 core.refresh=(...args)=>{calls.push(args);refresh(...args);};
 core.screenEventOwner='inbox';
 core.refresh(true,false);
 const olderBody=core.bodyRequest;
 core.screenEventOwner='database';
 core.screenEventRevision++;
 core.consumeScreenEvent('database', 0);
 core.refresh(false,true);
 await olderBody;
 assert.equal(context.document.title,'Inbox');
 assert.deepEqual(logs,[]);
 assert.deepEqual(requests,['/body?c=1','/body?c=1']);
 assert.deepEqual(calls.at(-1),[true,false]);
 assert.equal(core.pending,false);
});
test('a superseded retry cannot replace a newer screen after recovery', async () => {
 const s = create(true);
 const {context, core} = s;
 context.AbortController = AbortController;
 context.FMTOKEN = 'inbox';
 let attempts = 0;
 context.fetch = async () => {
  attempts++;
  if (attempts === 1) throw Error('Disconnected');
  return {ok:true, headers:{get:name=>name==='X-FM-Token'?'inbox':null}, text:async()=>'<p>New inbox</p>'};
 };
 const body = {id:'',matches:()=>false};
 context.document = {body,activeElement:body,getElementById:id=>id==='fmroot'?{}:null,querySelector:()=>null};
 context.FM.dialog = {beforeRefresh(){}};
 context.FM.conversation = {restore(){}};
 context.Idiomorph = {morph(){}};
 let replacements = 0;
 core.replaceBody = () => { replacements++; };
 core.refresh(true);
 await core.bodyRequest;
 assert.equal(core.refreshFails,1);
 core.refresh();
 await core.bodyRequest;
 assert.equal(core.refreshFails,0);
 s.advance(1500);
 s.expire();
 await core.bodyRequest;
 assert.equal(attempts,2);
 assert.equal(replacements,1);
});

test('failed body reads cannot authorize a history command from the former index', async () => {
 const s = create(true);
 s.context.AbortController = AbortController;
 s.context.FMTOKEN = 'old-inbox';
 s.core.historyReady = true;
 s.context.fetch = async () => { throw Error('Disconnected'); };
 s.core.refresh();
 await s.core.bodyRequest;
 let sends = 0;
 const move = s.core.historyCommand('back', () => sends++);
 await Promise.resolve();
 assert.equal(sends,0);
 s.land(4);
 await move;
 assert.equal(sends,1);
 assert.equal(s.core.historyMove.from,4);
});

test('a transient failure still receives its scheduled retry without another read', async () => {
 const s = create(true);
 s.context.AbortController = AbortController;
 s.context.FMTOKEN = 'inbox';
 let attempts = 0;
 s.context.fetch = async () => { attempts++; throw Error('Disconnected'); };
 s.core.refresh();
 await s.core.bodyRequest;
 for (let i = 1; i <= 4; i++) {
  s.advance(1500 * i);
  s.expire();
  await s.core.bodyRequest;
 }
 assert.equal(attempts,4);
 assert.equal(s.core.refreshing,false);
 assert.equal(s.timers.size,0);
});

for (const caseName of ['queued hard', 'in-flight hard', 'soft']) {
test('a ' + caseName + ' refresh deferred by a popup is applied once', async () => {
 const {context, core} = create(true);
 context.AbortController = AbortController;
 context.FMTOKEN = 'match';
 context.FM.dropdown = {pending: null};
 context.FM.dialog = {beforeRefresh() {}};
 context.FM.conversation = {restore() {}};
 const body = {id: '', matches: () => false};
 const root = {};
 context.document = {body, activeElement: body, getElementById: id => id === 'fmroot' ? root : null,
  querySelector: () => null};
 const reads = [];
 context.Idiomorph = {morph() { reads.push('morph'); }};
 core.replaceBody = () => reads.push('replace');
 context.fetch = async () => ({
  ok: true,
  headers: {get: name => name === 'X-FM-Token' ? 'match' : null},
  text: async () => '<button>Pause</button>'
 });
 core.refresh(caseName === 'in-flight hard');
 core.refresh(caseName === 'queued hard');
 context.FM.dropdown.pending = {id: 'picker'};
 await core.bodyRequest;
 assert.equal(core.ddpend, true);
 context.FM.dropdown.pending = null;
 core.refresh();
 await core.bodyRequest;
 const first = caseName === 'soft' ? 'morph' : 'replace';
 assert.deepEqual(reads, [first]);
 assert.equal(core.pendingHard, false);
 assert.equal(core.pendingScreen, null);
 assert.equal(core.ddpend, false);
 core.refresh();
 await core.bodyRequest;
 assert.deepEqual(reads, [first, 'morph']);
});
}

test('an in-place body read does not revive a remembered control while the reader is browsing', async () => {
 const {context, core, logs} = create(true);
 const body = {id: '', matches: () => false};
 const play = {id: 'play', focus() { context.document.activeElement = this; }};
 const controls = {fmroot: {}, play};
 context.AbortController = AbortController;
 context.document = {
  body,
  activeElement: body,
  getElementById: id => controls[id] || null,
  querySelector: () => null,
 };
 context.Idiomorph = {morph() {}};
 context.FM.dialog = {beforeRefresh() {}};
 context.FM.conversation = {restore() {}};
 context.FMTOKEN = 'match\x1fnames:1';
 core.rememberPosition('match',play.id);
 core.rememberPosition('destination',play.id);
 let incoming = 'match\x1fnames:2';
 context.fetch = async () => ({
  ok: true,
  headers: {get: name => name === 'X-FM-Token' ? encodeURIComponent(incoming) : null},
  text: async () => '<button id="play">Pause</button>',
 });
 core.refresh();
 await core.bodyRequest;
 assert.equal(context.document.activeElement, body);
 assert.equal(context.FMTOKEN, incoming);
 incoming = 'destination';
 core.refresh();
 await core.bodyRequest;
 assert.equal(context.document.activeElement, play, 'A real screen arrival retains focus memory');
 assert.deepEqual(logs, []);
});
test('names preceding a native overlay preserve the cursor and ordering of its observations', () => {
 const {core} = create();
 for (const overlay of ['filter:open','navigator:open','menu:open']) {
  const first = '42#binding:1\x1fnames:3\x1f' + overlay;
  const current = first.replace('names:3','names:30');
  core.rememberPosition(first, 'opener');
  assert.equal(core.pos.get(core.screenIdentity(current)), 'opener');
  assert.equal(core.coversScreen(current, first), true);
  assert.equal(core.coversScreen(first, current), false);
  assert.equal(core.coversScreen(current.replace('binding:1','binding:2'), first), false);
  assert.equal(core.coversScreen(current + '\x1fother', first), false);
  assert.equal(core.coversScreen(current.replace('names:30','names:30a'), first), false);
 }
});
test('changing overlay signatures cannot exhaust native or message history', () => {
 const {core} = create();
 const inbox = '42#binding:1';
 const message = inbox + '\x1fmsgview:open';
 core.rememberHistoryFocus(8, inbox, 'row');
 core.rememberHistoryFocus(8, message, 'reply', '45');
 const first = message + '\x1fmenu:0:details';
 core.rememberHistoryFocus(8, first, 'details', '45');
 for (let i = 0; i < 512; i++) {
  const signature = ['filterpopup:team|','menu:0:','bmedit:'][i % 3] + i;
  core.rememberHistoryFocus(8, inbox + '\x1f' + signature, 'item-' + i);
 }
 assert.equal(Object.keys(core.historyPos).length, 514);
 assert.equal(core.historyTarget(8, first, ''), undefined);
 assert.equal(core.historyMessagePos[core.historyKey(8, first)], undefined);
 assert.equal(core.historyTarget(8, inbox, ''), 'row');
 assert.equal(core.historyTarget(8, message, '<span data-fm-message-view-id="45">'), 'reply');
 assert.equal(core.historyTarget(8, inbox + '\x1fmenu:0:511', ''), 'item-511');
});
test('recent cursor positions stay bounded while exact history survives eviction', () => {
 const {core} = create();
 core.rememberPosition('old','first');
 core.rememberHistoryFocus(4,'old','first');
 for (let i = 0; i < 511; i++) core.rememberPosition('player#binding:' + i,'row' + i);
 core.rememberPosition('player#binding:0\x1fnames:7','updated');
 core.rememberPosition('new','last');
 assert.equal(core.pos.size,512);
 assert.equal(core.pos.has('old'),false);
 assert.equal(core.pos.get('player#binding:0'),'updated');
 assert.equal(core.pos.get('new'),'last');
 assert.equal(core.historyPos[core.historyKey(4,'old')],'first');
});
test('a failed refresh component is logged while later accessibility hooks continue',()=>{const s=create();let later=0;s.core.onRefresh(()=>{throw Error('Controlled component failure');});s.core.onRefresh(()=>later++);s.core.runAfterRefresh();assert.equal(later,1);assert.equal(s.logs.length,1);assert.match(s.logs[0],/afterRefresh hook 0 failed: Controlled component failure/);});
