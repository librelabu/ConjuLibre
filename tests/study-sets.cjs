// SPDX-License-Identifier: GPL-3.0-only
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {source:html,runScripts}=require('../scripts/lib/web-source.cjs');
let nodes={},memory={},events={},wevents={},stack=[],idx=0;
function node(id){return nodes[id]??={innerHTML:'',textContent:'',value:'',dataset:{},style:{},hidden:false,classList:{toggle(){}},focus(){},scrollIntoView(){this.scrolled=true},setAttribute(){}}}
const navs=['study','verbs','reference','history','settings'].map(page=>({dataset:{page},setAttribute(){}}));
const w={matchMedia:()=>({matches:true,addEventListener(){}}),scrollY:0,scrollTo(x,y){this.scrollY=y},addEventListener(n,f){wevents[n]=f}};
const h={get state(){return stack[idx]||null},replaceState(s){stack[idx]=s},pushState(s){stack=stack.slice(0,idx+1);stack.push(s);idx++},back(){this.go(-1)},go(delta){const next=idx+delta;if(next<0||next>=stack.length)return;idx=next;wevents.popstate({state:stack[idx]})}};
w.history=h;
let alerts=[],nextPrompt='',failWrites=false;
const c=vm.createContext({console,Blob,TextDecoder,localStorage:{getItem:k=>memory[k]||null,setItem:(k,v)=>{if(failWrites)throw Error('quota');memory[k]=v}},document:{body:node('body'),documentElement:node('root'),getElementById:node,querySelector:node,querySelectorAll:s=>s==='.nav button'?navs:s==='.reference-details[data-tense]'?[{dataset:{tense:'pret'},set open(v){node('pretDetails').open=v}},{dataset:{tense:'pres'},set open(v){node('presDetails').open=v}}]:[],addEventListener(n,f){events[n]=f}},window:w,getComputedStyle:()=>({getPropertyValue:()=>''}),setInterval(){},navigator:{userAgent:'test'},location:{protocol:'file:'},confirm:()=>true,prompt:()=>nextPrompt,alert:m=>alerts.push(m)});
const run=s=>vm.runInContext(s,c),read=s=>JSON.parse(run('JSON.stringify('+s+')'));runScripts(c);
// Tour supports skipping one step, going back and exiting entirely.
assert.equal(run('tourActive'),true);assert(node('tour').innerHTML.includes('Skip tour'));assert(node('tour').innerHTML.includes('Skip this screen'));
run('advanceTour()');assert.equal(run('tourStep'),1);run('previousTour()');assert.equal(run('tourStep'),0);run('finishTour()');assert.equal(run('state.study.tourSeen'),true);assert.equal(node('tour').hidden,true);
run('startTour();advanceTour();advanceTour();advanceTour();advanceTour()');assert.equal(run('tourActive'),false);
// Existing base ranks remain intact. Added variants have truly distinct IDs and review keys.
assert.equal(run('WORDS.length'),2000);assert(run('verbs.length>2000'));assert.equal(run('byVerb.quedar.rank'),run('byVerb.quedarse.rank'));
assert.notEqual(run("verbMeaning('quedar')"),run("verbMeaning('quedarse')"));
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
run("openStudyView('hub')");assert.equal(run('studyView'),'hub');assert(node('main').innerHTML.includes('My Decks'));assert(node('main').innerHTML.includes('Verb conjugation'));
assert(node('main').innerHTML.includes('More reviews needed'));assert(node('main').innerHTML.includes('No weak pairs yet'));
assert.equal(run('weakestGrammarSet()'),'');assert(run('grammarQuickOptions().includes("disabled")'));
assert.equal(run('lastStudiedDeck()'),'');assert.equal(run('customQuickOptions()'),'');assert(node('main').innerHTML.includes('Create your first deck'));assert(!node('main').innerHTML.includes('Import CSV'));
run("track('grammar:usage',true).days[localDay()]=[1,9]");
assert.equal(run('weakestGrammarSet()'),'grammar:usage');
// Last studied set: empty until something is studied, then the most recent one; decks never count.
assert.equal(run('lastStudiedGrammar()'),'');assert(run('grammarQuickOptions().includes("No sets studied yet")'));
run("track('grammar:words',true).last=5;track('grammar:usage',true).last=9");assert.equal(run('lastStudiedGrammar()'),'grammar:usage');
run("track('grammar:words').last=12;track('custom:d-x',true).last=99");assert.equal(run('lastStudiedGrammar()'),'grammar:words');
assert(!run('grammarQuickOptions().includes("disabled")'));assert(run('grammarQuickOptions().includes("Last studied set")'));
run('practiceLastStudiedGrammar()');assert.equal(run('activeSet'),'grammar:words');assert.equal(run('studyView'),'card');run("delete state.study.progress['grammar:words'];delete state.study.progress['custom:d-x']");
run('practiceWeakestGrammar()');assert.equal(run('activeSet'),'grammar:usage');assert.equal(run('studyView'),'card');
run("delete state.study.progress['grammar:usage'];chooseStudySet('verbs');openStudyView('hub')");
run('openPracticeSettings()');assert.equal(run('page'),'settings');assert(node('main').innerHTML.includes('id="practiceSettings"'));assert(node('practiceSettings').scrolled);
run('goBack()');assert.equal(run('page'),'study');assert.equal(run('studyView'),'hub');
run("openStudyView('grammar');openGrammarConfig('grammar:usage');setAllTopics(false)");
assert.equal(run("setCards('grammar:usage').length"),0);
run("toggleGrammarTopic(grammarTopics('grammar:usage')[0].topicId,true);chooseStudySet('grammar:usage')");assert.equal(run('studyView'),'card');assert.equal(run('activeSet'),'grammar:usage');assert.equal(run("setCards(activeSet).length"),1);
assert(run("genericCard.hint.includes('___')"));assert(node('main').innerHTML.includes('Grammar: Grammar &amp; usage'));assert(!node('main').innerHTML.includes('solution-word'));
assert.equal((node('main').innerHTML.match(/class="goalfill"/g)||[]).length,1);
assert(node('main').innerHTML.includes('style="width:0%"'));
run('rateGeneric(true)');assert.equal(run('Object.keys(track(activeSet).cards).length'),0);
run('flipGeneric();rateGeneric(false)');assert.equal(run('Object.values(track(activeSet).cards)[0].missed'),1);
assert.equal(run('state.daily.count'),baseDaily);assert.equal(run('JSON.stringify(state.history)'),baseHistory);
run('undoRating()');assert.equal(run('Object.keys(track(activeSet).cards).length'),0);assert.equal(run('genericRevealed'),true);
run('rateGeneric(false);nav("history")');assert.equal(run('historyScope'),'verbs');assert(node('main').innerHTML.includes('Verb rankings'));
run("setHistoryScope('grammar')");assert.equal(run('historyDeck'), '');assert(node('main').innerHTML.includes('Grammar breakdown'));assert(node('main').innerHTML.includes('Weakest grammar sets'));assert.equal(run('historyDeckChoices().length'),3);assert(!node('main').innerHTML.includes('Card rankings'));
run("selectHistoryDeck('grammar:usage')");assert(node('main').innerHTML.includes('Card rankings'));assert(node('historyCardRows').innerHTML.includes('Ser vs. estar'));assert(node('main').innerHTML.includes('Topics needing review'));assert(!node('main').innerHTML.includes('Verb rankings'));assert(node('main').innerHTML.includes('Ser vs. estar'));
run("openReference('grammar',0);goBack()");assert.equal(run('historyScope'),'grammar');assert.equal(run('historyDeck'),'grammar:usage');run('goBack()');assert.equal(run('historyDeck'),'');assert(node('main').innerHTML.includes('Grammar breakdown'));
run("setPrimary('grammar:usage')");assert.equal(run('state.study.primary'),'grammar:usage');assert.equal(run('activeSet'),'grammar:usage');
// Grammar IDs and references are unique and stable.
assert(run('Object.values(BUILTIN_CARDS).every(cards=>new Set(cards.map(c=>c.id)).size===cards.length)'));
assert(run('Object.values(BUILTIN_CARDS).flat().every(c=>c.front&&c.back&&refById[c.section][3][c.topicIndex])'));
// CSV handles UTF-8 BOM, escaped quotes, CRLF, embedded comma, multiline and duplicates.
c.csv='\uFEFFfront,back,hint,note\r\n"Hello, friend","Hola, amigo",,"Line 1\nLine 2"\r\n"Hello, friend","Hola, amigo",,"Line 1\nLine 2"\r\n"<script>alert(1)</script>","Say ""hola""",,';
let parsed=read('parseCsv(csv)');assert.equal(parsed.cards.length,2);assert.equal(parsed.duplicates,1);assert.equal(parsed.cards[0].note,'Line 1\nLine 2');assert.equal(parsed.cards[1].back,'Say "hola"');
for(const bad of ['front,back\n"bad,missing','front,back\na','front,back\na,"b"x','front,front\na,b','front,back\na,','front,back,extra\na,b,c']){c.bad=bad;assert.throws(()=>run('parseCsv(bad)'))}
// Headerless vocabulary imports, a single card, spreadsheet TSV and explicit separators.
c.health='la salud,health\nla enfermedad,illness / disease\nestar enfermo/a,to be ill\nlas náuseas,nausea';
let health=read('parseCsv(health)');assert.equal(health.cards.length,4);assert.equal(health.hasHeader,false);assert.equal(health.cards[0].front,'la salud');
c.single='front,frente';assert.equal(run('parseCsv(single).cards[0].front'),'front');
c.tsv='la salud\thealth\nla gripe\tflu';assert.equal(run('parseCsv(tsv).field'),'\t');assert.equal(run('parseCsv(tsv,{field:"tab"}).cards.length'),2);
c.semicolon='el dolor;pain\nla fiebre;fever';assert.equal(run('parseCsv(semicolon).field'),';');
c.pipe='la salud|health;la tos|cough';assert.equal(run('parseCsv(pipe,{field:"|",row:";"}).cards.length'),2);
c.custom='hola :: hello || adiós :: goodbye';assert.equal(run('parseCsv(custom,{field:"custom",customField:" :: ",row:"custom",customRow:" || "}).cards.length'),2);
c.newlineWord='hola::hellonewlineadiós::goodbye';assert.equal(run('parseCsv(newlineWord,{field:"custom",customField:"::",row:"custom",customRow:"newline"}).cards.length'),2);
c.ambiguous='a,b;c\nx,y;z';assert.throws(()=>run('parseCsv(ambiguous)'),/More than one/);
assert.equal(run('parseCsv(ambiguous,{field:";"}).cards[0].front'),'a,b');
c.headerWords='front,back';assert.equal(run('parseCsv(headerWords,{header:"no"}).cards.length'),1);assert.throws(()=>run('parseCsv(headerWords)'));
assert.throws(()=>run('parseCsv(pipe,{field:"|",row:"|"})'),/overlap/);
assert.throws(()=>run('parseCsv(health,{field:";",header:"no"})'));
c.headers='back,front,note,hint\nhealth,la salud,"Line 1\nLine 2",noun';let reordered=read('parseCsv(headers)').cards[0];assert.equal(reordered.front,'la salud');assert.equal(reordered.note,'Line 1\nLine 2');assert.equal(reordered.hint,'noun');
c.tooMany=Array.from({length:2001},(_,i)=>'word'+i+',answer'+i).join('\n');assert.throws(()=>run('parseCsv(tooMany)'),'Deck limit must remain enforced');
c.large='a'.repeat(4*1024*1024+1);assert.throws(()=>run('parseCsv(large)'),/4 MB/);
run("nav('study');openStudyView('hub');openStudyView('custom');openStudyView('import')");node('csvName').value='Test <deck>';node('csvText').value=c.csv;
run('previewCsv()');assert(node('csvPreview').scrolled);assert(node('csvPreview').innerHTML.includes('2 cards ready'));assert(node('csvPreview').innerHTML.includes('&lt;script&gt;'));assert(!node('csvPreview').innerHTML.includes('<script>'));
assert(node('main').innerHTML.includes('Field separator'));assert(node('main').innerHTML.includes('Card separator'));
node('csvText').value='missing separator';run('previewCsv()');assert(node('csvPreview').innerHTML.includes('role="alert"'));assert(!node('csvPreview').innerHTML.includes('Create deck'));assert(node('csvPreview').scrolled);
node('csvText').value=c.csv;run('previewCsv()');
node('csvHeader').value='no';run('csvOptionsChanged()');assert.equal(run('importDraft'),null);assert.equal(node('csvPreview').innerHTML,'');node('csvHeader').value='auto';run('previewCsv()');
// Failed storage write must not create a deck.
failWrites=true;run('commitCsv()');assert.equal(run('state.study.decks.length'),0);failWrites=false;
run('commitCsv()');assert.equal(run('state.study.decks.length'),1);assert.equal(run('studyView'),'custom');
let id=run('state.study.decks[0].id');c.deck=id;
// Export only plain card content (including notes/commas/quotes), never ratings or private state.
const exported=run('deckCsv(deck)');c.exported=exported;
assert.deepEqual(read('parseCsv(exported).cards'),read('getCustom(deck).cards'));
assert(exported.startsWith('front,back,hint,note'));assert(!exported.includes(id));
assert.equal(run('deckCsvFilename(deck)'),'Test _deck_.csv');
let beforeExport=run('JSON.stringify(state)');node('export-'+id).hidden=true;run('openDeckExport(deck)');
assert(node('export-'+id).innerHTML.includes('Save CSV'));assert(node('export-'+id).innerHTML.includes('Copy CSV'));assert(!node('export-'+id).innerHTML.includes('Share CSV'));assert(!node('export-'+id).innerHTML.includes('Save &amp; share'));assert.equal(run('JSON.stringify(state)'),beforeExport);
run('chooseStudySet(deck)');const current=run('genericCard.id'),originalFront=run('genericCard.front'),originalBack=run('genericCard.back');
assert(node('main').innerHTML.includes('Front → Back'));
run('flipGeneric();switchDirection()');assert.equal(run('genericCard.id'),current);assert.equal(run('genericRevealed'),false);assert.equal(run('genericSides(genericCard).front'),originalBack);assert.equal(run('genericSides(genericCard).back'),originalFront);
assert.equal(run('genericSides(genericCard).hint'),'');assert(node('main').innerHTML.includes('Back → Front'));
assert.equal(run('validateStudy(state.study).directions[deck]'),true);
run('switchDirection()');assert.equal(run('genericSides(genericCard).front'),originalFront);
run("chooseStudySet('grammar:connectors')");let english=run('genericCard.front'),spanish=run('genericCard.back');
assert(node('main').innerHTML.includes('EN → ES'));
run('switchDirection()');assert.equal(run('genericSides(genericCard).front'),spanish);assert.equal(run('genericSides(genericCard).back'),english);assert(node('main').innerHTML.includes('ES → EN'));
run("chooseStudySet('grammar:usage')");assert(!node('main').innerHTML.includes('focus-direction'));assert.equal(run('reversibleSet(activeSet)'),false);
assert(run("reversibleSet('grammar:words')"));
run('chooseStudySet(deck)');assert(node('main').innerHTML.includes('My Decks: Test &lt;deck&gt;'));
run('flipGeneric();rateGeneric(true)');assert.equal(run('Object.values(track(deck).cards)[0].known'),1);assert.equal(run('JSON.stringify(state.history)'),baseHistory);
assert.equal(run('lastStudiedDeck()'),id);
// The weakest deck needs enough recent answers and at least one miss; archived decks never count.
const realProgress=run('JSON.stringify(state.study.progress)');run(`state.study.progress['${id}'].days={[localDay()]:[4,4]}`);assert.equal(run('weakestDeck()'),'');assert(run('customQuickOptions().includes("More reviews needed")'));run(`state.study.progress['${id}'].days={[localDay()]:[4,8]}`);assert.equal(run('weakestDeck()'),id);run(`getCustom('${id}').archived=true`);assert.equal(run('weakestDeck()'),'');run(`getCustom('${id}').archived=false;state.study.progress=${realProgress}`);
assert(run('customQuickOptions().includes("Last studied deck")'));assert(!run('customQuickOptions().includes("Import CSV")'));
run('openStudyView("hub");practiceLastStudiedDeck()');assert.equal(run('activeSet'),id);assert.equal(run('studyView'),'card');
run('setPrimary(deck);nav("history");setHistoryScope("custom")');
assert(node('main').innerHTML.includes('Test &lt;deck&gt;'));assert(node('main').innerHTML.includes('Deck breakdown'));assert(!node('main').innerHTML.includes('Card rankings'));
assert(node('main').innerHTML.includes('Include archived decks'));assert(node('main').innerHTML.includes('role="switch" aria-checked="false"'));assert(node('main').innerHTML.includes('100%'));
run(`state.study.decks.push({id:'custom:d-archived-test',name:'Archived test',archived:true,created:0,cards:[{id:'c-0',front:'Archived card',back:'Answer',hint:'',note:''}]});
state.study.progress['custom:d-archived-test']={cards:{'c-0':{known:1,missed:3,priority:3,last:1}},days:{[localDay()]:[1,3]},last:1};renderHistory()`);
assert(!node('main').innerHTML.includes('Archived test'));assert.equal(run('historyDeckChoices().length'),1);
run('setHistoryArchived(true)');assert.equal(run('historyDeckChoices().length'),2);assert(node('main').innerHTML.includes('role="switch" aria-checked="true"'));assert(node('main').innerHTML.includes('Archived test'));assert(node('main').innerHTML.includes('40%'));assert(node('main').innerHTML.includes('25%'));assert(node('main').innerHTML.includes('2 / 3 cards studied'));
run("selectHistoryDeck('custom:d-archived-test')");assert(node('main').innerHTML.includes('Card rankings'));assert(node('historyCardRows').innerHTML.includes('Archived card'));assert(!node('main').innerHTML.includes('Practice this set'));
run('goBack()');assert.equal(run('historyDeck'),'');assert.equal(run('historyIncludeArchived'),true);
run('setHistoryArchived(false);filterHistoryDecks("not found")');assert(node('historyDeckRows').innerHTML.includes('No matching decks'));
run('filterHistoryDecks("Test");selectHistoryDeck(deck)');assert(node('main').innerHTML.includes('Cards needing review'));assert(node('main').innerHTML.includes('Card rankings'));assert(node('historyCardRows').innerHTML.includes('&lt;script&gt;'));
run('filterHistoryCards("Hello");sortHistoryCards("alpha")');assert(node('historyCardRows').innerHTML.includes('Hello, friend'));assert(!node('historyCardRows').innerHTML.includes('&lt;script&gt;'));
run('backToDeckOverview()');assert.equal(run('historyDeck'),'');assert.equal(run('historyDeckQuery'),'Test');assert.equal(run('historyIncludeArchived'),false);
run("state.study.decks=state.study.decks.filter(d=>d.id!=='custom:d-archived-test');delete state.study.progress['custom:d-archived-test']");
assert.equal(run('JSON.stringify(state.history)'),baseHistory);

run('nav("study");openStudyView("hub");openStudyView("custom");openDeckEditor(deck);editor.name="Renamed deck";editorChanged();goBack()');assert.equal(run('getCustom(deck).name'),'Renamed deck');
run('archiveDeck(deck,true)');assert.equal(run('getCustom(deck).archived'),true);assert.equal(run('state.study.primary'),'verbs');assert.equal(run('Object.values(track(deck).cards)[0].known'),1);
assert.equal(run('lastStudiedDeck()'),'');assert.equal(run('customQuickOptions()'),'');
run('archiveDeck(deck,false);setPrimary(deck)');assert.equal(run('state.study.primary'),id);
// Restore a full backup with decks, direction, history and primary set; verb resets do not erase decks.
run('chooseStudySet(deck);switchDirection()');assert.equal(run('state.study.directions[deck]'),true);
const backup=run("JSON.stringify({format:STORE,state})");c.backup=backup;
(async()=>{
 run('nav("settings");resetProgress()');assert.equal(run('state.total'),0);assert.equal(run('Object.values(track(deck).cards)[0].known'),1);
 await run('importProgress({text:async()=>backup})');assert.equal(run('state.study.directions[deck]'),true);assert.equal(run('state.study.primary'),id);assert.equal(run('Object.values(track(deck).cards)[0].known'),1);assert.equal(run('JSON.stringify(state.history)'),baseHistory);
 let before=run('JSON.stringify(state)');c.invalid=JSON.stringify({...JSON.parse(backup),state:{...JSON.parse(backup).state,study:{decks:[{id:'bad',cards:[]}]}}});
 await run('importProgress({text:async()=>invalid})');assert.equal(run('JSON.stringify(state)'),before);
 run('deleteDeck(deck)');assert.equal(run('state.study.decks.length'),0);assert.equal(run('state.study.primary'),'verbs');assert.equal(run('Object.hasOwn(state.study.progress,deck)'),false);assert.equal(run('Object.hasOwn(state.study.directions,deck)'),false);
 console.log('PASS: curated pronominal forms, exact verb-tense links, independent practice and grammar topics, headerless/custom-delimited imports, visible validation, CSV save/copy export round-trip, reversible decks, grammar/custom overviews, weighted totals, archived filtering, detail rankings, back navigation, adaptive deck history, archive/rename/delete, startup selection, backup and tour.');
})().catch(e=>{console.error(e);process.exit(1)});
