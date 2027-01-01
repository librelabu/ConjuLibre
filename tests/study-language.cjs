// SPDX-License-Identifier: GPL-3.0-only
// Studying Italian: its conjugation, its content, and that Spanish progress is never changed by it.
const assert=require('node:assert/strict');
const {scripts,read}=require('../scripts/lib/web-source.cjs');
const {boot,profile,visit}=require('./helpers/screens.cjs');
const ids=require('./fixtures/grammar-ids-v1.1.2.json'),KEY='conjulibre-es-v1';
const open=(saved,options={})=>boot({scripts,read,saved,...options});
const stored=app=>JSON.parse(app.memory[KEY]);
const change=(app,id)=>{app.run(`location.reload=()=>{globalThis.reloaded=true};setStudyLanguage('${id}')`);assert.equal(app.run('reloaded'),true);return open(stored(app))};

// 1. Conjugation.
const spanish=open(profile(ids)),italian=change(spanish,'it');
assert.equal(italian.run('STUDY_LANG'),'it');assert.equal(italian.run('verbs.length'),2000);assert.equal(italian.run('STUDY_T.length'),10);
const forms=`essere pres sono sei è siamo siete sono|avere pres ho hai ha abbiamo avete hanno|andare fut andrò andrai andrà andremo andrete andranno|finire pres finisco finisci finisce finiamo finite finiscono
dormire pres dormo dormi dorme dormiamo dormite dormono|mangiare fut mangerò mangerai mangerà mangeremo mangerete mangeranno|cercare pres cerco cerchi cerca cerchiamo cercate cercano|uscire sub esca esca esca usciamo usciate escano
prendere rem presi prendesti prese prendemmo prendeste presero|fare impf facevo facevi faceva facevamo facevate facevano|essere subimpf fossi fossi fosse fossimo foste fossero|tradurre pres traduco traduci traduce traduciamo traducete traducono
scegliere pres scelgo scegli sceglie scegliamo scegliete scelgono|opporsi pres mi+oppongo ti+opponi si+oppone ci+opponiamo vi+opponete si+oppongono|venire cond verrei verresti verrebbe verremmo verreste verrebbero`.split(/[|\n]/);
for(const line of forms){const [v,t,...f]=line.split(' ').map(x=>x.replace('+',' '));assert.deepEqual(italian.read(`[0,1,2,3,4,5].map(i=>form('${v}','${t}',i))`),f,v+' '+t)}
for(const [v,t,i,f] of [['alzarsi','pp',0,'mi sono alzato/a'],['alzarsi','cmd',1,'alzati'],['alzarsi','neg',1,'non alzarti'],['alzarsi','cmd',3,'alziamoci'],['andare','pp',5,'sono andati/e'],['fare','pp',2,'ha fatto'],['parlare','neg',1,'non parlare'],['dire','cmd',1,"di'"],['farsi','cmd',1,'fatti'],['distrarsi','pp',0,'mi sono distratto/a'],['opporsi','neg',1,'non opporti'],['mostrare','part',0,'mostrato'],['seppellire','part',0,'sepolto / seppellito'],['nevicare','pres',1,''],['piovere','pres',0,''],['potere','cmd',1,''],['vedere','part',0,'visto / veduto']])assert.equal(italian.run(`form('${v}','${t}',${i})`),f,v+' '+t);
for(const v of ['parlare','finire','mangiare','pagare','lavarsi'])assert.equal(italian.run(`isIrreg('${v}')`),false,v);
for(const v of ['essere','sedersi','prendere'])assert.equal(italian.run(`isIrreg('${v}')`),true,v);
const odd=italian.read("verbs.flatMap(x=>[...STUDY_T.map(t=>t[0]),'ger','part'].flatMap(t=>[0,1,2,3,4,5].map(i=>form(x.v,t,i)).filter(f=>f&&!/^[a-zàèéìòù' \\/]+$/.test(f)||/undefined|  /.test(f)).map(f=>x.v+' '+t+' '+f)))");
assert.deepEqual(odd,[]);
for(const [person,f] of [[2,'è andato / ha corso'],[3,'è andata / ha corso'],[4,'è andato/a / ha corso']])assert.equal(italian.run(`agreedForm('è andato/a / ha corso',${person})`),f);
assert.equal(italian.run("spokenForm('sono andato/a')"),'sono andato');assert.equal(italian.run('spokenForm("di\'")'),'di');

assert.deepEqual(italian.read("['opporre','opporsi','alzare','alzarsi','mostrare'].map(otherForm)"),['opporsi','opporre','alzarsi','alzare','']);

// 2. Every verb has a meaning in every card language, and every family verb is in the list.
for(const l of ['en','de','fr','es'])assert.deepEqual(italian.read(`WORDS.filter(v=>!LOCALES.${l}.italian.glosses[v])`),[]);
assert.deepEqual(italian.read('FAMILIES.flatMap(f=>f.verbs).filter(v=>!byVerb[v])'),[]);
assert.deepEqual(italian.read("Object.values(LOCALES).map(l=>Object.keys(l.italian.messages).sort().join()).filter((k,i,a)=>k!==a[0])"),[]);
// Meanings are never shown in Italian while Italian is studied.
for(const [settings,card] of [[{appLanguage:'de',cardLanguage:'it'},'de'],[{appLanguage:'it',cardLanguage:'it'},'en'],[{appLanguage:'it',cardLanguage:'fr'},'fr'],[{appLanguage:'es',cardLanguage:'es'},'es'],[{appLanguage:'en',cardLanguage:'es'},'es']]){
 const saved=stored(italian);Object.assign(saved.settings,settings);const app=open(saved);assert.equal(app.run('cardLang'),card);assert.equal(app.run('appLang'),settings.appLanguage);
}

// Every language with Italian content has the same notes, rules, families and tenses.
for(const l of ['de','fr','es'])for(const k of ['notes','regularExtra','regularRules','familyNotes','families','tenses'])assert.deepEqual(italian.read(`Object.keys(LOCALES.${l}.italian.${k}).sort()`),italian.read(`Object.keys(LOCALES.en.italian.${k}).sort()`),l+' '+k);
{const saved=stored(italian);Object.assign(saved.settings,{appLanguage:'es',cardLanguage:'es'});const app=open(saved);assert.equal(app.run("verbMeaning('andare')"),'ir');assert.equal(app.run("verbMeaning('prendere')"),'tomar; coger')}

// 3. No screen mentions Spanish, apart from the choice of study language, the choice of app icon and the general licence notices.
for(const [lang,cards] of [['en','en'],['de','de'],['fr','fr'],['it','it'],['es','es'],['es','fr']])for(const android of [false,true]){
 // Spanish meanings are marked lang="es" when they are in use.
 const ownLang=cards==='es'?/ lang="es"/g:'';
 const saved=stored(italian);saved.settings.appLanguage=lang;saved.settings.cardLanguage=cards;
 const app=open(saved,{android});
 for(const page of ['study','verbs','reference','history','settings']){
  app.run(`page='${page}';selected=null;refSection=null;render()`);
  const html=app.node('main').innerHTML.replace(/<pre[\s\S]*?<\/pre>/g,'').replace(/value="spanish"/g,'').replace(/<option value="es"[\s\S]*?<\/option>/g,'').replace(/<section[^>]*id="appIcon"[\s\S]*?<\/section>/,'').replace(ownLang,'');
  assert.doesNotMatch(html,/Spanish|Spanisch|espagnol|spagnol|haber|undefined|lang="es"/i,lang+' '+page);
  if(cards!=='es')assert.doesNotMatch(html.replace(/<section class="panel" id="languageSettings">[\s\S]*?<\/section>/,''),/español/i,lang+' '+page);
 }
 app.run("openStudyView('hub')");assert(app.node('main').innerHTML.includes("openStudyView('grammar')"));
 app.run("openStudyView('grammar')");assert.doesNotMatch(app.node('main').innerHTML.replace(ownLang,''),/Spanish|Spanisch|espagnol|spagnol|undefined/i,lang);
 app.run("openStudyView('vocabulary')");assert.doesNotMatch((app.node('main').innerHTML+app.node('vocabularyRows').innerHTML).replace(ownLang,''),/Spanish|Spanisch|espagnol|spagnol|undefined/i,lang);
 for(const v of ['essere','avere','stare','alzarsi','alzare','piovere']){app.run(`openVerb('${v}')`);assert.doesNotMatch(app.node('main').innerHTML.replace(ownLang,''),/Spanish|Spanisch|espagnol|spagnol|undefined|lang="es"/i)}
 app.run("openReference('regular',0)");assert.match(app.node('main').innerHTML,/finire/);assert.match(app.node('main').innerHTML,/Abito a Roma/);
}

// 4. Studying Italian leaves everything stored for Spanish exactly as it was.
const SPANISH=['history','total','correct','daily','activity','study'],PRACTICE=['deckMode','reviewTenses','familyId','savedVerbs','verbForm','verbPrompt','limit','type','tenses','people','overrides'];
const part=s=>JSON.stringify([...SPANISH.map(k=>s[k]),...PRACTICE.map(k=>s.settings[k])]);
const before=part(stored(spanish));
italian.run("for(let i=0;i<12;i++){flip();rate(i%3>0)}setting('limit',1500);toggle('tenses','rem',true);saveVerb('andare');setDeckMode('saved');setGoal(100);setAppearance('theme','dark')");
const after=stored(italian);
assert.equal(part(after),before);assert.equal(after.italian.total,12);assert.equal(after.italian.settings.limit,1500);assert.deepEqual(after.italian.settings.savedVerbs,['andare']);
assert.equal(after.settings.goal,100);assert.equal(after.settings.theme,'dark');
// The daily goal is shared, so put it back before comparing today's Spanish activity.
italian.run('setGoal(50)');
const back=change(italian,'es');
assert.equal(back.run('STUDY_LANG'),'es');assert.equal(back.run('verbs.length'),spanish.run('verbs.length'));assert.equal(part(stored(back)),before);
assert.deepEqual(back.read('state.history'),spanish.read('state.history'));assert.deepEqual(back.read('state.study'),spanish.read('state.study'));
back.run('flip();rate(true)');
const again=change(back,'it');assert.equal(again.run('state.total'),12);assert.equal(again.run('state.settings.limit'),1500);assert.deepEqual(stored(again).italian.history,after.italian.history);

// 5. Backups: one file holds both languages; a backup from before Italian restores Spanish and keeps Italian.
const restore=async(app,backup)=>{app.run('confirm=()=>true');await app.run(`importProgress({text:async()=>${JSON.stringify(JSON.stringify(backup))}})`);return stored(app)};
(async()=>{
 const full={format:KEY,state:stored(again)},old={format:'verbo-es-v1',state:stored(spanish)};delete old.state.studyLanguage;assert(!old.state.italian);
 again.run('textBackup()');assert.deepEqual(JSON.parse(again.node('backupText').value).state.history,full.state.history);
 for(const studyLanguage of ['es','it']){
  const fresh=await restore(open({...profile(),history:{},studyLanguage}),full);
  assert.equal(fresh.studyLanguage,studyLanguage);assert.deepEqual(fresh.history,full.state.history);assert.deepEqual(fresh.italian.history,full.state.italian.history);
  assert.deepEqual(fresh.study.decks,full.state.study.decks);assert.deepEqual(fresh.study.progress,full.state.study.progress);
  const kept=await restore(open({...stored(again),history:{},studyLanguage}),old);
  assert.deepEqual(Object.keys(kept.history),Object.keys(old.state.history));assert.deepEqual(kept.italian.history,full.state.italian.history);
  assert.deepEqual(kept.study.decks.map(d=>d.id),old.state.study.decks.map(d=>d.id));
  // A damaged backup changes nothing.
  const app=open({...stored(again),studyLanguage}),unchanged=app.memory[KEY];
  for(const bad of [{...full,format:'x'},{...full,state:{...full.state,italian:{history:{}}}},{...full,state:{...full.state,study:{decks:[{}]}}}]){await restore(app,bad);assert.equal(app.memory[KEY],unchanged)}
 }
 console.log('PASS: Italian conjugation, content and screens; separate progress, switching and backups.');
})().catch(e=>{console.error(e);process.exit(1)});
