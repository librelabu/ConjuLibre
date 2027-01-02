// SPDX-License-Identifier: GPL-3.0-only
// Load the app with a mocked DOM and visit every screen and message, recording what is displayed.
const vm=require('node:vm');
const DAY=86400000,NOW=Date.UTC(2026,11,22,11);
function boot({scripts,read,saved,languages=['en'],inject,android=false}){
 const memory=saved?{'conjulibre-es-v1':JSON.stringify(saved)}:{},nodes={},dialogs=[];let seed=7,failWrites=false;
 const node=id=>nodes[id]??={innerHTML:'',textContent:'',value:'',dataset:{},style:{setProperty(k,v){this[k]=v},removeProperty(k){delete this[k]}},hidden:false,classList:{toggle(){}},focus(){},select(){},click(){},scrollIntoView(){},setAttribute(k,v){this[k]=v},closest:()=>node('closest')};
 class FixedDate extends Date{constructor(...a){super(...(a.length?a:[NOW]))}static now(){return NOW}}
 const math=Object.create(Math);math.random=()=>(seed=seed*16807%2147483647)/2147483647;
 const window={matchMedia:()=>({matches:true,addEventListener(){}}),scrollTo(){},addEventListener(){}};
 if(android){window.ConjuLibreSpeech={speakSpanish:()=>false,stopSpeech(){}};window.ConjuLibreFiles={setMessages(json){window.sent=json}}}
 const labels=['study','verbs','reference','history','settings'].map(page=>({dataset:{page},setAttribute(){},lastChild:{textContent:''}}));
 const c=vm.createContext({console,Blob,TextEncoder,btoa,Date:FixedDate,Math:math,localStorage:{getItem:k=>memory[k]||null,setItem:(k,v)=>{if(failWrites)throw Error('quota');memory[k]=v}},document:{body:node('body'),documentElement:node('root'),getElementById:node,querySelector:node,querySelectorAll:s=>s==='.nav button'?labels:[],addEventListener(){}},window,getComputedStyle:()=>({getPropertyValue:()=>''}),setInterval(){},navigator:{userAgent:android?'ConjuLibreAndroid/1.0':'test',languages},location:{protocol:'file:'},confirm:m=>{dialogs.push(m);return false},prompt:m=>{dialogs.push(m);return ''},alert:m=>dialogs.push(m)});
 const run=s=>vm.runInContext(s,c);
 for(const name of scripts){vm.runInContext(read(name),c,{filename:name});if(inject&&name==='locales/en/messages.js')run(inject);}
 return {run,read:s=>JSON.parse(run('JSON.stringify('+s+')')),node,nodes,dialogs,labels,memory,failWrites:on=>{failWrites=on}};
}
function profile(cardIds={}){
 const day=n=>new Date(NOW-n*DAY).toISOString().slice(0,10),h=(known,missed,priority)=>({known,missed,priority,last:NOW-DAY,streak:0,forms:{0:{known,missed,lastKnown:known>0,last:NOW}}});
 const history={'ser|pres':h(20,1,.5),'ir|pret':h(1,1,3),'tener|impf':h(4,9,6),'quedarse|pres':h(1,0,1)};
 const progress=Object.fromEntries(Object.entries(cardIds).map(([set,ids])=>[set,{last:NOW,days:{[day(0)]:[8,6]},cards:Object.fromEntries(ids.slice(0,40).map((id,i)=>[id,{known:2,missed:i%3,priority:1+i%3,last:NOW}]))}]));
 const deck=(id,name,archived=false)=>({id:'custom:d-'+id,name,archived,created:1,cards:[{id:'c-1',front:'f1',back:'b1',hint:'',note:''},{id:'c-2',front:'f2',back:'b2',hint:'h2',note:'n2'}]});
 progress['custom:d-one']={last:NOW,days:{[day(0)]:[9,5]},cards:{'c-1':{known:3,missed:4,priority:4,last:NOW}}};
 return {settings:{tenses:['pres','pret','impf','sub'],savedVerbs:['ser','quedarse'],overrides:{'ser|pres':'high'},limit:200},history,total:37,correct:26,daily:{date:day(0),count:12},activity:{since:day(3),days:{[day(1)]:{count:30,goal:25,tenses:{pres:[10,2],impf:[4,9]}},[day(0)]:{count:12,goal:50,tenses:{pret:[6,6]}}}},study:{primary:'verbs',tourSeen:true,decks:[deck('one','D1'),deck('two','D2',true)],progress,topics:{},directions:{}}};
}
// Returns [label, visible content] pairs. fresh() must return a newly booted app.
function visit(fresh,sets){
 const out=[];let app;
 const show=(label,code)=>{app.run(code);out.push([label,Object.entries(app.nodes).filter(([,n])=>n.innerHTML).map(([id,n])=>'#'+id+'\n'+n.innerHTML).join('\n')])};
 const text=(label,code)=>out.push([label,String(app.run(code))]);
 const thrown=(label,code)=>text(label,`(()=>{try{${code};return 'no error'}catch(e){return e.message}})()`);
 app=fresh();
 for(const p of ['study','verbs','reference','history','settings'])show(p,`page='${p}';studyView='card';selected=null;refSection=null;render()`);
 show('card revealed',"page='study';flip()");show('rated','rate(true)');show('missed','flip();rate(false)');
 for(const m of ['both','spanish','english'])show('prompt '+m,`setConjugationPrompt('${m}')`);
 for(const m of ['saved','weak','family','normal']){show('mode '+m,`setDeckMode('${m}','tener')`);show('settings '+m,"page='settings';renderSettings()");show('hub '+m,"page='study';studyView='hub';renderStudy()");show('card '+m,"studyView='card';renderStudy()")}
 show('custom theme',"page='settings';setAppearance('theme','custom');saveCustomTheme({...state.settings.customTheme,ink:state.settings.customTheme.paper});renderSettings()");
 show('saved theme',"state.settings.savedThemes=[{id:'my-1',name:'2026',...CUSTOM_DEFAULT}];setAppearance('theme','my-1')");show('manage themes','toggleManageThemes()');app.run('toggleManageThemes();deleteTheme("my-1")');
 show('weak tenses',"setAppearance('theme','system');page='study';practiceWeakTenses()");show('weak tense settings',"page='settings';renderSettings()");
 for(const m of ['saved','weak','family','normal'])show('empty '+m,`page='study';studyView='card';state.settings.deckMode='${m}';state.settings.tenses=[];rebuild();card=null;next();renderStudy()`);
 app=fresh();show('empty hub',"page='study';state.history={};state.activity.days={};state.study=blankStudy(true);studyView='hub';renderStudy()");
 show('empty decks',"studyView='custom';renderStudy()");for(const s of ['verbs','grammar','vocabulary','custom'])show('empty history '+s,`page='history';historyScope='${s}';renderHistory()`);
 app=fresh();
 for(const v of ['grammar','vocabulary','custom','import'])show('study '+v,`page='study';studyView='${v}';renderStudy()`);
 show('vocabulary card',"chooseStudySet('vocab:contrast-cause-conditions');genericCard=setCards(activeSet).find(c=>c.note);renderGenericStudy()");show('vocabulary revealed','flipGeneric()');show('vocabulary reversed','switchDirection()');app.run('switchDirection()');
 show('archived',"studyView='custom';showArchived=true;renderStudy()");show('deck export',"showArchived=false;renderStudy();document.getElementById('export-custom:d-one').hidden=true;openDeckExport('custom:d-one')");
 for(const [name,id] of [['new',''],['edit','custom:d-one']])show('deck editor '+name,`openDeckEditor('${id}')`);
 show('deck editor extras','showCardExtras(editor.cards[0].key);renderDeckEditor()');show('card removed','removeEditorCard(editor.cards[0].key)');show('card restored','undoDeckChange()');
 show('last card',"removeEditorCard(editor.cards[0].key);removeEditorCard(editor.cards[0].key)");show('import to deck','undoDeckChange();openDeckImport()');
 show('imported',"document.getElementById('csvText').value='a,b';for(const [k,v] of Object.entries({csvField:'auto',csvRow:'newline',csvHeader:'auto'}))document.getElementById(k).value=v;previewCsv();commitCsv()");
 thrown('nothing new',"importTarget='custom:d-one';newCards(parseCsv('a,b'))");
 show('select',"deckSelection=[];openStudyView('custom');state.study.decks[1].archived=false;startDeckSelection('custom:d-one')");show('select all','selectAllDecks()');show('export choice','exportSelectedDecks()');show('merged','finishSelection(mergeDecks)');show('unmerged','undoDeckChange()');show('bulk archived',"archiveDecks(['custom:d-one','custom:d-two'],true);showArchived=true;renderStudy()");show('bulk restored',"archiveDecks(['custom:d-one','custom:d-two'],false)");show('bulk deleted',"showArchived=false;deleteDecks(['custom:d-one','custom:d-two']);renderStudy()");app.run('undoDeckChange()');
 show('decks csv',"openStudyView('import');document.getElementById('csvText').value=decksCsv(['custom:d-one','custom:d-two']);previewCsv();goBack();importDraft=null;document.getElementById('csvText').value=''");
 show('deck archived',"openStudyView('custom');archiveDeck('custom:d-one',true)");show('deck restored',"archiveDeck('custom:d-one',false)");show('deck deleted',"deleteDeck('custom:d-one')");show('deck undeleted','undoDeckChange()');show('no search result',"customQuery='zzz';customRows();customQuery=''");
 for(const id of [...sets,'custom:d-one']){
  if(id!=='custom:d-one')show('topics '+id,`studyView='topics';grammarConfig='${id}';renderStudy()`);
  show('set '+id,`genericCard=null;chooseStudySet('${id}')`);show('set revealed '+id,'flipGeneric()');show('set reversed '+id,'switchDirection()');show('set reversed revealed '+id,'flipGeneric()');show('set rated '+id,'rateGeneric(true)');
 }
 for(const s of ['grammar','custom'])for(const d of ['',s==='grammar'?sets[0]:'custom:d-one'])show('history '+s+d,`page='history';historyScope='${s}';historyDeck='${d}';renderHistory()`);
 for(const [scope,groups] of Object.entries(app.read('BREAKDOWNS')))for(const g of groups)show('breakdown '+scope+' '+g,`page='history';historyScope='${scope}';historyDeck='';historyGroups.${scope}='${g}';renderHistory()`);
 show('vocabulary themes',"page='study';studyView='vocabulary';toggleVocabThemes()");show('vocabulary theme',"studyView='theme';vocabThemeId='food';renderStudy()");app.run("state.settings.groupThemes=false;page='history';historyScope='custom'");
 show('history archived','historyIncludeArchived=true;renderHistory()');show('no decks found',"historyDeck='';renderHistory();filterHistoryDecks('zzz')");
 for(const f of ['all','reviewed','0'])show('rankings '+f,`historyScope='verbs';histFilter='${f}';renderHistory()`);
 show('no rankings',"histQuery='zzz';historyRows()");show('no verbs',"page='verbs';query='zzz';listRows()");
 show('library saved',"query='';listType='saved';renderList()");show('library az',"listType='all';state.settings.librarySort='alphabetical';renderList()");
 show('library words',"libraryKind='vocabulary';query='a';renderList()");show('no words',"query='zzz';libraryRows();query='';libraryKind='verbs'");
 for(const v of ['ser','quedar','quedarse','haber','estar','hablar','tener'])show('verb '+v,`page='verbs';selected='${v}';renderDetail()`);
 for(const s of ['regular','patterns','affixes','grammar','constructions','pronouns','prepositions','connectors'])show('reference '+s,`selected=null;page='reference';refSection='${s}';renderReference()`);
 show('no reference',"refSection=null;refQuery='zzz';renderReference()");
 show('csv preview',"page='study';studyView='import';renderStudy();document.getElementById('csvName').value='N';document.getElementById('csvText').value='a,b\\na,b';for(const [k,v] of Object.entries({csvField:'auto',csvRow:'newline',csvHeader:'auto'}))document.getElementById(k).value=v;previewCsv()");
 for(const [i,csv] of ['','"a','"a"b,c','a"b,c','front,x\\na,b','a','front,back','a,b\\nc,d,e','a,','a,b,c,d,e','a,b;c'].entries())thrown('csv error '+i,`parseCsv('${csv}')`);
 thrown('csv header',"parseCsv('front,x\\na,b',{header:'yes',field:','})");thrown('csv overlap',"parseCsv('a',{field:',',row:','})");thrown('csv separator',"parseCsv('a',{field:'custom',customField:''})");thrown('csv size',"parseCsv(1)");
 for(const f of [',','tab',';','|','::'])text('separator '+f,`separatorLabel('${f}')`);
 thrown('bad backup',"validateStudy({decks:0})");thrown('bad deck',"validateStudy({decks:[{}]})");
 app.run("confirm=(old=>m=>{old(m);return false})(confirm);resetProgress();resetRankings();resetSetProgress('grammar:connectors');document.getElementById('backupText').value='';pasteBackup();document.getElementById('weightVerb').value='zzz';applyWeight()");
 app.failWrites(true);show('storage full',"page='study';studyView='card';activeSet='verbs';save();renderStudy();setPrimary('grammar:words');updateCustom(()=>{})");app.failWrites(false);
 for(let i=0;i<4;i++)show('tour '+i,i?'advanceTour()':'startTour()');
 out.push(['dialogs',app.dialogs.join('\n')]);
 return out;
}
module.exports={boot,profile,visit};
