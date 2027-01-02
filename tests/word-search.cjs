// SPDX-License-Identifier: GPL-3.0-only
// Vocabulary search beside the verb library, in every studied language, and the labels of the scroll handle.
const assert=require('node:assert/strict');
const {scripts,read}=require('../scripts/lib/web-source.cjs');
const {boot,profile}=require('./helpers/screens.cjs');
const open=(extra={})=>boot({scripts,read,saved:{...profile(),...extra}});
const find=(app,q)=>app.read(`(query=${JSON.stringify(q)},foundWords().map(w=>w.card.front))`);
let app=open();const html=()=>app.node('main').innerHTML,rows=()=>app.node('wordrows').innerHTML,count=()=>rows().split('<details').length-1;
app.run("nav('verbs')");assert(html().includes('verb-filters'));
app.run("setLibraryKind('vocabulary')");assert(html().includes('level-filter')&&!html().includes('verb-filters'));
const total=app.read('VOCABULARY').reduce((n,d)=>n+d.cards.length,0);assert.equal(count(),total);
// Either language, without accents or articles; the word itself comes before words that only contain it.
assert.equal(find(app,'sun')[0],'el sol');assert.equal(find(app,'SNOW')[0],'la nieve');assert.equal(find(app,'nieve')[0],'la nieve');
assert(find(app,'cafe con leche').includes('el café con leche'));assert.deepEqual(find(app,'divertida'),['divertido/a']);assert.deepEqual(find(app,'zzz'),[]);
// The words typed stay when switching, and both buttons show their number of matches.
app.run("query='rain';libraryRows()");const words=app.node('matches-vocabulary').textContent,verbs=app.node('matches-verbs').textContent;
assert.equal(+words,count());assert(+verbs>0);app.run("setLibraryKind('verbs')");assert(html().includes('value="rain"'));assert.equal(app.node('verbrows').innerHTML.split('<button').length-1,+verbs);
app.run("setLibraryKind('vocabulary');query='zzz';libraryRows()");assert(rows().includes('No matching words'));
app.run("query='';setWordLevel('B1')");assert.equal(count(),app.read('VOCABULARY').filter(d=>d.level==='B1').reduce((n,d)=>n+d.cards.length,0));app.run("setWordLevel('')");
// Handle labels: level or letter for words, rank or letter for verbs. Letters never go backwards.
const labels=()=>app.read('listItems.map(listLabel)'),ordered=(app,l)=>app.run(`(()=>{const x=listItems.map(listLabel);return x.every((a,i)=>!i||a.localeCompare(x[i-1],STUDY_LANG,{sensitivity:'base'})>=0)})()`);
assert.deepEqual([...new Set(labels())],['A1','A2','B1','B2']);
app.run("state.settings.wordSort='alphabetical';save();wordRows()");assert(labels().every(l=>/^[A-ZÑ]$/.test(l)));assert(ordered(app));
assert.equal(app.read("listItems.map(w=>[w.card.front,listLabel(w)]).find(x=>x[0]==='la nieve')")[1],'N');
// Phrases go by their first real word; a word that is only an article or preposition stays as it is.
const keys=(app,list)=>app.read(JSON.stringify(list)+'.map(sortKey)');
assert.deepEqual(keys(app,['la nieve','a la derecha','al horno','un momento','el abogado / la abogada','a','la','lo siento','algún / alguno/a']),['nieve','derecha','horno','momento','abogado / la abogada','a','la','lo siento','algún / alguno/a']);
app.run("state.study.progress['vocab:weather-seasons']={cards:{},days:{},last:1};nav('history');setHistoryScope('vocabulary');selectHistoryDeck('vocab:weather-seasons');sortHistoryCards('alpha')");
const ranked=[...app.node('historyCardRows').innerHTML.matchAll(/<strong>(.*?)</g)].map(m=>m[1]);assert(ranked.length>10);assert.deepEqual(ranked,[...ranked].sort((a,b)=>app.run(`sortKey(${JSON.stringify(a)}).localeCompare(sortKey(${JSON.stringify(b)}))`)));
app.run("nav('verbs')");
const saved=JSON.parse(app.memory['conjulibre-es-v1']);assert.equal(saved.settings.wordSort,'alphabetical');
app.run("setLibraryKind('verbs')");assert.deepEqual(labels().slice(0,2),['1','2']);
app.run("state.settings.librarySort='alphabetical';listRows()");assert(ordered(app));
// Opening a verb and going back returns to the list that was in use; a deck opens from a word.
app.run("setLibraryKind('vocabulary');nav('history');nav('verbs')");assert(html().includes('level-filter'));
app.run("setLibraryKind('verbs');openVerb('tener');libraryKind='vocabulary';goBack()");assert.equal(app.run('libraryKind'),'verbs');
// Old data without this setting, or with a bad one, uses the order by level.
app=open({settings:{...profile().settings,wordSort:'x'}});assert.equal(app.run('state.settings.wordSort'),'level');
for(const [lang,word,article] of [['it','snow','la neve'],['fr','winter','l’hiver']]){
 app=open({studyLanguage:lang});app.run("nav('verbs');setLibraryKind('vocabulary')");assert.equal(find(app,word)[0],article);assert.equal(find(app,article)[0],article);
 app.run("query='';state.settings.wordSort='alphabetical';wordRows()");assert(ordered(app),lang);
 assert.deepEqual(keys(app,lang==='it'?['l’acqua','alla fine','all’estero','un’altra','lo zio','la']:['l’eau','à la charge de','à l’est','au lieu de','une paire','un / une','là']),lang==='it'?['acqua','fine','estero','altra','zio','la']:['eau','charge de','est','lieu de','paire','un / une','là']);
 // Meanings follow the card language.
 app.run("setLanguage('cardLanguage','de')");assert.equal(find(app,lang==='it'?'Schnee':'Winter')[0],article);
}
console.log('PASS: vocabulary search in Spanish, Italian and French, match counts, levels, sorting and scroll labels.');
