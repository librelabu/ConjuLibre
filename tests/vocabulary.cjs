// SPDX-License-Identifier: GPL-3.0-only
// Included vocabulary decks: permanent IDs, levels, study, progress, backups, names, and Italian study.
const assert=require('node:assert/strict');
const {scripts,read}=require('../scripts/lib/web-source.cjs');
const {boot,profile}=require('./helpers/screens.cjs');
const KEY='conjulibre-es-v1',open=(saved=profile())=>boot({scripts,read,saved}),stored=app=>JSON.parse(app.memory[KEY]);
// Saved progress refers to these. Add new decks and counts here; never lower or remove one.
const released=require('./fixtures/vocabulary-ids.json');
let app=open();const decks=app.read('VOCABULARY');
assert.equal(new Set(decks.map(d=>d.id)).size,decks.length);
for(const d of decks){
 assert.match(d.id,/^[a-z0-9-]{1,60}$/);assert(['A1','A2','B1','B2','C1','C2'].includes(d.level),d.id);
 const numbers=d.cards.map(c=>c[0]);assert.equal(new Set(numbers).size,numbers.length,d.id+' has a repeated card number');
 for(const [n,es,en,note] of d.cards){assert(Number.isInteger(n)&&n>0&&n<10000);for(const t of note===undefined?[es,en]:[es,en,note])assert(t&&t===t.trim()&&t.length<=500,d.id+' '+n)}
}
for(const [id,cards] of Object.entries(released)){const d=decks.find(d=>d.id===id);assert(d,'Released deck is missing: '+id);const have=new Map(d.cards.map(c=>[c[0],c[1]]));for(const [n,es] of cards)assert(have.has(n),'Released card is missing: '+id+' '+n+' '+es)}
// Every language names every deck.
assert.deepEqual(app.read("Object.entries(LOCALES).filter(([l,x])=>l!=='en'&&JSON.stringify(Object.keys(x.vocabulary))!==JSON.stringify(VOCABULARY.map(d=>d.id))).map(x=>x[0])"),[]);
// The list filters by level and by name, ignoring accents and case.
const rows=()=>app.node('vocabularyRows').innerHTML,count=()=>rows().split('<button').length-1;
app.run("openStudyView('hub');openStudyView('vocabulary')");assert.equal(count(),decks.length);
app.run("setVocabLevel('A1')");assert.equal(count(),decks.filter(d=>d.level==='A1').length);assert(!rows().includes('>A2<'));
app.run("setVocabLevel('');vocabQuery='WEATHER';vocabularyRows()");assert.equal(count(),1);app.run("vocabQuery='zzz';vocabularyRows()");assert(rows().includes('No decks match'));app.run("vocabQuery=''");
// Spanish comes first, and the direction can be switched.
const ID='vocab:weather-seasons',html=()=>app.node('main').innerHTML;
app.run(`chooseStudySet('${ID}')`);assert.equal(app.run('studySetLabel()'),'Vocabulary: Weather & Seasons');
assert.match(html(),/generic-front [^>]*lang="es"/);assert(html().includes('ES → EN'));
app.run('switchDirection();flipGeneric()');assert.match(html(),/generic-front [^>]*lang="en"/);assert.match(html(),/solution-word [^>]*lang="es"/);assert(html().includes('EN → ES'));
const card=app.run('genericCard.id');app.run('rateGeneric(true)');assert.equal(stored(app).study.progress[ID].cards[card].known,1);
assert.equal(stored(app).study.decks.length,2,'Included decks are not copied into the learner’s own');
// Progress, direction and a launch choice survive a restart; unknown card numbers are kept and malformed ones dropped.
const saved=stored(app);saved.study.primary=ID;Object.assign(saved.study.progress[ID].cards,{'v-9999':{known:1,missed:0,priority:1,last:1},'x':{known:1,missed:0,priority:1,last:1}});
app=open(saved);assert.deepEqual(Object.keys(app.read('state.study.progress')[ID].cards).sort(),[card,'v-9999'].sort());assert.equal(app.run(`reversedSet('${ID}')`),true);assert.equal(app.run('activeSet'),ID);
app.run("openStudyView('hub')");assert(html().includes('practiceLastStudiedVocabulary'));
app.run("nav('history');setHistoryScope('vocabulary')");assert(html().includes('Weather &amp; Seasons'));assert(!html().includes('history-archive-toggle'));
app.run(`selectHistoryDeck('${ID}')`);assert(html().includes('Card rankings'));
// Other card languages are told that meanings are in English. Deck names follow the app language.
app=open({...profile(),settings:{...profile().settings,appLanguage:'de',cardLanguage:'de'}});app.run("openStudyView('vocabulary')");
assert(html().includes('nur auf Englisch'));assert(rows().includes('Wetter und Jahreszeiten'));app.run("setLanguage('appLanguage','en')");assert(rows().includes('Weather &amp; Seasons'));
// Italian study has no vocabulary decks and leaves Spanish progress alone.
app=open({...saved,studyLanguage:'it'});app.run("openStudyView('hub')");assert(!html().includes("openStudyView('vocabulary')"));app.run("nav('history')");assert(!html().includes("setHistoryScope('vocabulary')"));
app.run('save()');assert.deepEqual(stored(app).study.progress[ID],saved.study.progress[ID]);
console.log('PASS: '+decks.length+' included vocabulary decks with permanent IDs, levels, search, study in both directions, saved progress and history.');
