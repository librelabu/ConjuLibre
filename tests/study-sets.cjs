// SPDX-License-Identifier: GPL-3.0-only
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../web/index.html'),'utf8'),script=html.split('<script>')[1].split('</script>')[0];
let nodes={},memory={},events={},wevents={},stack=[],idx=0;
function node(id){return nodes[id]??={innerHTML:'',textContent:'',value:'',dataset:{},style:{},hidden:false,classList:{toggle(){}},focus(){},scrollIntoView(){this.scrolled=true},setAttribute(){}}}
const navs=['study','verbs','reference','history','settings'].map(page=>({dataset:{page},setAttribute(){}}));
const w={matchMedia:()=>({matches:true,addEventListener(){}}),scrollY:0,scrollTo(x,y){this.scrollY=y},addEventListener(n,f){wevents[n]=f}};
const h={get state(){return stack[idx]||null},replaceState(s){stack[idx]=s},pushState(s){stack=stack.slice(0,idx+1);stack.push(s);idx++},back(){this.go(-1)},go(delta){const next=idx+delta;if(next<0||next>=stack.length)return;idx=next;wevents.popstate({state:stack[idx]})}};
w.history=h;
let alerts=[],nextPrompt='Renamed deck',failWrites=false;
const c=vm.createContext({console,Blob,TextDecoder,localStorage:{getItem:k=>memory[k]||null,setItem:(k,v)=>{if(failWrites)throw Error('quota');memory[k]=v}},document:{body:node('body'),documentElement:node('root'),getElementById:node,querySelector:node,querySelectorAll:s=>s==='.nav button'?navs:s==='.reference-details[data-tense]'?[{dataset:{tense:'pret'},set open(v){node('pretDetails').open=v}},{dataset:{tense:'pres'},set open(v){node('presDetails').open=v}}]:[],addEventListener(n,f){events[n]=f}},window:w,getComputedStyle:()=>({getPropertyValue:()=>''}),setInterval(){},navigator:{userAgent:'test'},location:{protocol:'file:'},confirm:()=>true,prompt:()=>nextPrompt,alert:m=>alerts.push(m)});
const run=s=>vm.runInContext(s,c),read=s=>JSON.parse(run('JSON.stringify('+s+')'));run(script);
// Tour supports skipping one step, going back and exiting entirely.
assert.equal(run('tourActive'),true);assert(node('tour').innerHTML.includes('Skip tour'));assert(node('tour').innerHTML.includes('Skip this screen'));
run('advanceTour()');assert.equal(run('tourStep'),1);run('previousTour()');assert.equal(run('tourStep'),0);run('finishTour()');assert.equal(run('state.study.tourSeen'),true);assert.equal(node('tour').hidden,true);
run('startTour();advanceTour();advanceTour();advanceTour();advanceTour()');assert.equal(run('tourActive'),false);
// Existing base ranks remain intact. Added variants have truly distinct IDs and review keys.
assert.equal(run('WORDS.length'),2000);assert(run('verbs.length>2000'));assert.equal(run('byVerb.quedar.rank'),run('byVerb.quedarse.rank'));
assert.notEqual(run("english('quedar')"),run("english('quedarse')"));
assert.equal(run("Object.hasOwn(byVerb,'hablarse')"),false);
for(const [v,t,i,a] of [
 ['quedar','pres',0,'quedo'],['quedarse','pres',0,'me quedo'],['quedarse','pret',1,'te quedaste'],
 ['irse','cmd',1,'vete'],['irse','cmd',3,'vámonos'],['irse','cmd',4,'idos'],['irse','neg',4,'no os vayáis'],
 ['sentarse','cmd',1,'siéntate'],['dormirse','cmd',1,'duérmete'],['dormirse','ger',2,'durmiéndose'],
 ['vestirse','cmd',4,'vestíos'],['ponerse','cmd',1,'ponte'],['quedarse','perf',0,'me he quedado'],
 ['quedarse','part',2,'quedado'],['lavarse','cmd',3,'lavémonos'],['quejar','pres',0,'me quejo']
])assert.equal(run(`form('${v}','${t}',${i})`),a,v+' '+t+' '+i);
assert(run("Object.keys(PRON_FORMS).every(v=>WORDS.includes(v)&&!PRON.has(v))"));
assert(run("verbs.filter(v=>v.pronominal).every(v=>STUDY_T.every(t=>[0,1,2,3,4,5].every(i=>!(/undefined|NaN|null/.test(form(v.v,t[0],i))))))"));
run("state.settings.limit=50;state.settings.tenses=['pres','pret'];state.settings.verbForm='pronominal';rebuild()");
assert(run('pairs.length>0&&pairs.every(p=>byVerb[p.v].pronominal&&p.rank<=50)'));
run("state.settings.verbForm='plain';rebuild()");assert(run('pairs.every(p=>!byVerb[p.v].pronominal)'));
run("state.settings.verbForm='both';rebuild();card={...pairs.find(p=>p.key==='quedarse|pret'),person:1};revealed=true;rate(true)");
assert.equal(run("state.history['quedarse|pret'].known"),1);assert.equal(run("!!state.history['quedar|pret']"),false);
// Book icon deep-links to the correct tense without losing the card.
run("card={...pairs.find(p=>p.key==='quedarse|pret'),person:1};revealed=true;renderStudy()");
assert(node('main').innerHTML.includes("openVerb('quedarse','pret')"));
run("openVerb('quedarse','pret')");assert.equal(node('pretDetails').open,true);assert.equal(node('presDetails').open,false);assert(node('.reference-details[data-tense="pret"]').scrolled);
run('goBack()');assert.equal(run('card.key'),'quedarse|pret');assert.equal(run('revealed'),true);
const baseHistory=run('JSON.stringify(state.history)'),baseDaily=run('state.daily.count');
// Fixed three-level selector; grammar topic selection stays independent of conjugation.
run("openStudyView('hub')");assert.equal(run('studyView'),'hub');assert(node('main').innerHTML.includes('My flashcards'));assert(node('main').innerHTML.includes('Verb conjugation'));
run("openStudyView('grammar');openGrammarConfig('grammar:usage');setAllTopics(false)");
assert.equal(run("setCards('grammar:usage').length"),0);
run("toggleGrammarTopic(grammarTopics('grammar:usage')[0].topicId,true);chooseStudySet('grammar:usage')");assert.equal(run('studyView'),'card');assert.equal(run('activeSet'),'grammar:usage');assert.equal(run("setCards(activeSet).length"),1);
assert(run("genericCard.hint.includes('___')"));assert(node('main').innerHTML.includes('Grammar · Grammar &amp; usage'));assert(!node('main').innerHTML.includes('solution-word'));
run('rateGeneric(true)');assert.equal(run('Object.keys(track(activeSet).cards).length'),0);
run('flipGeneric();rateGeneric(false)');assert.equal(run('Object.values(track(activeSet).cards)[0].missed'),1);
assert.equal(run('state.daily.count'),baseDaily);assert.equal(run('JSON.stringify(state.history)'),baseHistory);
run('undoRating()');assert.equal(run('Object.keys(track(activeSet).cards).length'),0);assert.equal(run('genericRevealed'),true);
run('rateGeneric(false);nav("history")');assert.equal(run('historyScope'),'verbs');assert(node('main').innerHTML.includes('Verb rankings'));
run("setHistoryScope('grammar');selectHistoryDeck('grammar:usage')");assert(node('main').innerHTML.includes('Topics needing review'));assert(!node('main').innerHTML.includes('Verb rankings'));assert(node('main').innerHTML.includes('Ser vs. estar'));
run("openReference('grammar',0);goBack()");assert.equal(run('historyScope'),'grammar');assert.equal(run('historyDeck'),'grammar:usage');
run("setPrimary('grammar:usage')");assert.equal(run('state.study.primary'),'grammar:usage');assert.equal(run('activeSet'),'grammar:usage');
// Grammar IDs and references are unique and stable.
assert(run('Object.values(BUILTIN_CARDS).every(cards=>new Set(cards.map(c=>c.id)).size===cards.length)'));
assert(run('Object.values(BUILTIN_CARDS).flat().every(c=>c.front&&c.back&&refById[c.section][3][c.topicIndex])'));
// CSV handles UTF-8 BOM, escaped quotes, CRLF, embedded comma, multiline and duplicates.
c.csv='\uFEFFfront,back,hint,note\r\n"Hello, friend","Hola, amigo",,"Line 1\nLine 2"\r\n"Hello, friend","Hola, amigo",,"Line 1\nLine 2"\r\n"<script>alert(1)</script>","Say ""hola""",,';
let parsed=read('parseCsv(csv)');assert.equal(parsed.cards.length,2);assert.equal(parsed.duplicates,1);assert.equal(parsed.cards[0].note,'Line 1\nLine 2');assert.equal(parsed.cards[1].back,'Say "hola"');
for(const bad of ['front,back\n"bad,missing','front,back\na','front,back\na,"b"x','front,front\na,b','front,back\na,','front,back,extra\na,b,c']){c.bad=bad;assert.throws(()=>run('parseCsv(bad)'))}
run("nav('study');openStudyView('hub');openStudyView('custom');openStudyView('import')");node('csvName').value='Test <deck>';node('csvText').value=c.csv;
run('previewCsv()');assert(node('csvPreview').innerHTML.includes('2 cards ready'));assert(node('csvPreview').innerHTML.includes('&lt;script&gt;'));assert(!node('csvPreview').innerHTML.includes('<script>'));
// Failed storage write must not create a deck.
failWrites=true;run('commitCsv()');assert.equal(run('state.study.decks.length'),0);failWrites=false;
run('commitCsv()');assert.equal(run('state.study.decks.length'),1);assert.equal(run('studyView'),'custom');
let id=run('state.study.decks[0].id');c.deck=id;
run('chooseStudySet(deck);flipGeneric();rateGeneric(true)');assert.equal(run('Object.values(track(deck).cards)[0].known'),1);assert.equal(run('JSON.stringify(state.history)'),baseHistory);
run('setPrimary(deck);nav("history");setHistoryScope("custom")');assert(node('main').innerHTML.includes('Test &lt;deck&gt;'));assert(node('main').innerHTML.includes('Cards needing review'));
run('nav("study");openStudyView("hub");openStudyView("custom");renameDeck(deck)');assert.equal(run('getCustom(deck).name'),'Renamed deck');
run('archiveDeck(deck,true)');assert.equal(run('getCustom(deck).archived'),true);assert.equal(run('state.study.primary'),'verbs');assert.equal(run('Object.values(track(deck).cards)[0].known'),1);
run('archiveDeck(deck,false);setPrimary(deck)');assert.equal(run('state.study.primary'),id);
// Restore a full backup with decks, history and primary set; verb resets do not erase decks.
const backup=run("JSON.stringify({format:STORE,state})");c.backup=backup;
(async()=>{
 run('nav("settings");resetProgress()');assert.equal(run('state.total'),0);assert.equal(run('Object.values(track(deck).cards)[0].known'),1);
 await run('importProgress({text:async()=>backup})');assert.equal(run('state.study.primary'),id);assert.equal(run('Object.values(track(deck).cards)[0].known'),1);assert.equal(run('JSON.stringify(state.history)'),baseHistory);
 let before=run('JSON.stringify(state)');c.invalid=JSON.stringify({...JSON.parse(backup),state:{...JSON.parse(backup).state,study:{decks:[{id:'bad',cards:[]}]}}});
 await run('importProgress({text:async()=>invalid})');assert.equal(run('JSON.stringify(state)'),before);
 run('deleteDeck(deck)');assert.equal(run('state.study.decks.length'),0);assert.equal(run('state.study.primary'),'verbs');assert.equal(run('Object.hasOwn(state.study.progress,deck)'),false);
 console.log('PASS: curated pronominal forms, exact verb-tense links, independent practice and grammar topics, CSV preview/upload validation, adaptive deck history, archive/rename/delete, startup selection, backup and tour.');
})().catch(e=>{console.error(e);process.exit(1)});
