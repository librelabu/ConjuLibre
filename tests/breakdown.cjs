// SPDX-License-Identifier: GPL-3.0-only
// Levels and themes: every deck and topic has one, and History adds up progress by them.
const assert=require('node:assert/strict');
const {scripts,read}=require('../scripts/lib/web-source.cjs');
const {boot,profile}=require('./helpers/screens.cjs');
const review=(known,missed)=>({known,missed,priority:1,last:1});
for(const l of ['es','it','fr']){
 const app=boot({scripts,read,saved:{studyLanguage:l}});
 const decks=app.read('VOCABULARY.map(d=>d.id)'),themes=app.read('Object.keys(VOCAB_THEMES)');
 for(const d of decks)assert(themes.includes(app.run(`vocabTheme('${d}')`)),l+' deck has no theme: '+d);
 const listed=app.read('Object.values(VOCAB_THEMES).flatMap(s=>s.split(" "))');assert.equal(new Set(listed).size,listed.length,'A deck is in two themes');
 for(const id of Object.keys(app.read('LOCALES')))for(const t of themes)assert(app.run(`LOCALES['${id}'].messages['vocabTheme.${t}']`),id+' '+t);
 const topics=new Set(app.read('Object.values(BUILTIN_CARDS).flat().map(c=>c.topicId)'));
 const levels=app.read('Object.values(GRAMMAR_LEVELS[STUDY_LANG]).flatMap(s=>s.split(" "))');
 assert.equal(new Set(levels).size,levels.length,l+' topic has two levels');
 // Word patterns depend on the card language, and a few are not shown in every one.
 assert.deepEqual(levels.filter(t=>!topics.has(t)&&!t.startsWith('patterns:')),[],l+' level for an unknown topic');
 for(const by of ['level','theme']){const groups=app.read(`vocabularyGroupStats('${by}')`);assert.equal(groups.flatMap(g=>g.decks).length,decks.length);assert.equal(groups.reduce((n,g)=>n+g.total,0),app.run('Object.values(VOCAB_CARDS).flat().length'))}
}
const saved=profile();
saved.history={'ser|pres':review(3,1),'ser|pret':review(1,0),'realizar|pres':review(1,4)};
saved.study.progress={'vocab:weather-seasons':{last:1,days:{},cards:{'v-1':review(3,1)}},'vocab:environment-sustainability':{last:1,days:{},cards:{'v-1':review(0,4)}},
 'grammar:usage':{last:1,days:{},cards:{'grammar:nksxnx:rule':review(1,1)}}};
const app=boot({scripts,read,saved}),html=()=>app.node('main').innerHTML,panel=()=>app.node('historyBreakdown').innerHTML;
const pick=(list,id)=>{const g=app.read(list).find(g=>g.id===id);return [g.studied,g.reviews,g.accuracy]};
assert.deepEqual(pick('verbLevelStats()','A1'),[1,5,.8]);assert.deepEqual(pick('verbLevelStats()','B1'),[1,5,.2]);assert.deepEqual(pick('verbLevelStats()','C1'),[0,0,null]);
assert.deepEqual(pick("vocabularyGroupStats('theme')",'nature'),[2,8,.375]);assert.deepEqual(pick("vocabularyGroupStats('level')",'A2'),[1,4,.75]);
assert.deepEqual(pick('grammarLevelStats()','A1'),[1,2,.5]);
// The four category buttons stay, and each category offers its own groups.
app.run("nav('history')");assert.equal(html().split('setHistoryScope(').length-1,4);assert(html().includes('80%'));
app.run("setHistoryGroup('tense')");assert(panel().includes("openTenseReference('pres')"));app.run("setHistoryGroup('theme')");assert(panel().includes("openTenseReference('pres')"),'Verbs have no themes');
app.run("setHistoryScope('vocabulary');setHistoryGroup('theme')");assert(panel().includes('Nature &amp; environment')&&panel().includes("selectHistoryDeck('vocab:weather-seasons')"));
app.run("setHistoryGroup('deck')");assert(panel().includes('historyDeckRows'));app.run("setHistoryScope('verbs')");assert(html().includes("openTenseReference('pres')"),'Each category remembers its choice');
// Verb rankings can be sorted by level.
app.run("histFilter='all';histVisible=3000;histSort='level';historyRows()");const order=[...app.node('histRows').innerHTML.matchAll(/class="tag">([ABC]\d)</g)].map(m=>m[1]);
assert.equal(order.length,app.run('verbs.length'));assert.deepEqual(order,[...order].sort());
// Choosing vocabulary: themes open to decks, follow the level filter, and give way to search results.
const rows=()=>app.node('vocabularyRows').innerHTML;
app.run("openStudyView('vocabulary');setVocabGroup('theme')");assert.equal(rows().split('<details').length-1,14);assert.equal(rows().split('chooseStudySet').length-1,74);
app.run("setVocabLevel('A1')");assert(!rows().includes('Body &amp; health')&&rows().includes('Basics')&&!rows().includes('>A2<'));
app.run("setVocabLevel('');vocabQuery='nature';vocabularyRows()");assert(!rows().includes('<details'));assert.equal(rows().split('chooseStudySet').length-1,4);
// The level of the set being studied is in the top bar. Verbs, and decks without one, show none.
app.run("chooseStudySet('vocab:weather-seasons')");assert.match(html(),/study-set-label">Vocabulary: Weather &amp; Seasons<\/span><span class="tag">A2</);assert(html().includes('current: Vocabulary: Weather &amp; Seasons · A2'));
app.run("chooseStudySet('custom:d-one')");assert(!/study-selector.*class="tag"/.test(html()));
app.run("getCustom('custom:d-one').level='B1';renderStudy()");assert.match(html(),/study-set-label">[^<]*<\/span><span class="tag">B1</);
console.log('Levels and themes passed.');
