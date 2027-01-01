// SPDX-License-Identifier: GPL-3.0-only
// Grammar and custom-deck history.
function historySelector(){
 const tabs=[['verbs',tr('nav.verbs')],['grammar',tr('set.grammar')],['vocabulary',tr('set.vocabulary')],['custom',tr('set.custom')]].filter(([id])=>id==='grammar'?GRAMMAR_GROUPS.length:id!=='vocabulary'||VOCABULARY.length);
 return '<div class="optgrid study-history-tabs'+(tabs.length>3?' four':'')+'">'+tabs.map(([id,label])=>'<button class="opt" aria-pressed="'+(historyScope===id)+'" onclick="setHistoryScope(\''+id+'\')">'+label+'</button>').join('')+'</div>';
}
function setHistoryScope(scope){
 if(!['verbs','grammar','vocabulary','custom'].includes(scope))return;
 historyScope=scope;historyDeck='';historyDeckQuery='';historyCardQuery='';historyCardVisible=50;renderHistory();
}
function historyDeckChoices(){
 if(historyScope==='vocabulary')return vocabIds().sort((a,b)=>track(b).last-track(a).last);
 return historyScope==='grammar'?Object.keys(GRAMMAR_BY_ID):state.study.decks.filter(d=>historyIncludeArchived||!d.archived).slice().sort((a,b)=>a.name.localeCompare(b.name)).map(d=>d.id);
}
function setHistoryArchived(on){historyIncludeArchived=!!on;historyDeck='';renderHistory()}
function selectHistoryDeck(id){
 if(!historyDeckChoices().includes(id))return;
 navigateTo({page:'history',verb:null,historyScope,historyDeck:id,historyDeckQuery,historyIncludeArchived,scroll:0});
}
function backToDeckOverview(){
 const previous=routeTrail[routeDepth-1];
 if(previous?.page==='history'&&previous.historyScope===historyScope&&!previous.historyDeck&&goBack())return;
 navigateTo({page:'history',verb:null,historyScope,historyDeck:'',historyDeckQuery,historyIncludeArchived,scroll:0});
}
function genericDeckStats(id){
 const data=track(id),cards=allSetCards(id).map(c=>({...c,h:data.cards[c.id]})),reviewed=cards.filter(c=>c.h&&c.h.known+c.h.missed>0);
 const known=reviewed.reduce((n,c)=>n+c.h.known,0),missed=reviewed.reduce((n,c)=>n+c.h.missed,0),reviews=known+missed;
 const dates=Object.entries(data.days).filter(([date])=>date>=dayOffset(-29)&&date<=localDay()),recentKnown=dates.reduce((n,[,v])=>n+v[0],0),recentMissed=dates.reduce((n,[,v])=>n+v[1],0),recent=recentKnown+recentMissed;
 return {id,name:setName(id),archived:!!getCustom(id)?.archived,cards,reviewed,known,missed,reviews,accuracy:reviews?known/reviews:null,recent,recentMissed,recentAccuracy:recent?recentKnown/recent:null,days:data.days};
}
function genericActivityHTML(stats){
 const count=stats.reduce((n,d)=>n+d.cards.length,0),studied=stats.reduce((n,d)=>n+d.reviewed.length,0),total=stats.reduce((n,d)=>n+d.reviews,0),known=stats.reduce((n,d)=>n+d.known,0);
 const week=Array.from({length:7},(_,i)=>{const date=dayOffset(i-6);return {date,count:stats.reduce((n,d)=>{const a=d.days[date]||[0,0];return n+a[0]+a[1]},0)}}),max=Math.max(1,...week.map(d=>d.count));
 return '<section class="panel activity-panel"><h2>'+trh('activity.title')+'</h2><div class="activity-total"><b>'+week.reduce((n,d)=>n+d.count,0).toLocaleString(appTag())+'</b><span>'+trh('activity.reviewed')+'</span></div><div class="week-chart" role="group" aria-label="'+trh('activity.chart')+'">'+week.map((d,i)=>'<div class="week-day '+(i===6?'is-today':'')+'"><span class="week-value">'+d.count+'</span><div class="week-column"><div class="week-bar '+(!d.count?'empty-day':'')+'" style="height:'+Math.max(2,d.count/max*100)+'%"></div></div><span class="week-label">'+(i===6?tr('activity.today'):H(new Date(d.date+'T12:00:00').toLocaleDateString(appTag(),{weekday:'short'})))+'</span></div>').join('')+'</div><div class="activity-summary"><div><span>'+trh('history.lifetimeReviews')+'</span><b>'+total.toLocaleString(appTag())+'</b></div><div><span>'+trh('history.lifetimeAccuracy')+'</span><b>'+pct(total?known/total:null)+'</b></div></div>'+historyBar(count?studied/count*100:0,'var(--ui)')+'<p class="muted history-note">'+trh('deckHistory.studied',{n:studied.toLocaleString(appTag()),total:count.toLocaleString(appTag())})+'</p></section>';
}
function genericBreakdownRow(d,recent=false){
 const name=H(d.name)+(d.archived?' <span class="muted">'+trh('deck.archivedTag')+'</span>':'');
 const ratio=recent?d.recentAccuracy:d.accuracy;
 return '<button type="button" class="'+(recent?'weak-tense-row':'coverage-row')+' history-tense-link" onclick="selectHistoryDeck(\''+d.id+'\')"><span class="row"><span class="history-tense-name">'+name+'</span><b>'+pct(ratio)+'</b><span class="ref-chevron" aria-hidden="true">›</span></span>'+(recent?historyBar(ratio*100,'var(--ui)')+'<span class="muted">'+trh('count.reviews',{n:d.recent.toLocaleString(appTag())})+'</span>':'<span class="row muted"><span>'+trh('coverage.cards',{n:d.reviewed.length.toLocaleString(appTag()),total:d.cards.length.toLocaleString(appTag())})+'</span><span>'+trh('count.reviews',{n:d.reviews.toLocaleString(appTag())})+'</span></span>'+historyBar(d.cards.length?d.reviewed.length/d.cards.length*100:0,'var(--ui)'))+'</button>';
}
function historyBreakdownRows(stats=historyDeckChoices().map(genericDeckStats)){
 const query=searchNorm(historyDeckQuery);
 return stats.filter(d=>searchNorm(d.name).includes(query)).map(d=>genericBreakdownRow(d)).join('')||'<p class="muted history-note">'+trh(historyScope==='grammar'?'deckHistory.noSets':'deckHistory.noDecks')+'</p>';
}
function filterHistoryDecks(q){historyDeckQuery=q;const el=document.getElementById('historyDeckRows');if(el)el.innerHTML=historyBreakdownRows()}
function renderGenericOverview(choices){
 const grammar=historyScope==='grammar',stats=choices.map(genericDeckStats),weak=weakestGenericSets(stats);
 main.innerHTML='<h1>'+trh('nav.history')+'</h1>'+historySelector()+
 (historyScope!=='custom'?'':`<button type="button" class="history-archive history-archive-toggle" role="switch" aria-checked="${historyIncludeArchived}" onclick="setHistoryArchived(!historyIncludeArchived)"><span>${trh('deckHistory.archived')}</span><span class="archive-switch-track" aria-hidden="true"></span></button>`)+
 genericActivityHTML(stats)+'<section class="panel"><h2>'+trh(grammar?'deckHistory.weakestSets':'deckHistory.weakestDecks')+'</h2><p class="muted history-subtitle">'+trh('weak.periodSet')+'</p>'+(weak.length?'<div class="weak-tense-list">'+weak.map(d=>genericBreakdownRow(d,true)).join('')+'</div>':'<p class="muted history-note">'+(stats.some(d=>d.recent>=10)?tr('weak.noneSet'):tr('weak.needSet'))+'</p>')+'</section>'+
 '<details class="panel history-coverage" open><summary>'+(grammar?tr('deckHistory.grammar'):tr('deckHistory.decks'))+'</summary><p class="muted history-note">'+trh('deckHistory.hint')+'</p>'+
 (grammar?'':'<input class="search" type="search" placeholder="'+trh('deckHistory.find')+'" aria-label="'+trh('deckHistory.findLabel')+'" value="'+H(historyDeckQuery)+'" oninput="filterHistoryDecks(this.value)">')+
 '<div class="coverage-list" id="historyDeckRows">'+historyBreakdownRows(stats)+'</div></details>';
}
function weakestGenericSets(stats){
 return stats.filter(d=>d.recent>=10&&d.recentMissed>0).sort((a,b)=>a.recentAccuracy-b.recentAccuracy||b.recent-a.recent).slice(0,5);
}
function historyCardRows(){
 const id=historyDeck,grammar=historyScope==='grammar',stats=genericDeckStats(id),q=searchNorm(historyCardQuery);
 let rows=stats.cards.filter(c=>searchNorm([c.front,c.back,c.topic||''].join(' ')).includes(q));
 const total=c=>c.h?c.h.known+c.h.missed:0,accuracy=c=>total(c)?c.h.known/total(c):-1;
 rows.sort((a,b)=>historyCardSort==='alpha'?a.front.localeCompare(b.front):historyCardSort==='recent'?(b.h?.last||0)-(a.h?.last||0)||a.front.localeCompare(b.front):historyCardSort==='reviewed'?total(b)-total(a)||a.front.localeCompare(b.front):(total(a)===0)-(total(b)===0)||accuracy(a)-accuracy(b)||total(b)-total(a)||a.front.localeCompare(b.front));
 const list=document.getElementById('historyCardRows');
 if(list)list.innerHTML=rows.slice(0,historyCardVisible).map(c=>'<div class="deck-ranking-row"><span><strong>'+H(c.front)+'</strong>'+(grammar&&c.topic?'<small>'+H(c.topic)+'</small>':'')+'<small>'+H(c.back)+'</small></span><span class="historymetrics"><b>'+(total(c)?tr('deckHistory.correct',{accuracy:pct(accuracy(c))}):tr('stars.0'))+'</b><br>'+trh('count.reviews',{n:total(c)})+'</span></div>').join('')||'<p class="muted history-note">'+trh('deckHistory.noCards')+'</p>';
 const count=document.getElementById('historyCardCount');if(count)count.textContent=tr('count.cards',{n:rows.length});
 const more=document.getElementById('historyCardMore');if(more)more.hidden=rows.length<=historyCardVisible;
}
function filterHistoryCards(q){historyCardQuery=q;historyCardVisible=50;historyCardRows()}
function sortHistoryCards(value){if(['weak','alpha','recent','reviewed'].includes(value)){historyCardSort=value;historyCardVisible=50;historyCardRows()}}
function showMoreHistoryCards(){historyCardVisible+=50;historyCardRows()}
function genericHistory(){
 const choices=historyDeckChoices();
 if(!choices.includes(historyDeck))historyDeck='';
 if(!historyDeck)return renderGenericOverview(choices);
 const id=historyDeck,stats=genericDeckStats(id),grammar=historyScope==='grammar';
 let weak=stats.reviewed.filter(c=>c.h.missed&&c.h.priority>1);
 if(grammar){
  let topics=new Map();for(const c of stats.reviewed){let t=topics.get(c.topicId)||{...c,front:c.topic,h:{known:0,missed:0,priority:0}};t.h.known+=c.h.known;t.h.missed+=c.h.missed;t.h.priority=Math.max(t.h.priority,c.h.priority);topics.set(c.topicId,t)}
  weak=[...topics.values()].filter(c=>c.h.missed&&c.h.priority>1);
 }
 weak.sort((a,b)=>b.h.priority-a.h.priority||b.h.missed-a.h.missed);weak=weak.slice(0,5);
 main.innerHTML='<h1>'+trh('nav.history')+'</h1>'+historySelector()+'<button class="linkbutton deck-history-back" onclick="backToDeckOverview()">‹ '+(grammar?tr('deckHistory.allSets'):tr('deckHistory.allDecks'))+'</button><h2 class="history-ranking-title">'+H(stats.name)+(stats.archived?' <span class="muted">'+trh('deck.archivedTag')+'</span>':'')+'</h2>'+genericActivityHTML([stats])+
 '<section class="panel"><h2>'+(grammar?tr('deckHistory.weakTopics'):tr('deckHistory.weakCards'))+'</h2>'+(weak.length?weak.map(c=>'<div class="csv-preview-row">'+(c.section?'<button class="linkbutton" onclick="openReference(\''+c.section+'\','+c.topicIndex+')">'+H(c.front)+' ›</button>':'<strong>'+H(c.front)+'</strong>')+'<span class="muted">'+trh('deckHistory.missed',{n:c.h.missed,accuracy:pct(c.h.known/(c.h.known+c.h.missed))})+'</span></div>').join(''):'<p class="muted">'+trh('deckHistory.noWeak')+'</p>')+(setExists(id)?'<button class="small primary" onclick="chooseStudySet(\''+id+'\')">'+trh('deckHistory.practice')+'</button>':'')+'</section>'+
 '<h2 class="history-ranking-title">'+trh('deckHistory.rankings')+'</h2><input class="search" type="search" aria-label="'+trh('deckHistory.searchCards')+'" placeholder="'+trh('deckHistory.findCards')+'" value="'+H(historyCardQuery)+'" oninput="filterHistoryCards(this.value)"><label class="launch-choice"><span id="historyCardCount"></span><select aria-label="'+trh('deckHistory.sortCards')+'" onchange="sortHistoryCards(this.value)">'+[['weak',tr('sort.review')],['reviewed',tr('sort.reviewed')],['recent',tr('sort.recent')],['alpha',tr('sort.alpha')]].map(([value,label])=>'<option value="'+value+'" '+(historyCardSort===value?'selected':'')+'>'+label+'</option>').join('')+'</select></label><div class="panel deck-rankings" id="historyCardRows"></div><button id="historyCardMore" class="small" onclick="showMoreHistoryCards()">'+trh('common.more')+'</button>'+
 '<details class="panel"><summary>'+trh('deckHistory.manage')+'</summary><p class="muted">'+trh('deckHistory.clearHint')+'</p><button class="small danger" onclick="resetSetProgress(\''+id+'\')">'+trh('deckHistory.clear')+'</button></details>';
 historyCardRows();
}
function resetSetProgress(id){if(id==='verbs'||!setExists(id,state.study,true)||!confirm(tr('confirm.clearSet',{name:setName(id)})))return;clearUndo();if(updateCustom(data=>delete data.progress[id]))renderHistory()}
