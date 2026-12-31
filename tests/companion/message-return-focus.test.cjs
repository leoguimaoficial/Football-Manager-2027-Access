// Game-independent tests of the actual inherited FM.msgview object. These DOM
// inputs exercise coordination only; native behavior is qualified separately.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const test=require('node:test'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.resolve(__dirname,'../../FM27Access.Plugin/Server/app.js'),'utf8');
const start=source.indexOf('FM.msgview = {'),end=source.indexOf('\n};',start);
assert.ok(start>=0&&end>start,'Load the complete production message-view object');
function create({same=false,unread=false}={}){
 const document={body:{id:'body'},activeElement:null};let rows=[];
 const filter={id:'unread-filter',getAttribute:name=>name==='role'?'tab':name==='aria-selected'?String(unread):null,hasAttribute:()=>false,focus(){document.activeElement=this;}};
 document.querySelectorAll=()=>rows;
 document.querySelector=selector=>selector==='[data-fm-msg-unread-filter]'?filter:null;
 document.getElementById=id=>id==='fmroot'?{innerHTML:'actual list placeholder'}:rows.find(r=>r.id===id)||null;
 const context={document,FMTOKEN:same?'Messages':'Portal',encodeURIComponent,setTimeout:fn=>fn(),hasMenu:()=>false,
  hasMsgView:t=>t.includes('msgview:'),stripMsgView:t=>t.replace(/\x1fmsgview:open/,''),
  FM:{core:{msgStash:null,screenIdentity:t=>t.replace(/\x1fnames:\d+/,''),command(){return Promise.resolve();},refresh(){},actResult(){}},messages:{refocus:e=>e.focus()}}};
 const visit=source.indexOf('captureVisit: function');
 vm.runInNewContext('Object.assign(FM.core,{'+source.slice(visit,source.indexOf('  command: function',visit))+'});',context);
 vm.runInNewContext(source.slice(start,end+3),context,{filename:'production-message-view.js'});
 function setRows(values){rows=values.map(([id,message])=>({id,closest:()=>({getAttribute:name=>name==='data-fm-message-id'?message:null}),focus(){document.activeElement=this;}}));return rows;}
 function open(){setRows([['old-first','11'],['old-origin','22'],['old-last','33']]);context.FM.msgview.open('old-origin');context.FM.msgview.viewObserved=true;}
 function land(values){context.FMTOKEN='Messages';setRows(values);document.activeElement=document.body;context.FM.msgview.refreshUnread();context.FM.msgview.restoreUnreadFocus();}
 return{document,view:context.FM.msgview,context,filter,setRows,open,land,focus:()=>document.activeElement?.id};
}
function readingPane(){
 const s=create({same:true}), timers=new Map(), calls=[];
 let next=0;
 const pane={textContent:'Old',focus(){s.document.activeElement=this;}};
 s.document.querySelector=selector=>selector==='[data-fm-msg-body]'?pane:null;
 s.context.setTimeout=fn=>{timers.set(++next,fn);return next;};
 s.context.clearTimeout=id=>timers.delete(id);
 const offset=source.indexOf('FM.messages = {');
 vm.runInNewContext(source.slice(offset,source.indexOf('\n};',offset)+3),s.context);
 s.context.FM.core.command=(url,reply,failed)=>calls.push({url,reply,failed});
 s.context.FM.core.fetchSeq=0;
 return {...s,pane,timers,calls,messages:s.context.FM.messages};
}
test('a reading pane has only one pending poll through interleaved body and command replies',()=>{
 const s=readingPane();
 s.messages.open('first');
 s.messages.focusBody();
 s.calls[0].reply('Activated first');
 s.context.FM.core.fetchSeq++;
 s.messages.focusBody();
 assert.equal(s.timers.size,1);
 s.pane.textContent='New';
 s.messages.focusBody();
 assert.equal(s.timers.size,0);
 assert.equal(s.document.activeElement,s.pane);
});
test('a delayed reading pane cannot focus a body on a different screen',()=>{
 const s=readingPane();
 s.messages.open('first');
 s.context.FMTOKEN='Another screen';
 s.pane.textContent='Another owner';
 s.messages.focusBody();
 assert.equal(s.document.activeElement,null);
 assert.equal(s.messages.wantBody,false);
});
test('Alt+Left cannot follow an email button reused on another reading surface',()=>{
 const s=readingPane();
 const region={id:'new-list',focus(){s.document.activeElement=this;}};
 const lookup=s.document.querySelector;
 s.document.querySelector=selector=>selector==='[data-fm-msg-list]'?region:lookup(selector);
 s.setRows([['first','11']]);
 s.messages.open('first');
 s.calls[0].reply('Activated first');
 s.context.FM.core.fetchSeq++;
 s.pane.textContent='New';
 s.messages.focusBody();
 s.messages.goLabel();
 assert.equal(s.focus(),'first');
 s.context.FMTOKEN='Other inbox';
 s.setRows([['first','99']]);
 s.messages.goLabel();
 assert.equal(s.focus(),'new-list');
});
test('opening a new email cannot move focus away from a later cursor choice',()=>{
 const s=readingPane();
 const [first,next]=s.setRows([['first','11'],['next','22']]);
 first.focus();
 s.messages.open('first');
 next.focus();
 s.calls[0].reply('Activated first');
 s.context.FM.core.fetchSeq++;
 s.pane.textContent='New';
 s.messages.focusBody();
 assert.equal(s.document.activeElement,next);
 assert.equal(s.messages.wantBody,false);
});
test('an old reading pane reply cannot schedule a poll for a newer message',()=>{
 const s=readingPane();
 s.messages.open('first');
 s.messages.open('second');
 s.calls[0].reply('Activated first');
 assert.equal(s.timers.size,0);
 s.context.FM.core.fetchSeq++;
 s.calls[1].reply('Activated second');
 assert.equal(s.timers.size,1);
 s.pane.textContent='First message';
 s.messages.focusBody();
 assert.equal(s.document.activeElement,null);
 assert.equal(s.messages.wantBody,true);
 s.context.FM.core.fetchSeq++;
 s.pane.textContent='Second message';
 s.messages.focusBody();
 assert.equal(s.document.activeElement,s.pane);
 assert.equal(s.messages.current.id,'second');
 assert.equal(s.timers.size,0);
});

for (const change of ['after command', 'during delay', 'new message', 'same inbox', 'user choice']) {
 test('the deferred unread refresh respects its owner and visit during ' + change, async () => {
  const s = create({same:true, unread:true});
  s.filter.getAttribute = () => null;
  s.filter.hasAttribute = name => name === 'data-fm-selected';
  const timers = [], replies = [], reads = [];
  s.context.setTimeout = fn => timers.push(fn);
  s.context.FM.core.command = (url, reply) => { replies.push(reply); return Promise.resolve(); };
  s.context.FM.core.refresh = hard => reads.push(hard);
  s.open();
  await new Promise(setImmediate);
  reads.length = 0;
  s.view.refreshUnread();
  assert.equal(replies.length, 2);
  if (change === 'after command') s.context.FMTOKEN = 'Other';
  replies[1]('Activated Unread');
  if (change === 'during delay') s.context.FMTOKEN = 'Other';
  if (change === 'new message') s.view.open('old-last');
  if (change === 'user choice') s.view.cancelPendingFocus();
  timers.forEach(fn => fn());
  assert.deepEqual(reads, ['same inbox', 'user choice'].includes(change) ? [true] : []);
  assert.equal(s.view.restoreUnreadRow, change === 'same inbox');
 });
}
test('Portal to Messages restores the same native message despite changed DOM ids',()=>{const s=create();s.open();s.land([['new-first','11'],['new-origin','22'],['new-last','33']]);assert.equal(s.focus(),'new-origin');});
test('a retained message follows its native identity after a same-inbox reorder',()=>{const s=create({same:true});s.open();s.land([['new-first','11'],['new-last','33'],['new-origin','22']]);assert.equal(s.focus(),'new-origin');});
test('Unread removal preserves the inherited next-row position',()=>{const s=create({same:true,unread:true});s.open();s.land([['new-first','11'],['next-unread','33']]);assert.equal(s.focus(),'next-unread');});
test('a pressed Unread button with the read row already removed restores the next subject directly',()=>{
 const s=create({same:true,unread:true});
 s.filter.getAttribute=name=>name==='aria-pressed'?'true':null;
 s.filter.hasAttribute=name=>name==='data-fm-selected';
 const requests=[];
 s.context.FM.core.command=url=>{requests.push(url);return Promise.resolve();};
 s.open();
 s.land([['new-first','11'],['next-unread','33']]);
 assert.equal(s.focus(),'next-unread');
 assert.equal(requests.filter(url=>url.startsWith('/activate')).length,0);
});
test('a late unread reorder follows the actual next message instead of the recycled row id',()=>{
 const s=create({same:true,unread:true});
 s.open();
 s.land([['first','11'],['next-unread','33']]);
 s.setRows([['next-unread','44'],['moved','33']]);
 s.document.activeElement=s.document.body;
 s.view.restoreUnreadFocus();
 assert.equal(s.focus(),'moved');
});
test('a departed next unread message cannot steal focus through a reused id',()=>{
 const s=create({same:true,unread:true});
 s.open();
 s.land([['first','11'],['next-unread','33']]);
 s.setRows([['next-unread','44']]);
 s.document.activeElement=s.document.body;
 s.view.restoreUnreadFocus();
 assert.equal(s.focus(),'body');
});
test('a still-focused recycled subject with no unique record falls back to the inbox filter',()=>{
 for (const replacements of [[['next-unread','44']],[['next-unread','44'],['one','33'],['two','33']]]) {
  const s=create({same:true,unread:true});
  s.context.FM.core.canFocus=control=>control===s.filter;
  s.open();
  s.land([['first','11'],['next-unread','33']]);
  s.setRows(replacements)[0].focus();
  s.view.restoreUnreadFocus();
  assert.equal(s.focus(),'unread-filter');
 }
});
test('the final unread message returns to the selected empty native filter',()=>{const s=create({same:true,unread:true});s.open();s.land([]);assert.equal(s.focus(),'unread-filter');});
test('an ambiguous native identity never arbitrarily chooses one duplicate',()=>{const s=create();s.open();s.land([['first','11'],['duplicate-one','22'],['duplicate-two','22']]);assert.equal(s.focus(),'first');});
test('late lost focus revalidates the native record instead of a recycled DOM id',()=>{const s=create({same:true});s.open();s.land([['new-first','11'],['returned','22']]);s.setRows([['returned','44'],['actual-message','22']]);s.document.activeElement=s.document.body;s.view.restoreUnreadFocus();assert.equal(s.focus(),'actual-message');});
test('a subsequent explicit cursor choice prevents late focus stealing',()=>{const s=create({same:true});s.open();s.land([['first','11'],['returned','22']]);const [chosen]=s.setRows([['chosen','33'],['new-origin','22']]);s.view.returnFocus=null;chosen.focus();s.view.restoreUnreadFocus();assert.equal(s.focus(),'chosen');});
test('a different native inbox identity invalidates the remembered return',()=>{const s=create({same:true});s.open();s.land([['first','11'],['returned','22']]);s.context.FMTOKEN='Other-native-owner';s.document.activeElement=s.document.body;s.view.restoreUnreadFocus();assert.equal(s.focus(),'body');assert.equal(s.view.returnFocus,null);});
test('a confirmed native close releases the preceding HTML stash',()=>{const s=create();s.open();assert.ok(s.context.FM.core.msgStash);s.land([['first','11'],['returned','22']]);assert.equal(s.context.FM.core.msgStash,null);});
test('an intermediate inbox before the view opens keeps the original stash',()=>{const s=create();s.open();s.view.viewObserved=false;s.context.FMTOKEN='Messages';s.view.refreshUnread();assert.ok(s.context.FM.core.msgStash);assert.equal(s.view.refreshAfterClose,true);});

function pending(){
 const s=create({same:true});let finish,fail;const sent=[],feedback=[];let refreshes=0;
 s.context.FM.core.refreshing=true;
 s.context.FM.core.bodyVisit = 0;
 s.context.FM.core.screenEventRevision = 0;
 s.context.FM.core.waitForHistoryBody=()=>new Promise((resolve,reject)=>{finish=resolve;fail=reject;});
 s.context.FM.core.command=(url,reply)=>{sent.push(url);return new Promise(resolve=>{s.reply=text=>{reply(text);resolve(text);};});};
 s.context.FM.core.actResult=text=>feedback.push(text);
 s.context.FM.core.refresh=()=>refreshes++;
 s.setRows([['old-origin','22']]);
 const work=s.view.open('old-origin');
 return{...s,work,sent,feedback,reply:text=>s.reply(text),refreshes:()=>refreshes,land(values){s.setRows(values);s.context.FM.core.refreshing=false;finish();},fail:()=>fail(Error('body unavailable'))};
}
test('an in-flight real-body boundary defers one dispatch and resolves the same native message under its new DOM id',async()=>{const s=pending();assert.equal(s.sent.length,0);assert.equal(s.context.FM.core.msgStash,null);s.land([['recycled','33'],['new-origin','22']]);await s.work;assert.equal(s.sent.length,1);assert.match(s.sent[0],/id=new-origin&/);assert.equal(s.view.returnMessageId,'22');assert.equal(s.view.pendingOpen,null);});
test('a departed or ambiguous message never turns into the current row at the previous position',async()=>{for(const rows of [[['old-origin','33']],[['one','22'],['two','22']]]){const s=pending();s.land(rows);await s.work;assert.equal(s.sent.length,0);assert.equal(s.feedback.length,1);assert.equal(s.refreshes(),1);}});
test('later keyboard or pointer choice cancels an undispatched message intent',async()=>{const s=pending();s.view.pendingOpen=null;s.land([['new-origin','22']]);await s.work;assert.equal(s.sent.length,0);assert.equal(s.feedback.length,0);});
test('a changed native inbox cancels an undispatched message intent',async()=>{const s=pending();s.context.FMTOKEN='Different-native-inbox';s.land([['new-origin','22']]);await s.work;assert.equal(s.sent.length,0);assert.equal(s.feedback.length,0);});
test('a previous inbox visit cannot activate a message when the same inbox returns', async () => {
  for (const counter of ['screenEventRevision', 'bodyVisit']) {
    const s = pending();
    s.context.FMTOKEN = 'Other screen';
    s.context.FM.core[counter] = 1;
    s.context.FMTOKEN = 'Messages';
    s.context.FM.core[counter] = 2;
    s.land([['new-origin', '22']]);
    await s.work;
    assert.deepEqual(s.sent, []);
    assert.deepEqual(s.feedback, []);
    assert.equal(s.view.pendingOpen, null);
  }
});
test('a stale inbox failure cannot announce a missing message on a later visit', async () => {
  const s = pending();
  s.context.FM.core.bodyVisit = 2;
  s.fail();
  await s.work;
  assert.deepEqual(s.sent, []);
  assert.deepEqual(s.feedback, []);
  assert.equal(s.refreshes(), 0);
  assert.equal(s.view.pendingOpen, null);
});
test('a failed body read never dispatches or fabricates a message modal',async()=>{const s=pending();s.fail();await s.work;assert.equal(s.sent.length,0);assert.equal(s.feedback.length,1);assert.equal(s.refreshes(),1);assert.equal(s.context.FM.core.msgStash,null);});
test('a delayed continuation beyond its original deadline never dispatches',async()=>{const s=pending();s.view.pendingOpen.until=Date.now()-1;s.land([['new-origin','22']]);await s.work;assert.equal(s.sent.length,0);assert.equal(s.feedback.length,1);});
test('a definite native refusal refreshes the list and never retries the message action',async()=>{const s=pending();s.land([['new-origin','22']]);await s.work;s.reply('That element is no longer on screen. Refresh.');await Promise.resolve();assert.equal(s.sent.length,1);assert.equal(s.refreshes(),1);assert.equal(s.view.wantBody,false);assert.equal(s.context.FM.core.msgStash,null);assert.equal(s.view.opening,0);});
test('repeat presses cannot replace the message whose native selection is still in flight',async()=>{
 const s=create({same:true}),sent=[];
 let reply,reads=0;
 s.setRows([['first','11'],['second','22']]);
 s.context.FM.core.command=(url,handle)=>new Promise(resolve=>{
  sent.push(url);
  reply=text=>{handle(text);resolve(text);};
 });
 s.context.FM.core.refresh=()=>reads++;
 s.view.open('first');
 s.view.open('first');
 s.view.open('second');
 assert.equal(s.view.opening,1);
 assert.deepEqual(sent,['/message/open?id=first&screen=Messages']);
 assert.equal(s.view.returnMessageId,'11');
 assert.equal(reads,0);
 reply('');
 await Promise.resolve();
 assert.equal(s.view.opening,0);
 assert.equal(reads,1);
});
test('a completed request followed by an actual native inbox retires failed modal intent and old HTML',()=>{const s=create({same:true});s.view.wantBody=true;s.context.FM.core.msgStash={base:'Messages',html:'preceding list'};s.view.refreshAfterClose=true;s.view.returnMessageId='22';s.view.focusBody();assert.equal(s.view.wantBody,false);assert.equal(s.context.FM.core.msgStash,null);assert.equal(s.view.returnMessageId,null);});
test('an inbox observed while an opening command is still in flight cannot retire its intent',()=>{const s=create({same:true});s.view.wantBody=true;s.view.opening=1;s.context.FM.core.msgStash={html:'list'};s.view.focusBody();assert.equal(s.view.wantBody,true);assert.ok(s.context.FM.core.msgStash);});
test('a busy page without a native inbox is not proof that an uncertain open failed',()=>{const s=create({same:true});s.document.querySelector=()=>null;s.view.wantBody=true;s.context.FM.core.msgStash={html:'list'};s.view.focusBody();assert.equal(s.view.wantBody,true);assert.ok(s.context.FM.core.msgStash);});

test('late message-open observation preserves the exact confirmed history action focus',()=>{const s=create({same:true});s.context.FMTOKEN='Messages\x1fmsgview:open';s.setRows([['offer-origin','22']]);s.context.FM.core.historyKey=()=> '1|Messages/msgview:open';s.context.FM.core.historyFocus={key:'1|Messages/msgview:open',id:'offer-origin'};s.view.wantBody=true;s.view.focusBody();assert.equal(s.focus(),'offer-origin');assert.equal(s.view.wantBody,false);});
test('history focus from another native destination never replaces ordinary message-body focus',()=>{const s=create({same:true});s.context.FMTOKEN='Messages\x1fmsgview:open';const body={id:'actual-body',focus(){s.document.activeElement=this;}};s.document.querySelector=selector=>selector==='[data-fm-msg-body]'?body:null;s.context.FM.core.historyKey=()=> '2|Messages/msgview:open';s.context.FM.core.historyFocus={key:'1|Other',id:'old-action'};s.view.wantBody=true;s.view.focusBody();assert.equal(s.focus(),'actual-body');assert.equal(s.view.wantBody,false);});
test('an actual native message observed after a lost reply still receives body focus',()=>{const s=create({same:true}),body={focus(){s.document.activeElement=this;}};s.context.FMTOKEN='Messages\x1fmsgview:open';s.document.querySelector=q=>q==='[data-fm-msg-body]'?body:null;s.view.wantBody=true;s.context.FM.core.msgStash={html:'list'};s.view.focusBody();assert.equal(s.view.wantBody,false);assert.equal(s.view.viewObserved,true);assert.equal(s.document.activeElement,body);assert.ok(s.context.FM.core.msgStash);});

test('an exact history message recovers its original row after an intermediate Inbox consumed transient return state',()=>{
 const s=create({same:true});s.open();s.view.searchReturn={key:'0|Messages',query:'Cerci',closing:false};
 const saved={message:'22',returnState:s.view.historyReturnState()};s.view.opening=0;
 s.land([['unrelated','99']]);assert.equal(s.view.returnMessageId,null);
 const read=s.document.querySelector;s.context.FMTOKEN='Messages\x1fmsgview:open';
 s.document.querySelector=q=>q==='[data-fm-message-view-id]'?{getAttribute:()=> '22'}:read(q);
 s.view.restoreHistoryReturn(saved);assert.equal(s.view.returnMessageId,'22');assert.equal(s.view.searchReturn.query,'Cerci');assert.equal(s.view.refreshAfterClose,true);
 s.context.FMTOKEN='Messages';s.land([['unrelated','99'],['actual-origin','22']]);assert.equal(s.focus(),'actual-origin');
});
test('a different native message cannot inherit another history entry search or row',()=>{
 const s=create({same:true});s.open();const saved={message:'22',returnState:s.view.historyReturnState()};s.view.opening=0;s.view.clearUnreadReturn();
 s.document.querySelector=q=>q==='[data-fm-message-view-id]'?{getAttribute:()=> '44'}:null;
 s.view.restoreHistoryReturn(saved);assert.equal(s.view.returnMessageId,null);assert.equal(s.view.refreshAfterClose,false);
});
test('a history return snapshot cannot be mutated by a later search-close handoff',()=>{
 const s=create({same:true});s.open();s.view.searchReturn={key:'0|Messages',query:'Cerci',closing:false};
 const saved=s.view.historyReturnState();s.view.searchReturn.query='new query';s.view.searchReturn.closing=true;
 assert.equal(saved.search.query,'Cerci');assert.equal(saved.search.closing,false);
});

function searched(){
 const s=create(),query={value:'Conselhos'},read=s.document.querySelector;
 s.context.FM.core.historyKey=(index,token)=>index+'|'+token;
 s.document.querySelector=selector=>selector==='[data-fm-message-query]'?query:read(selector);
 s.open();s.context.FMTOKEN='Messages\x1fmsgview:open';s.view.beginClose();
 return{...s,query};
}
test('a searched dashboard result waits through the intermediate unfiltered Inbox before restoring its exact row',()=>{
 const s=searched();s.land([['unrelated-newest','11']]);assert.equal(s.focus(),'body');assert.equal(s.view.returnMessageId,'22');assert.equal(s.view.searchReturn.closing,true);
 s.context.FMTOKEN='Portal';s.setRows([['filtered-first','11'],['filtered-origin','22']]);s.view.refreshUnread();s.view.restoreUnreadFocus();
 assert.equal(s.focus(),'filtered-origin');assert.equal(s.view.searchReturn,null);
});
test('a new keyboard choice cancels a pending search return without stealing focus on its later native arrival',()=>{
 const s=searched(),chosen={id:'new-choice'};s.view.cancelSearchReturn();s.document.activeElement=chosen;s.context.FMTOKEN='Portal';s.setRows([['filtered-origin','22']]);s.view.refreshUnread();s.view.restoreUnreadFocus();
 assert.equal(s.focus(),'new-choice');assert.equal(s.view.searchReturn,null);
});
test('another query cannot consume a pending search result return',()=>{
 const s=searched();s.context.FMTOKEN='Portal';s.query.value='Different';s.setRows([['recycled-origin','22']]);s.document.activeElement=s.document.body;s.view.refreshUnread();s.view.restoreUnreadFocus();
 assert.equal(s.focus(),'body');assert.equal(s.view.returnMessageId,'22');
});
test('native search return restores disclosure context without moving a newer chosen focus',()=>{
 const s=searched(),chosen={id:'new-choice'},opener={id:'search-open'};
 s.query.getAttribute=name=>name==='data-fm-message-query-opener'?opener.id:null;s.query.id='query-field';s.view.cancelSearchReturn();
 s.context.FMTOKEN='Portal';s.document.activeElement=chosen;s.document.getElementById=id=>id===opener.id?opener:null;
 s.view.restoreSearchDisclosure();assert.equal(s.focus(),'new-choice');assert.equal(s.context.FM.core.revealedInput.field,'query-field');assert.equal(s.context.FM.core.revealedInput.opener,opener.id);
});

function openingDelivery(id='22') {
 const s=create({same:true});
 const token='Messages\x1fmsgview:open\x1fnames:3';
 const core=s.context.FM.core;
 const body={id:'body-text',focus(){s.document.activeElement=this;}};
 s.context.FMTOKEN=token;
 s.document.querySelector=selector=>selector==='[data-fm-message-view-id]'
  ? {getAttribute:()=>id} : selector==='[data-fm-msg-body]' ? body : null;
 Object.assign(core,{historyReady:true,historyKey:()=>token,screenEventOwner:'Messages'});
 Object.assign(s.view,{returnMessageId:'22',wantBody:true});
 return {...s,core,token,reply:{t:token,completeMessage:true}};
}

test('a matching screen notification during the message read is covered by the completed modal',()=>{
 const s=openingDelivery();
 Object.assign(s.core,{pending:true,pendingScreen:s.token});
 assert.equal(s.view.acknowledgeOpen(s.reply,false,false),true);
 assert.equal(s.core.pending,false);
 assert.equal(s.core.pendingScreen,null);
 s.view.focusBody();
 assert.equal(s.focus(),'body-text');
 assert.equal(s.view.consumeOpenEvent(s.token),false);
});

test('a completed message can cover one delayed opening notification only',()=>{
 const s=openingDelivery();
 s.view.acknowledgeOpen(s.reply,false,false);
 s.view.focusBody();
 assert.equal(s.view.consumeOpenEvent(s.token),true);
 assert.equal(s.view.consumeOpenEvent(s.token),false);
});

test('repeated Escape during a pending close sends one request and keeps the search return',async()=>{
 const s=searched(),sent=[];
 let resolve;
 s.context.FM.core.command=(url,reply)=>{
  sent.push(url);
  return new Promise(done=>{resolve=()=>{reply('');done();};});
 };
 const event={key:'Escape',preventDefault(){}};
 assert.equal(s.view.key(event),true);
 assert.equal(s.view.key({...event,repeat:true}),true);
 assert.equal(s.view.key(event),true);
 assert.deepEqual(sent,['/message/close']);
 assert.equal(s.view.searchReturn.closing,true);
 resolve();
 await Promise.resolve();
 assert.equal(s.view.searchReturn.closing,true);
});

test('an old close refusal cannot discard a new message search return',async()=>{
 const s=searched();
 let resolve;
 s.context.FM.core.command=(url,reply)=>new Promise(done=>{resolve=()=>{reply('Unavailable');done();};});
 s.view.close();
 s.context.FMTOKEN='Other-inbox\x1fmsgview:open';
 const next={key:'0|Other-inbox',query:'Next',closing:false};
 s.view.searchReturn=next;
 resolve();
 await Promise.resolve();
 assert.equal(s.view.searchReturn,next);
});

test('the explicit close button and Escape share a single outstanding request',async()=>{
 const s=searched(),sent=[];
 const start=source.indexOf('FM.core = {');
 vm.runInNewContext(source.slice(start,source.indexOf('\n};',start)+3),s.context);
 const core=s.context.FM.core;
 const button={id:'close',hasAttribute:name=>name==='data-fm-message-view-id',matches:()=>true};
 s.document.getElementById=()=>button;
 let finish;
 core.rememberNativeAction=()=>{};
 core.refresh=()=>{};
 core.command=(url,reply)=>new Promise(resolve=>{
  sent.push(url);
  finish=()=>{reply('Activated Close');resolve();};
 });
 const close=core.act('close');
 s.view.close();
 core.act('close');
 assert.equal(sent.length,1);
 assert.match(sent[0],/^\/activate\?id=close&screen=/);
 finish();
 await close;
 assert.equal(s.view.closing,null);
});

test('a changed names revision or a close invalidates a delayed notification',()=>{
 for(const close of [false,true]){
  const s=openingDelivery();
  s.view.acknowledgeOpen(s.reply,false,false);
  s.view.focusBody();
  if(close)s.view.beginClose();
  assert.equal(s.view.consumeOpenEvent(close?s.token:s.token.replace('names:3','names:4')),false);
  assert.equal(s.view.consumeOpenEvent(s.token),false);
 }
});

test('a provisional or different message, structural update, hard refresh or unknown history retains the read',()=>{
 for(const change of ['provisional','wrong id','structure','hard','history','names','missing body']){
  const s=openingDelivery(change==='wrong id'?'23':'22');
  Object.assign(s.core,{pending:true,pendingScreen:s.token});
  if(change==='provisional')s.reply.completeMessage=false;
  if(change==='structure')s.core.pendingScreen=null;
  if(change==='hard')s.core.pendingHard=true;
  if(change==='history')s.core.historyReady=false;
  if(change==='names')s.core.pendingScreen=s.token.replace('names:3','names:4');
  if(change==='missing body')s.document.querySelector=()=>null;
  s.view.acknowledgeOpen(s.reply,false,false);
  assert.equal(s.core.pending,true,change);
  assert.equal(s.view.deliveredOpen,null,change);
 }
});
