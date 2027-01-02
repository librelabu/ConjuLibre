// SPDX-License-Identifier: GPL-3.0-only
// Included vocabulary decks: permanent IDs, levels, study, progress, backups, names, and Italian study.
const assert=require('node:assert/strict');
const {scripts,read}=require('../scripts/lib/web-source.cjs');
const {boot,profile}=require('./helpers/screens.cjs');
const KEY='conjulibre-es-v1',open=(saved=profile())=>boot({scripts,read,saved}),stored=app=>JSON.parse(app.memory[KEY]);
// Saved progress refers to the released IDs. Add new decks and cards to the fixtures; never lower or remove one.
// Every language translates every deck name, meaning and note, and nothing else.
const shape=(decks,pick)=>Object.fromEntries(decks.map(d=>[d.id,pick(d)]).filter(([,n])=>n.length)),keys=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,Object.keys(v).map(Number)]));
function checkDecks(decks,released,translations){
 assert.equal(new Set(decks.map(d=>d.id)).size,decks.length);
 for(const d of decks){
  assert.match(d.id,/^[a-z0-9-]{1,60}$/);assert(['A1','A2','B1','B2','C1','C2'].includes(d.level),d.id);
  const numbers=d.cards.map(c=>c[0]);assert.equal(new Set(numbers).size,numbers.length,d.id+' has a repeated card number');
  assert.equal(new Set(d.cards.map(c=>c[1])).size,d.cards.length,d.id+' has a repeated card');
  for(const [n,front,en,note] of d.cards){assert(Number.isInteger(n)&&n>0&&n<10000);for(const t of note===undefined?[front,en]:[front,en,note])assert(t&&t===t.trim()&&t.length<=500,d.id+' '+n)}
 }
 for(const [id,cards] of Object.entries(released)){const d=decks.find(d=>d.id===id);assert(d,'Released deck is missing: '+id);const have=new Map(d.cards.map(c=>[c[0],c[1]]));for(const [n,front] of cards)assert(have.has(n),'Released card is missing: '+id+' '+n+' '+front)}
 for(const [l,own] of Object.entries(translations)){
  assert.deepEqual(Object.keys(own.names),decks.map(d=>d.id),l);
  if(own.meanings){
   assert.deepEqual(keys(own.meanings),shape(decks,d=>d.cards.map(c=>c[0]).sort((a,b)=>a-b)),l+' meanings');
   assert.deepEqual(keys(own.notes),shape(decks,d=>d.cards.filter(c=>c[3]).map(c=>c[0]).sort((a,b)=>a-b)),l+' notes');
  }
  for(const group of [own.names,...Object.values(own.meanings||{}),...Object.values(own.notes||{})])for(const t of Object.values(group))assert(t&&t===t.trim()&&t.length<=500,l+' '+t);
 }
}
let app=open();const decks=app.read('VOCABULARY'),translated=app=>app.read("Object.fromEntries(Object.entries(LOCALES).filter(([l])=>l!=='en').map(([l,x])=>[l,x.vocabulary]))");
checkDecks(decks,require('./fixtures/vocabulary-ids.json'),translated(app));
// Meanings of Spanish words are never shown in Spanish, so Spanish has only the deck names.
for(const [l,x] of Object.entries(translated(app)))assert.equal(!!x.meanings,l!=='es',l);
// The list filters by level and by name, ignoring accents and case.
const rows=()=>app.node('vocabularyRows').innerHTML,count=()=>rows().split('<button').length-1;
app.run("openStudyView('hub');openStudyView('vocabulary')");assert.equal(count(),decks.length);
// Decks are listed from the easiest level to the hardest, in both studied languages.
const shown=()=>[...rows().matchAll(/>([ABC][12])</g)].map(m=>m[1]);assert.equal(shown().length,decks.length);assert.deepEqual(shown(),shown().sort());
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
// Deck names follow the app language and meanings the card language; changing it keeps the card and its progress.
app=open({...profile(),settings:{...profile().settings,appLanguage:'de',cardLanguage:'de'}});app.run("openStudyView('vocabulary')");
assert(rows().includes('Wetter und Jahreszeiten'));app.run("setLanguage('appLanguage','en')");assert(rows().includes('Weather &amp; Seasons'));
app.run(`chooseStudySet('${ID}');genericCard=setCards('${ID}').find(c=>c.front==='la nieve');flipGeneric()`);assert(html().includes('Schnee')&&html().includes('ES → DE'));assert.match(html(),/solution-word [^>]*lang="de"/);
for(const [l,word] of [['fr','neige'],['it','neve'],['en','snow']]){app.run(`setLanguage('cardLanguage','${l}')`);assert.equal(app.run('genericCard.front'),'la nieve');assert(html().includes(word)&&html().includes('ES → '+l.toUpperCase()),l)}
// Italian study has its own decks with separate IDs, and leaves Spanish progress alone.
app=open({...saved,studyLanguage:'it'});const italian=app.read('VOCABULARY'),own=translated(app);
checkDecks(italian,require('./fixtures/italian-vocabulary-ids.json'),own);
for(const l of ['de','fr','es'])assert(own[l].meanings,l);
assert(italian.every(d=>d.id.startsWith('it-')));assert(!italian.some(d=>decks.some(x=>x.id===d.id)));
app.run("openStudyView('hub')");assert(html().includes("openStudyView('vocabulary')"));app.run("openStudyView('vocabulary')");assert.equal(count(),italian.length);assert.equal(shown().length,italian.length);assert.deepEqual(shown(),shown().sort());
const IT='vocab:it-weather-seasons';app.run(`chooseStudySet('${IT}');genericCard=setCards('${IT}').find(c=>c.front==='la neve');flipGeneric()`);
assert(html().includes('snow')&&html().includes('IT → EN'));assert.match(html(),/generic-front [^>]*lang="it"/);assert.match(html(),/solution-word [^>]*lang="en"/);
app.run("setLanguage('cardLanguage','de')");assert(html().includes('Schnee')&&html().includes('IT → DE'));
app.run("setLanguage('cardLanguage','es')");assert(html().includes('nieve')&&html().includes('IT → ES'));app.run("setLanguage('cardLanguage','de')");
const snow=app.run('genericCard.id');app.run('rateGeneric(true)');assert.equal(stored(app).italian.study.progress[IT].cards[snow].known,1);
app.run('switchDirection()');assert(html().includes('DE → IT'));
app.run("nav('history');setHistoryScope('vocabulary')");assert(html().includes('Weather &amp; Seasons'));
assert.deepEqual(stored(app).study.progress[ID],saved.study.progress[ID]);assert(!stored(app).study.progress[IT]);
app=open(stored(app));assert.equal(app.run(`state.study.progress['${IT}'].cards['${snow}'].known`),1);
app=open({...stored(app),studyLanguage:'es'});assert(!app.read('vocabIds()').includes(IT));app.run('save()');assert.equal(stored(app).italian.study.progress[IT].cards[snow].known,1);
// French study too. Nouns that hide their gender behind l’ or les say it in a note.
app=open({...stored(app),studyLanguage:'fr'});const french=app.read('VOCABULARY'),frenchOwn=translated(app);
checkDecks(french,require('./fixtures/french-vocabulary-ids.json'),frenchOwn);
for(const l of ['de','es','it'])assert(frenchOwn[l].meanings,l);
assert(french.every(d=>d.id.startsWith('fr-')));assert.equal(french.length,italian.length);
app.run("setLanguage('cardLanguage','en');openStudyView('hub');openStudyView('vocabulary')");assert.equal(count(),french.length);assert.deepEqual(shown(),shown().sort());
const FR='vocab:fr-weather-seasons';app.run(`chooseStudySet('${FR}');genericCard=setCards('${FR}').find(c=>c.front==='la neige');flipGeneric()`);
assert(html().includes('snow')&&html().includes('FR → EN'));assert.match(html(),/solution-word [^>]*lang="en"/);
app.run(`genericCard=setCards('${FR}').find(c=>c.front==='l’hiver');flipGeneric();if(!/Masculine/.test(document.querySelector('main').innerHTML))flipGeneric()`);assert(html().includes('Masculine.'));
app.run('rateGeneric(true)');assert.equal(Object.keys(stored(app).french.study.progress[FR].cards).length,1);assert(stored(app).italian.study.progress[IT]);
console.log('PASS: '+decks.length+' Spanish, '+italian.length+' Italian and '+french.length+' French vocabulary decks with permanent IDs, levels, search, study in both directions, saved progress and history.');
