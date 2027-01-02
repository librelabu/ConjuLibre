// SPDX-License-Identifier: GPL-3.0-only
// Studying French: its conjugation, its content, and that Spanish and Italian progress is never changed by it.
const assert=require('node:assert/strict');
const {scripts,read}=require('../scripts/lib/web-source.cjs');
const {boot,profile}=require('./helpers/screens.cjs');
const ids=require('./fixtures/grammar-ids-v1.1.2.json'),KEY='conjulibre-es-v1';
const open=(saved,options={})=>boot({scripts,read,saved,...options}),stored=app=>JSON.parse(app.memory[KEY]);
const change=(app,id)=>{app.run(`location.reload=()=>{globalThis.reloaded=true};setStudyLanguage('${id}')`);assert.equal(app.run('reloaded'),true);return open(stored(app))};

// 1. Conjugation.
const spanish=open(profile(ids)),italian=change(spanish,'it');italian.run("for(let i=0;i<5;i++){flip();rate(true)}saveVerb('andare')");
const french=change(italian,'fr');
assert.equal(french.run('STUDY_LANG'),'fr');assert.equal(french.run('verbs.length'),2000);assert.equal(french.run('STUDY_T.length'),10);
const forms=`être pres suis es est sommes êtes sont|avoir pres ai as a avons avez ont|aller fut irai iras ira irons irez iront|finir pres finis finis finit finissons finissez finissent
manger impf mangeais mangeais mangeait mangions mangiez mangeaient|commencer pres commence commences commence commençons commencez commencent|appeler pres appelle appelles appelle appelons appelez appellent|acheter fut achèterai achèteras achètera achèterons achèterez achèteront
préférer pres préfère préfères préfère préférons préférez préfèrent|payer cond paierais paierais paierait paierions paieriez paieraient|prendre rem pris pris prit prîmes prîtes prirent|venir rem vins vins vint vînmes vîntes vinrent
faire sub fasse fasses fasse fassions fassiez fassent|pouvoir pres peux peux peut pouvons pouvez peuvent|traduire pres traduis traduis traduit traduisons traduisez traduisent|dire pres dis dis dit disons dites disent|craindre pres crains crains craint craignons craignez craignent`.split(/[|\n]/);
for(const line of forms){const [v,t,...f]=line.split(' ');assert.deepEqual(french.read(`[0,1,2,3,4,5].map(i=>form('${v}','${t}',i).split(' / ')[0])`),f,v+' '+t)}
for(const [v,t,i,f] of [['parler','pp',0,'ai parlé'],['se lever','pres',0,'me lève'],['se lever','cmd',1,'lève-toi'],['se lever','neg',1,'ne te lève pas'],['parler','neg',1,'ne parle pas'],['ouvrir','cmd',1,'ouvre'],['aller','cmd',1,'va'],['être','cmd',4,'soyez'],['pleuvoir','pres',0,''],['falloir','pres',2,'faut'],['acheter','pqp',2,'avait acheté']])assert.equal(french.run(`form(${JSON.stringify(v)},'${t}',${i})`),f,v+' '+t);
assert.match(french.run("form('aller','pp',3)"),/^sommes allé/);
for(const v of ['parler','finir','vendre','manger'])assert.equal(french.run(`isIrreg('${v}')`),false,v);
for(const v of ['être','aller','prendre'])assert.equal(french.run(`isIrreg('${v}')`),true,v);
assert.deepEqual(french.read("verbs.flatMap(x=>[...STUDY_T.map(t=>t[0]),'ger','part'].flatMap(t=>[0,1,2,3,4,5].map(i=>form(x.v,t,i)).filter(f=>f&&!/^[a-zàâçéèêëîïôöûùüœæ’' \\/()-]+$/.test(f)||/undefined|  /.test(f)).map(f=>x.v+' '+t+' '+f)))"),[]);

// 2. Every verb has a meaning in every card language, every family verb is in the list, and every language has the same content.
for(const l of ['en','de','es','it']){
 assert.deepEqual(french.read(`WORDS.filter(v=>!LOCALES.${l}.french.glosses[v])`),[]);
 for(const k of ['notes','regularExtra','regularRules','familyNotes','families','tenses'])assert.deepEqual(french.read(`Object.keys(LOCALES.${l}.french.${k}).sort()`),french.read(`Object.keys(LOCALES.en.french.${k}).sort()`),l+' '+k);
}
assert.deepEqual(french.read('FAMILIES.flatMap(f=>f.verbs).filter(v=>!byVerb[v])'),[]);
assert.deepEqual(french.read("Object.values(LOCALES).map(l=>Object.keys(l.french.messages).sort().join()).filter((k,i,a)=>k!==a[0])"),[]);
// Meanings are never shown in French while French is studied.
for(const [settings,card] of [[{appLanguage:'de',cardLanguage:'fr'},'de'],[{appLanguage:'fr',cardLanguage:'fr'},'en'],[{appLanguage:'fr',cardLanguage:'it'},'it'],[{appLanguage:'es',cardLanguage:'es'},'es']]){
 const saved=stored(french);Object.assign(saved.settings,settings);const app=open(saved);assert.equal(app.run('cardLang'),card);assert.equal(app.run('appLang'),settings.appLanguage);
}

// 3. No screen mentions Spanish or Italian as the studied language.
const OTHER=/Spanish|Spanisch|espagnol|spagnol|Italian\b|Italienisch|openVerb\('(?:haber|estar|avere|essere)'|undefined/i;
for(const [lang,cards] of [['en','en'],['de','de'],['fr','en'],['it','it'],['es','es']])for(const android of [false,true]){
 const saved=stored(french);saved.settings.appLanguage=lang;saved.settings.cardLanguage=cards;const app=open(saved,{android}),html=()=>app.node('main').innerHTML;
 const clean=text=>text.replace(/<pre[\s\S]*?<\/pre>/g,'').replace(/value="spanish"/g,'').replace(/<option value="\w\w"[\s\S]*?<\/option>/g,'').replace(/<section[^>]*id="appIcon"[\s\S]*?<\/section>/,'');
 for(const page of ['study','verbs','reference','history','settings']){app.run(`page='${page}';selected=null;refSection=null;render()`);assert.doesNotMatch(clean(html()),OTHER,lang+' '+page)}
 for(const view of ['hub','grammar','vocabulary']){app.run(`openStudyView('${view}')`);assert.doesNotMatch(clean(html()+(view==='vocabulary'?app.node('vocabularyRows').innerHTML:'')),OTHER,lang+' '+view)}
 for(const v of ['être','avoir','se lever','lever','pleuvoir','aller']){app.run(`openVerb('${v}')`);assert.doesNotMatch(clean(html()),OTHER,lang+' '+v)}
 app.run("openReference('regular',0)");assert.match(html(),/finir/);
}

// 4. Studying French leaves everything stored for Spanish and Italian exactly as it was.
const SPANISH=['history','total','correct','daily','activity','study'],PRACTICE=['deckMode','reviewTenses','familyId','savedVerbs','verbForm','verbPrompt','limit','type','tenses','people','overrides'];
const part=s=>JSON.stringify([...SPANISH.map(k=>s[k]),...PRACTICE.map(k=>s.settings[k]),s.italian]),before=part(stored(italian));
french.run("for(let i=0;i<12;i++){flip();rate(i%3>0)}setting('limit',1500);toggle('tenses','rem',true);saveVerb('aller');setDeckMode('saved')");
const after=stored(french);assert.equal(part(after),before);assert.equal(after.french.total,12);assert.deepEqual(after.french.settings.savedVerbs,['aller']);
const back=change(french,'it');assert.equal(back.run('state.total'),5);back.run('flip();rate(true)');
const again=change(back,'fr');assert.equal(again.run('state.total'),12);assert.equal(again.run('state.settings.limit'),1500);assert.deepEqual(stored(again).french.history,after.french.history);

// 5. Backups: one file holds all three languages; a backup from before French keeps French.
const restore=async(app,backup)=>{app.run('confirm=()=>true');await app.run(`importProgress({text:async()=>${JSON.stringify(JSON.stringify(backup))}})`);return stored(app)};
(async()=>{
 const full={format:KEY,state:stored(again)},old={format:KEY,state:stored(italian)};assert(!old.state.french);
 for(const studyLanguage of ['es','it','fr']){
  const fresh=await restore(open({...profile(),history:{},studyLanguage}),full);
  assert.deepEqual(fresh.history,full.state.history);assert.deepEqual(fresh.italian.history,full.state.italian.history);assert.deepEqual(fresh.french.history,full.state.french.history);
  const kept=await restore(open({...stored(again),history:{},studyLanguage}),old);
  assert.deepEqual(kept.french.history,full.state.french.history);assert.deepEqual(kept.italian.history,old.state.italian.history);
  const app=open({...stored(again),studyLanguage}),unchanged=app.memory[KEY];
  await restore(app,{...full,state:{...full.state,french:{history:{}}}});assert.equal(app.memory[KEY],unchanged);
 }
 console.log('PASS: French conjugation, content and screens; progress separate from Spanish and Italian, switching and backups.');
})().catch(e=>{console.error(e);process.exit(1)});
