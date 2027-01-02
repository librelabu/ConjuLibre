// SPDX-License-Identifier: GPL-3.0-only
// Performance in History, grouped one way at a time: by level, tense, grammar set, theme or deck.
const BREAKDOWNS={verbs:['level','tense'],grammar:['level','set'],vocabulary:['level','theme','deck'],custom:['deck']};
const historyGroups={verbs:'level',grammar:'level',vocabulary:'level',custom:'deck'};
let historyOpenGroup='';
// The switch shared by this panel and the vocabulary list.
function groupSwitch(choices,current,action){
 return `<div class="regular-mode group-switch" role="group" aria-label="${trh('group.label')}">${choices.map(g=>`<button type="button" id="group-${g}" aria-pressed="${g===current}" onclick="${action}('${g}')">${trh('group.'+g)}</button>`).join('')}</div>`;
}
function setHistoryGroup(group){
 if(!BREAKDOWNS[historyScope].includes(group))return;
 historyGroups[historyScope]=group;historyOpenGroup='';historyDeckQuery='';
 document.getElementById('historyBreakdown').innerHTML=breakdownBody();
 document.getElementById('group-'+group)?.focus?.({preventScroll:true});
}
// The bar shows how much has been studied; the percentage beside the name is the share of correct answers.
const studiedBar=(studied,total,color='var(--ui)')=>historyBar(total?studied/total*100:0,color);
const correctShare=accuracy=>accuracy===null?'—':trh('deckHistory.correct',{accuracy:pct(accuracy)});
// Add up {known,missed,total} entries: total counts verbs or cards, and studied those with a review.
function sumGroup(id,name,entries){
 const known=entries.reduce((n,e)=>n+e.known,0),missed=entries.reduce((n,e)=>n+e.missed,0),reviews=known+missed;
 return {id,name,total:entries.length,studied:entries.filter(e=>e.known+e.missed).length,reviews,accuracy:reviews?known/reviews:null};
}
function levelGroups(entries){
 return DECK_LEVELS.map(level=>sumGroup(level,level,entries.filter(e=>e.level===level))).filter(g=>g.total);
}
function verbLevelStats(stats=masteryStats()){
 return levelGroups(verbs.map(x=>({level:verbLevel(x.v),known:stats[x.v]?.known||0,missed:stats[x.v]?.missed||0})));
}
function cardEntries(id,level){
 const done=track(id).cards;
 return allSetCards(id).map(c=>({level:level(c),known:done[c.id]?.known||0,missed:done[c.id]?.missed||0}));
}
function grammarLevelStats(){return levelGroups(Object.keys(GRAMMAR_BY_ID).flatMap(id=>cardEntries(id,c=>grammarLevel(c.topicId))))}
// Each vocabulary group also lists its decks, easiest first.
function vocabularyGroupStats(by){
 const ids=vocabIds(),key=by==='theme'?vocabTheme:id=>VOCAB_BY_ID[id].level;
 return (by==='theme'?Object.keys(VOCAB_THEMES):DECK_LEVELS).map(g=>{
  const decks=ids.filter(id=>key(id)===g);
  return {...sumGroup(g,by==='theme'?tr('vocabTheme.'+g):g,decks.flatMap(id=>cardEntries(id,()=>''))),decks};
 }).filter(g=>g.decks.length);
}
function groupRow(g,unit,expandable=false){
 const n=x=>x.toLocaleString(appTag());
 return `<span class="row"><span class="history-tense-name">${H(g.name)}</span><b>${correctShare(g.accuracy)}</b>${expandable?'<span class="ref-chevron" aria-hidden="true">›</span>':''}</span><span class="row muted"><span>${trh(unit,{n:n(g.studied),total:n(g.total)})}</span><span>${trh('count.reviews',{n:n(g.reviews)})}</span></span>${studiedBar(g.studied,g.total)}`;
}
const plainGroups=(groups,unit)=>groups.map(g=>`<div class="coverage-row">${groupRow(g,unit)}</div>`).join('');
function openHistoryGroup(id,element){
 if(!element.isConnected)return;
 if(element.open){historyOpenGroup=id;document.querySelectorAll('.group-details[open]').forEach(other=>{if(other!==element)other.open=false})}
 else if(historyOpenGroup===id)historyOpenGroup='';
}
function vocabularyGroups(by){
 return vocabularyGroupStats(by).map(g=>`<details class="coverage-row group-details" ${historyOpenGroup===g.id?'open':''} ontoggle="openHistoryGroup('${g.id}',this)"><summary>${groupRow(g,'coverage.cards',true)}</summary><div class="group-decks">${g.decks.map(id=>genericBreakdownRow(genericDeckStats(id))).join('')}</div></details>`).join('');
}
function breakdownBody(stats){
 const scope=historyScope,group=historyGroups[scope];
 const hint=trh(group==='tense'?'coverage.hint':group==='level'?'breakdown.levelHint':group==='theme'?'breakdown.themeHint':'deckHistory.hint');
 const rows=group==='tense'?tenseRows(tenseStats()):
  scope==='verbs'?plainGroups(verbLevelStats(),'coverage.verbs'):
  scope==='grammar'&&group==='level'?plainGroups(grammarLevelStats(),'coverage.cards'):
  ['level','theme'].includes(group)?vocabularyGroups(group):'';
 const search=group==='deck'?`<input class="search" type="search" placeholder="${trh('deckHistory.find')}" aria-label="${trh('deckHistory.findLabel')}" value="${H(historyDeckQuery)}" oninput="filterHistoryDecks(this.value)">`:'';
 return (BREAKDOWNS[scope].length>1?groupSwitch(BREAKDOWNS[scope],group,'setHistoryGroup'):'')+`<p class="muted history-note">${hint}</p>${search}<div class="coverage-list"${rows?'':' id="historyDeckRows"'}>${rows||historyBreakdownRows(stats)}</div>`;
}
function breakdownHTML(stats){
 return `<details class="panel history-coverage" open><summary>${trh('breakdown.title')}</summary><div id="historyBreakdown">${breakdownBody(stats)}</div></details>`;
}
