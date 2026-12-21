// SPDX-License-Identifier: GPL-3.0-only
// Grammar/custom practice, validation, deck management and adaptive scheduling.
const GRAMMAR_BY_ID=Object.fromEntries(GRAMMAR_GROUPS.map(g=>['grammar:'+g.id,g]));
function stableCardId(s){let h=2166136261;for(const ch of s){h=Math.imul(h^ch.codePointAt(0),16777619)}return (h>>>0).toString(36)}
function grammarCards(group){
 return group.sections.flatMap(section=>refById[section][3].flatMap((t,topic)=>{
  const topicId=section+':'+stableCardId(t[0]);
  const examples=t[2].map(ex=>ex.join(' — ')).join('\n');
  if(['connectors','patterns','affixes'].includes(section))return t[2].map(ex=>({
   id:topicId+':'+stableCardId(ex[0]+'\n'+ex[1]),topicId,topic:t[0],section,topicIndex:topic,
   front:ex[1],back:ex[0],hint:section==='connectors'?'Recall a Spanish equivalent · '+t[0]:t[0],note:t[1]+(t[3]?'\n'+t[3]:'')
  }));
  const fill=USAGE_CLOZE[section+':'+t[0]];
  return [{id:topicId+':rule',topicId,topic:t[0],section,topicIndex:topic,front:fill?fill[0]:t[0],back:fill?fill[2]:t[1],hint:fill?fill[1]:'Recall the rule or construction',note:fill?t[1]+(t[3]?'\n'+t[3]:''):examples+(t[3]?'\n'+t[3]:'')}];
 }));
}
const BUILTIN_CARDS=Object.fromEntries(Object.entries(GRAMMAR_BY_ID).map(([id,g])=>[id,grammarCards(g)]));
const MAX_CSV_BYTES=4*1024*1024,MAX_DECKS=200,MAX_DECK_CARDS=2000,MAX_TOTAL_CARDS=5000,MAX_TEXT_CHARS=1000000;
const blankStudy=seen=>({primary:'verbs',tourSeen:!!seen,decks:[],progress:{},topics:{},directions:{}});
function getCustom(id,data=state.study){return data.decks.find(d=>d.id===id)}
function setExists(id,data=state.study,allowArchived=false){return id==='verbs'||Object.hasOwn(GRAMMAR_BY_ID,id)||!!getCustom(id,data)&& (allowArchived||!getCustom(id,data).archived)}
function setName(id){return id==='verbs'?'Verb conjugation':GRAMMAR_BY_ID[id]?.name||getCustom(id)?.name||'My Decks'}
function allSetCards(id,data=state.study){return BUILTIN_CARDS[id]||getCustom(id,data)?.cards||[]}
function setCards(id){let cards=allSetCards(id);return Object.hasOwn(GRAMMAR_BY_ID,id)&&Array.isArray(state.study.topics[id])?cards.filter(c=>state.study.topics[id].includes(c.topicId)):cards}
function textField(x,max,required=false){if(typeof x!=='string'||x.length>max||required&&!x.trim())throw Error('Invalid card text or deck name.');return x}
function validateStudy(input,seen=true){
 if(input===undefined||input===null)return blankStudy(seen);
 if(typeof input!=='object'||!Array.isArray(input.decks)||input.decks.length>MAX_DECKS)throw Error('Invalid flashcard backup.');
 let result=blankStudy(input.tourSeen!==false),ids=new Set(),total=0,chars=0;
 for(const d of input.decks){
  if(!d||typeof d.id!=='string'||!/^custom:d-[a-z0-9-]{1,60}$/.test(d.id)||ids.has(d.id)||!Array.isArray(d.cards)||d.cards.length<1||d.cards.length>MAX_DECK_CARDS)throw Error('Invalid deck in backup.');
  ids.add(d.id);let cardIds=new Set(),name=textField(d.name,100,true);
  let cards=d.cards.map(c=>{
   if(!c||typeof c.id!=='string'||!/^c-[0-9]{1,6}$/.test(c.id)||cardIds.has(c.id))throw Error('Invalid or duplicate card ID.');
   cardIds.add(c.id);let front=textField(c.front,500,true),back=textField(c.back,500,true),hint=textField(c.hint??'',500),note=textField(c.note??'',500);chars+=front.length+back.length+hint.length+note.length;total++;return {id:c.id,front,back,hint,note};
  });
  result.decks.push({id:d.id,name,archived:!!d.archived,cards,created:Number.isFinite(d.created)&&d.created>=0?d.created:0});
 }
 if(total>MAX_TOTAL_CARDS||chars>MAX_TEXT_CHARS)throw Error('Custom decks exceed local storage limits.');
 for(const id of Object.keys(GRAMMAR_BY_ID)){
  let a=input.topics?.[id];if(Array.isArray(a)){const valid=new Set(allSetCards(id,result).map(c=>c.topicId));result.topics[id]=[...new Set(a.filter(t=>valid.has(t)))]}
 }
 for(const id of [...Object.keys(GRAMMAR_BY_ID),...ids]){
  let x=input.progress?.[id];if(!x||typeof x!=='object')continue;
  const valid=new Set(allSetCards(id,result).map(c=>c.id)),cards={},days={};
  for(const key of valid){
   let h=x.cards?.[key];if(!h||!validCount(h.known)||!validCount(h.missed)||!Number.isFinite(h.priority)||h.priority<.15||h.priority>12)continue;
   cards[key]=normalizeReview({known:h.known,missed:h.missed,priority:h.priority,last:Number.isFinite(h.last)&&h.last>=0?h.last:0,streak:h.streak,dueAt:h.dueAt,intervalDays:h.intervalDays});
  }
  for(const [date,p] of Object.entries(x.days||{}))if(validDay(date)&&date>=dayOffset(-29)&&date<=localDay()&&Array.isArray(p)&&p.length===2&&p.every(validCount))days[date]=[...p];
  result.progress[id]={cards,days,last:Number.isFinite(x.last)&&x.last>=0?x.last:0};
 }
 for(const id of [...Object.keys(GRAMMAR_BY_ID).filter(id=>GRAMMAR_BY_ID[id].sections.every(x=>['connectors','patterns','affixes'].includes(x))),...ids]){
  if(input.directions?.[id]===true)result.directions[id]=true;
 }
 result.primary=setExists(input.primary,result)?input.primary:'verbs';
 return result;
}
// Old installs have no study property. Preserve their verb data and do not force a tour.
try{state.study=validateStudy(state.study,hadSavedState)}catch(e){state.study=blankStudy(true);storageOK=false}
save();
let activeSet=state.study.primary,studyView='card',genericCard=null,genericRevealed=false,genericRecent=[],genericSet=null,historyScope='verbs',historyDeck='';
let historyDeckQuery='',historyIncludeArchived=false,historyCardQuery='',historyCardSort='weak',historyCardVisible=50,customQuery='',customSort='recent',showArchived=false,customVisible=30,importDraft=null,importError='',importOptions=defaultCsvOptions(),grammarConfig='grammar:connectors';
function track(id,create=false){return state.study.progress[id]||(create?(state.study.progress[id]={cards:{},days:{},last:0}):{cards:{},days:{},last:0})}
function genericWeight(c,id=activeSet){let h=track(id).cards[c.id]||{priority:1};let strength=state.settings.strength;return Math.pow(h.priority,strength/3)*(strength&&Number.isFinite(h.dueAt)?h.dueAt<=Date.now()?1+strength*.22:Math.pow(.25,strength/3):1)}
function nextGeneric(){
 if(genericSet!==activeSet){genericRecent=[];genericSet=activeSet}
 let all=setCards(activeSet),pool=all.filter(c=>!genericRecent.includes(c.id));
 if(!pool.length)pool=all.filter(c=>c.id!==genericCard?.id);if(!pool.length)pool=all;
 if(!pool.length){genericCard=null;genericRevealed=false;return}
 let weights=pool.map(c=>genericWeight(c)),r=Math.random()*weights.reduce((a,b)=>a+b,0),i=0;
 while(i<pool.length-1&&(r-=weights[i])>0)i++;
 genericCard=pool[i];genericRevealed=false;genericRecent.push(genericCard.id);if(genericRecent.length>3)genericRecent.shift();
}
function chooseStudySet(id){
 if(!setExists(id))return;clearUndo();stopPronunciation();
 if(activeSet!==id){genericCard=null;genericRecent=[];genericRevealed=false}
 activeSet=id;studyView='card';
 if(id!=='verbs'&&(!genericCard||genericSet!==id||!setCards(id).some(c=>c.id===genericCard.id)))nextGeneric();
 if(page==='study'&&routeDepth===0)renderStudy();else goPractice();
}
function primaryOption(id){return '<option value="'+H(id)+'" '+(state.study.primary===id?'selected':'')+'>'+H(setName(id))+'</option>'}
function launchSelect(){return '<label class="launch-choice"><span>Open on launch</span><select aria-label="Primary study set" onchange="setPrimary(this.value)">'+['verbs',...Object.keys(GRAMMAR_BY_ID),...(getCustom(state.study.primary)&&!getCustom(state.study.primary).archived?[state.study.primary]:[])].map(primaryOption).join('')+'</select></label><p class="muted">Set a custom deck as the startup set from its Manage deck menu.</p>'}
function setPrimary(id){if(!setExists(id))return;let old=state.study.primary;state.study.primary=id;if(!save()){state.study.primary=old;alert('Could not save your preference. Local storage is full or unavailable.')}if(page==='settings')renderSettings();else renderStudy()}
function studySetLabel(id=activeSet){
 if(id==='verbs'){
  const mode=state.settings.deckMode;
  return 'Verb conjugation'+(mode==='normal'?'':': '+(mode==='tenses'?'weakest':mode==='weak'?'weak pairs':mode==='saved'?'saved':activeDeckName()));
 }
 return (Object.hasOwn(GRAMMAR_BY_ID,id)?'Grammar: ':'My Decks: ')+setName(id);
}
function studySelectorHTML(){
 const label=studySetLabel();
 return `<button class="study-selector" onclick="openStudyView('hub')" aria-label="Choose study set; current: ${H(label)}" title="${H(label)}"><span class="study-set-label">${H(label)}</span><span class="study-set-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/></svg></span></button>`;
}
function openStudyView(view){
 clearUndo();stopPronunciation();
 if(view==='import'){importDraft=null;importError='';importOptions=defaultCsvOptions()}
 navigateTo({page:'study',verb:null,studyView:view,grammarConfig:view==='topics'?grammarConfig:null,scroll:0});
}
function studyBack(label='Practice sets'){return '<button class="back" onclick="if(!goBack())chooseStudySet(activeSet)">‹ '+H(label)+'</button>'}
function studyRow(name,sub,action){return '<button class="ref-row study-directory-row" onclick="'+action+'"><span class="ref-row-label"><strong>'+H(name)+'</strong><small>'+H(sub)+'</small></span><span class="ref-chevron" aria-hidden="true">›</span></button>'}
function openPracticeSettings(){
 nav('settings');
 document.getElementById('practiceSettings')?.scrollIntoView?.({block:'start'});
}
function verbQuickOptions(){
 const stats=tenseStats(),weakest=weakestTenses(stats).length>0,weak=Object.keys(state.history).some(weakPair);
 const enough=stats.some(t=>t.recent>=10);
 return `<div class="practice-shortcuts">
  <button class="study-quick small" onclick="practiceWeakTenses()" ${weakest?'':'disabled'}>Weakest tenses${weakest?'':`<small>${enough?'No weak tenses yet':'More reviews needed'}</small>`}</button>
  <button class="study-quick small" onclick="setDeckMode('weak',null,true)" ${weak?'':'disabled'}>Weak pairs${weak?'':'<small>No weak pairs yet</small>'}</button>
  <button class="linkbutton practice-settings-link" onclick="openPracticeSettings()">Practice settings</button>
 </div>`;
}
function weakestGrammarSet(){
 return weakestGenericSets(Object.keys(GRAMMAR_BY_ID).filter(id=>setCards(id).length>0).map(genericDeckStats))[0]?.id||'';
}
function practiceWeakestGrammar(){
 const id=weakestGrammarSet();if(id)chooseStudySet(id);
}
function lastStudiedDeck(){
 return state.study.decks.filter(d=>!d.archived&&track(d.id).last>0).sort((a,b)=>track(b.id).last-track(a.id).last)[0]?.id||'';
}
function practiceLastStudiedDeck(){
 const id=lastStudiedDeck();if(id)chooseStudySet(id);
}
function grammarQuickOptions(){
 const id=weakestGrammarSet();
 const enough=Object.keys(GRAMMAR_BY_ID).some(id=>setCards(id).length&&genericDeckStats(id).recent>=10);
 return `<div class="practice-shortcuts single-shortcut"><button class="study-quick small" onclick="practiceWeakestGrammar()" ${id?'':'disabled'}>Weakest set<small>${id?H(setName(id)):enough?'No weak sets to review':'More reviews needed'}</small></button></div>`;
}
function customQuickOptions(){
 if(!state.study.decks.some(d=>!d.archived))return '';
 const id=lastStudiedDeck();
 return `<div class="practice-shortcuts single-shortcut"><button class="study-quick small" onclick="practiceLastStudiedDeck()" ${id?'':'disabled'}>Last studied deck<small>${id?H(setName(id)):'No decks studied yet'}</small></button></div>`;
}
function renderStudyDirectory(){
 main.dataset.hasCard='false';
 if(studyView==='hub'){
  const activeDecks=state.study.decks.filter(d=>!d.archived).length;
  main.innerHTML=studyBack('Flashcards')+'<h1>Practice sets</h1><div class="list ref-list">'+
   studyRow('Verb conjugation',state.settings.deckMode==='normal'?'2,000 base verbs · 11 tenses':'Return to regular practice',state.settings.deckMode==='normal'?"chooseStudySet('verbs')":"resumeNormal()")+
   (['saved','family'].includes(state.settings.deckMode)?studyRow(studySetLabel('verbs'),'Continue current practice',"chooseStudySet('verbs')"):'')+
   verbQuickOptions()+
   studyRow('Grammar','Connectors, word formation and usage',"openStudyView('grammar')")+
   grammarQuickOptions()+
   studyRow('My Decks',activeDecks?activeDecks+(activeDecks===1?' deck':' decks'):state.study.decks.length?'No active decks':'Create your first deck',"openStudyView('custom')")+
   customQuickOptions()+'</div><section class="panel">'+launchSelect()+'</section>';
 }else if(studyView==='grammar'){
  main.innerHTML=studyBack()+'<h1>Grammar practice</h1><div class="list ref-list">'+GRAMMAR_GROUPS.map(g=>{
   let id='grammar:'+g.id,cards=setCards(id);
   return '<div class="grammar-set-row">'+studyRow(g.name,cards.length+' selected cards',"chooseStudySet('"+id+"')")+'<button class="small grammar-config" aria-label="Choose topics for '+H(g.name)+'" onclick="openGrammarConfig(\''+id+'\')">Topics</button></div>';
  }).join('')+'</div>';
 }else if(studyView==='topics')renderGrammarTopics();
 else if(studyView==='custom')renderCustomDirectory();
 else if(studyView==='import')renderCsvImport();
}
function openGrammarConfig(id){if(!Object.hasOwn(GRAMMAR_BY_ID,id))return;grammarConfig=id;openStudyView('topics')}
function grammarTopics(id){let seen=new Set();return allSetCards(id).filter(c=>!seen.has(c.topicId)&&seen.add(c.topicId))}
function renderGrammarTopics(){
 let id=grammarConfig,selectedIds=new Set(setCards(id).map(c=>c.topicId));
 main.innerHTML=studyBack('Grammar')+'<h1>'+H(setName(id))+'</h1><p class="muted">Choose topics to include in this practice set.</p><div class="row"><button class="linkbutton" onclick="setAllTopics(true)">All</button><button class="linkbutton" onclick="setAllTopics(false)">None</button></div>'+
 GRAMMAR_BY_ID[id].sections.map(section=>'<details class="panel" open><summary>'+H(refById[section][1])+'</summary>'+grammarTopics(id).filter(c=>c.section===section).map(c=>'<label class="checkrow"><input type="checkbox" '+(selectedIds.has(c.topicId)?'checked':'')+' onchange="toggleGrammarTopic(\''+c.topicId+'\',this.checked)"><span>'+H(c.topic)+'</span></label>').join('')+'</details>').join('')+'<button class="primary" onclick="chooseStudySet(\''+id+'\')">Start practice</button>';
}
function setAllTopics(on){state.study.topics[grammarConfig]=on?grammarTopics(grammarConfig).map(c=>c.topicId):[];save();genericCard=null;renderGrammarTopics()}
function toggleGrammarTopic(topic,on){let id=grammarConfig,ids=new Set(setCards(id).map(c=>c.topicId));if(on)ids.add(topic);else ids.delete(topic);state.study.topics[id]=[...ids];genericCard=null;save()}
function genericGoalHTML(){
 let today=track(activeSet).days[localDay()]||[0,0],n=today[0]+today[1],goal=state.settings.goal,done=n>=goal;
 return '<section class="goalpanel '+(done?'complete':'')+'" aria-label="Daily review goal">'+goalBarHTML(n,goal,'Cards reviewed in this set today')+'<div class="row"><b>Daily goal · this set</b><span class="goalcount">'+n+' <span>/ '+goal+'</span></span></div>'+studySelectorHTML()+'</section>';
}
function reversibleSet(id){return !!getCustom(id)||!!GRAMMAR_BY_ID[id]&&GRAMMAR_BY_ID[id].sections.every(x=>['connectors','patterns','affixes'].includes(x))}
function reversedSet(id){return reversibleSet(id)&&state.study.directions[id]===true}
function genericSides(c,id=activeSet){
 if(!reversedSet(id))return {front:c.front,back:c.back,hint:c.hint,note:c.note};
 return {front:c.back,back:c.front,hint:c.section==='connectors'?'Recall an English equivalent · '+c.topic:c.section?c.hint:'',note:c.note};
}
function switchDirection(){
 if(!reversibleSet(activeSet)||page!=='study'||studyView!=='card')return;
 const reverse=!reversedSet(activeSet);
 if(updateCustom(data=>{if(reverse)data.directions[activeSet]=true;else delete data.directions[activeSet]})){
  clearUndo();genericRevealed=false;renderGenericStudy();
 }
}
function directionHTML(){
 if(!reversibleSet(activeSet))return '';
 const rev=reversedSet(activeSet),builtIn=!!GRAMMAR_BY_ID[activeSet],label=builtIn?(rev?'ES → EN':'EN → ES'):(rev?'Back → Front':'Front → Back');
 return '<button class="focus-direction" onclick="switchDirection()" aria-label="Switch study direction; current order '+H(label)+'" title="Switch study direction"><span aria-hidden="true">⇄</span> '+H(label)+'</button>';
}
function renderGenericStudy(){
 if(genericSet!==activeSet||!genericCard||!setCards(activeSet).some(c=>c.id===genericCard.id))nextGeneric();
 main.dataset.hasCard=String(!!genericCard);let c=genericCard;
 if(!c){main.innerHTML=genericGoalHTML()+'<section class="panel"><h2>No cards selected</h2><p class="muted">Choose topics or a different practice set.</p><button class="small" onclick="openStudyView(\'hub\')">Choose study set</button></section>';return}
 const sides=genericSides(c);let ref=c.section?'<button class="focus-reference" aria-label="Open grammar reference" title="Open grammar reference" onclick="openReference(\''+c.section+'\','+c.topicIndex+')"> <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6C9 4 5 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-2-1-6-1-9 1zm0 0v14"/></svg></button>':'';
 main.innerHTML=genericGoalHTML()+'<div class="focus-shell"><button class="focus-card generic-card'+(reversibleSet(activeSet)?' reversible-card':'')+'" id="flashcard" aria-expanded="'+genericRevealed+'" onclick="flipGeneric()"><div class="focus-prompt"><div class="generic-front">'+H(sides.front)+'</div>'+(sides.hint?'<div class="generic-hint">'+H(sides.hint)+'</div>':'')+'</div><div class="focus-answer"><div class="generic-answer">'+(genericRevealed?'<span class="solution-word">'+H(sides.back)+'</span>':'<span class="focus-blank" aria-hidden="true"></span><span class="focus-hint">Tap to show answer</span>')+(genericRevealed&&c.note?'<span class="generic-note">'+H(c.note)+'</span>':'')+'</div></div></button>'+directionHTML()+ref+'</div><div class="focus-controls">'+(genericRevealed?'<div class="focus-ratings"><button class="rate miss" onclick="rateGeneric(false)">✕ Didn’t know</button><button class="rate know" onclick="rateGeneric(true)">✓ Knew it</button></div>':'')+'</div>'+(storageOK?'':'<p class="muted" role="status">Local storage unavailable; progress may not persist.</p>')+undoHTML();
}
function flipGeneric(){if(!genericCard)return;genericRevealed=!genericRevealed;renderGenericStudy();document.getElementById('flashcard')?.focus({preventScroll:true})}
function rateGeneric(ok){
 if(!genericCard||!genericRevealed||page!=='study'||studyView!=='card'||activeSet==='verbs')return;
 clearUndo();haptic(ok);let data=track(activeSet,true),c=genericCard,now=Date.now(),date=localDay(),before=data.cards[c.id];
 pendingUndo={kind:'generic',set:activeSet,card:c,before:before?{...before}:null,date,previousDay:data.days[date]?[...data.days[date]]:null,previousLast:data.last,recent:[...genericRecent],expires:now+6500};
 const h=before||{priority:1,known:0,missed:0},streak=ok?Math.min(8,(h.streak||0)+1):0,intervalDays=ok?REVIEW_INTERVALS[streak-1]:0;
 data.cards[c.id]={known:h.known+(ok?1:0),missed:h.missed+(ok?0:1),priority:Math.max(.15,Math.min(12,h.priority*(ok?.64:1.9))),last:now,streak,intervalDays,dueAt:now+86400000*intervalDays};
 let d=data.days[date]||(data.days[date]=[0,0]);d[ok?0:1]++;data.last=now;
 for(let day of Object.keys(data.days))if(day<dayOffset(-29))delete data.days[day];
 save();nextGeneric();renderGenericStudy();animateNewCard();if(typeof setTimeout==='function')undoTimer=setTimeout(clearUndo,6500)
}
function undoGeneric(u){
 if(!u||Date.now()>=u.expires||page!=='study'||studyView!=='card'||activeSet!==u.set){clearUndo();return}
 clearUndo();let data=track(u.set,true);if(u.before)data.cards[u.card.id]=u.before;else delete data.cards[u.card.id];
 if(u.previousDay)data.days[u.date]=u.previousDay;else delete data.days[u.date];data.last=u.previousLast;
 genericCard=u.card;genericRecent=u.recent;genericRevealed=true;save();renderGenericStudy()
}
function renderCustomDirectory(){
 main.innerHTML=studyBack()+'<div class="row"><h1>My Decks</h1><button class="small primary" onclick="openStudyView(\'import\')">+ Import CSV</button></div><input class="search" type="search" placeholder="Search decks…" aria-label="Search decks" value="'+H(customQuery)+'" oninput="customQuery=this.value;customVisible=30;customRows()"><div class="row"><label><input type="checkbox" '+(showArchived?'checked':'')+' onchange="showArchived=this.checked;customVisible=30;customRows()"> Archived decks</label><select aria-label="Sort decks" onchange="customSort=this.value;customRows()"><option value="recent" '+(customSort==='recent'?'selected':'')+'>Recently studied</option><option value="alpha" '+(customSort==='alpha'?'selected':'')+'>A–Z</option></select></div><div id="customRows"></div>';
 customRows();
}
function customRows(){
 let decks=state.study.decks.filter(d=>showArchived?d.archived:!d.archived).filter(d=>searchNorm(d.name).includes(searchNorm(customQuery)));
 decks.sort((a,b)=>customSort==='alpha'?a.name.localeCompare(b.name):track(b.id).last-track(a.id).last||b.created-a.created);
 document.getElementById('customRows').innerHTML=decks.slice(0,customVisible).map(d=>{
  let studied=Object.values(track(d.id).cards).filter(h=>h.known+h.missed>0).length;
  return '<section class="panel custom-deck"><div class="row"><div><h2>'+H(d.name)+'</h2><span class="muted">'+d.cards.length+' cards · '+studied+' studied</span></div>'+(d.archived?'':'<button class="small primary" onclick="chooseStudySet(\''+d.id+'\')">Study</button>')+'</div><details><summary>Manage deck</summary><div class="deck-actions">'+(d.archived?'<button class="small" onclick="archiveDeck(\''+d.id+'\',false)">Restore</button>':'<button class="small" onclick="setPrimary(\''+d.id+'\')">'+(state.study.primary===d.id?'Default set':'Open on launch')+'</button><button class="small" onclick="archiveDeck(\''+d.id+'\',true)">Archive</button>')+'<button class="small" onclick="renameDeck(\''+d.id+'\')">Rename</button><button class="small" onclick="openDeckExport(\''+d.id+'\')">Export CSV</button><button class="small danger" onclick="deleteDeck(\''+d.id+'\')">Delete</button></div><div class="deck-export" id="export-'+d.id+'" hidden></div></details></section>';
 }).join('')+(decks.length>customVisible?'<button class="small" onclick="customVisible+=30;customRows()">Show more decks</button>':'')+(!decks.length?'<p class="muted">'+(showArchived?'No archived decks match your search.':'No decks match your search. Import a CSV to get started.')+'</p>':'');
}
function updateCustom(mutator){
 let before=state.study;state.study=JSON.parse(JSON.stringify(before));mutator(state.study);
 if(!setExists(state.study.primary))state.study.primary='verbs';
 if(!save()){state.study=before;alert('Could not save. Storage is full or unavailable; your previous decks were kept.');return false}
 if(!setExists(activeSet)){activeSet='verbs';genericCard=null;genericSet=null}
 return true;
}
function archiveDeck(id,on){if(!getCustom(id))return;if(updateCustom(data=>{getCustom(id,data).archived=on}))renderCustomDirectory()}
function renameDeck(id){let d=getCustom(id);if(!d)return;let name=prompt('Deck name',d.name);if(name===null)return;name=name.trim();if(!name||name.length>100){alert('Enter a deck name of 1–100 characters.');return}if(updateCustom(data=>{getCustom(id,data).name=name}))renderCustomDirectory()}
function deleteDeck(id){let d=getCustom(id);if(!d||!confirm('Delete "'+d.name+'" and its review history? This cannot be undone without a backup.'))return;if(updateCustom(data=>{data.decks=data.decks.filter(d=>d.id!==id);delete data.progress[id];delete data.directions[id]}))renderCustomDirectory()}
