// SPDX-License-Identifier: GPL-3.0-only
// Grammar/custom practice, validation, deck management and adaptive scheduling.
const GRAMMAR_BY_ID=Object.fromEntries(GRAMMAR_GROUPS.map(g=>['grammar:'+g.id,g]));
// Card and topic IDs come from permanent IDs in the reference data, never from displayed text.
function grammarCards(group){
 return group.sections.flatMap(section=>refById[section][3].flatMap((t,topic)=>{
  const topicId=section+':'+t[4];
  const examples=t[2].map(ex=>ex[0]+' — '+ex[1]).join('\n');
  if(['connectors','patterns','affixes'].includes(section))return t[2].map(ex=>({
   id:topicId+':'+ex[2],topicId,topic:t[0],section,topicIndex:topic,
   front:ex[1],back:ex[0],hint:'',note:t[1]+(t[3]?'\n'+t[3]:'')
  }));
  const fill=USAGE_CLOZE[topicId];
  return [{id:topicId+':rule',topicId,topic:t[0],section,topicIndex:topic,front:fill?fill[0]:t[0],back:fill?fill[2]:t[1],hint:fill?fill[1]:tr('card.recallRule'),note:fill?t[1]+(t[3]?'\n'+t[3]:''):examples+(t[3]?'\n'+t[3]:'')}];
 }));
}
const BUILTIN_CARDS=Object.fromEntries(Object.entries(GRAMMAR_BY_ID).map(([id,g])=>[id,grammarCards(g)]));
// Included vocabulary decks. They are not stored with the learner's own decks; only their progress is.
const VOCAB_BY_ID=Object.fromEntries(VOCABULARY.map(d=>['vocab:'+d.id,d]));
// Meanings and notes follow the card language. A card that is not translated stays in English.
function vocabularyCards(deck){
 const own=LOCALES[cardLang].vocabulary,meanings=own?.meanings?.[deck.id],notes=own?.notes?.[deck.id];
 return deck.cards.map(([n,front,back,note=''])=>({id:'v-'+n,front,back:meanings?.[n]||back,hint:'',note:notes?.[n]||note,lang:meanings?.[n]?cardLang:'en'}));
}
const VOCAB_CARDS=Object.fromEntries(Object.entries(VOCAB_BY_ID).map(([id,d])=>[id,vocabularyCards(d)]));
const isVocab=id=>Object.hasOwn(VOCAB_BY_ID,id);
// Easiest level first; decks of one level keep their order.
const vocabIds=()=>Object.keys(VOCAB_BY_ID).sort((a,b)=>DECK_LEVELS.indexOf(VOCAB_BY_ID[a].level)-DECK_LEVELS.indexOf(VOCAB_BY_ID[b].level));
const MAX_CSV_BYTES=4*1024*1024,MAX_DECKS=200,MAX_DECK_CARDS=2000,MAX_TOTAL_CARDS=5000,MAX_TEXT_CHARS=1000000;
const DECK_LEVELS=['A1','A2','B1','B2','C1','C2'];
// Only a known level is stored, so decks without one stay as they were.
const levelField=x=>DECK_LEVELS.includes(x)?{level:x}:{};
const levelTag=d=>d.level?`<span class="tag">${H(d.level)}</span>`:'';
const blankStudy=seen=>({primary:'verbs',tourSeen:!!seen,decks:[],progress:{},topics:{},directions:{}});
function getCustom(id,data=state.study){return data.decks.find(d=>d.id===id)}
function setExists(id,data=state.study,allowArchived=false){return id==='verbs'||Object.hasOwn(GRAMMAR_BY_ID,id)||isVocab(id)||!!getCustom(id,data)&& (allowArchived||!getCustom(id,data).archived)}
function setName(id){return id==='verbs'?tr('set.verbs'):GRAMMAR_BY_ID[id]?.name||VOCAB_BY_ID[id]?.name||getCustom(id)?.name||tr('set.custom')}
function allSetCards(id,data=state.study){return BUILTIN_CARDS[id]||VOCAB_CARDS[id]||getCustom(id,data)?.cards||[]}
// A saved choice may predate this card language's own word patterns. Include them if patterns are in use at all.
function chosenTopics(id,cards){
 const chosen=state.study.topics[id],pattern=t=>t.startsWith('patterns:');
 const own=[...new Set(cards.map(c=>c.topicId).filter(pattern))];
 return chosen.some(pattern)&&!own.some(t=>chosen.includes(t))?[...chosen,...own]:chosen;
}
function setCards(id){
 const cards=allSetCards(id);
 if(!Object.hasOwn(GRAMMAR_BY_ID,id)||!Array.isArray(state.study.topics[id]))return cards;
 const chosen=new Set(chosenTopics(id,cards));return cards.filter(c=>chosen.has(c.topicId));
}
function textField(x,max,required=false){if(typeof x!=='string'||x.length>max||required&&!x.trim())throw Error(tr('error.cardText'));return x}
function builtInId(set,key,parts){const p=key?.split?.(':');return !!p&&p.length===parts&&GRAMMAR_BY_ID[set].sections.includes(p[0])&&p.slice(1).every(s=>/^[a-z0-9-]{1,40}$/.test(s))}
function validateStudy(input,seen=true){
 if(input===undefined||input===null)return blankStudy(seen);
 if(typeof input!=='object'||!Array.isArray(input.decks)||input.decks.length>MAX_DECKS)throw Error(tr('error.backupCards'));
 let result=blankStudy(input.tourSeen!==false),ids=new Set(),total=0,chars=0;
 for(const d of input.decks){
  if(!d||typeof d.id!=='string'||!/^custom:d-[a-z0-9-]{1,60}$/.test(d.id)||ids.has(d.id)||!Array.isArray(d.cards)||d.cards.length<1||d.cards.length>MAX_DECK_CARDS)throw Error(tr('error.backupDeck'));
  ids.add(d.id);let cardIds=new Set(),name=textField(d.name,100,true);
  let cards=d.cards.map(c=>{
   if(!c||typeof c.id!=='string'||!/^c-[0-9]{1,6}$/.test(c.id)||cardIds.has(c.id))throw Error(tr('error.cardId'));
   cardIds.add(c.id);let front=textField(c.front,500,true),back=textField(c.back,500,true),hint=textField(c.hint??'',500),note=textField(c.note??'',500);chars+=front.length+back.length+hint.length+note.length;total++;return {id:c.id,front,back,hint,note};
  });
  result.decks.push({id:d.id,name,archived:!!d.archived,cards,created:Number.isFinite(d.created)&&d.created>=0?d.created:0,...levelField(d.level)});
 }
 if(total>MAX_TOTAL_CARDS||chars>MAX_TEXT_CHARS)throw Error(tr('error.deckLimits'));
 for(const id of Object.keys(GRAMMAR_BY_ID)){
  let a=input.topics?.[id];if(Array.isArray(a)){result.topics[id]=[...new Set(a.filter(t=>builtInId(id,t,2)))].slice(0,MAX_DECK_CARDS)}
 }
 for(const id of [...Object.keys(GRAMMAR_BY_ID),...vocabIds(),...ids]){
  let x=input.progress?.[id];if(!x||typeof x!=='object')continue;
  // Word patterns differ by card language, so keep built-in IDs that are not currently displayed.
  const valid=Object.hasOwn(GRAMMAR_BY_ID,id)?Object.keys(x.cards||{}).filter(k=>builtInId(id,k,3)).slice(0,MAX_DECK_CARDS):isVocab(id)?Object.keys(x.cards||{}).filter(k=>/^v-[0-9]{1,4}$/.test(k)):allSetCards(id,result).map(c=>c.id),cards={},days={};
  for(const key of valid){
   let h=x.cards?.[key];if(!h||!validCount(h.known)||!validCount(h.missed)||!Number.isFinite(h.priority)||h.priority<.15||h.priority>12)continue;
   cards[key]=normalizeReview({known:h.known,missed:h.missed,priority:h.priority,last:Number.isFinite(h.last)&&h.last>=0?h.last:0,streak:h.streak,dueAt:h.dueAt,intervalDays:h.intervalDays});
  }
  for(const [date,p] of Object.entries(x.days||{}))if(validDay(date)&&date>=dayOffset(-29)&&date<=localDay()&&Array.isArray(p)&&p.length===2&&p.every(validCount))days[date]=[...p];
  result.progress[id]={cards,days,last:Number.isFinite(x.last)&&x.last>=0?x.last:0};
 }
 for(const id of [...Object.keys(GRAMMAR_BY_ID).filter(id=>GRAMMAR_BY_ID[id].sections.every(x=>['connectors','patterns','affixes'].includes(x))),...vocabIds(),...ids]){
  if(input.directions?.[id]===true)result.directions[id]=true;
 }
 result.primary=setExists(input.primary,result)?input.primary:'verbs';
 return result;
}
// Old installs have no study property. Preserve their verb data and do not force a tour.
try{state.study=validateStudy(state.study,hadSavedState)}catch(e){state.study=blankStudy(true);storageOK=false}
save();
let activeSet=state.study.primary,studyView='card',genericCard=null,genericRevealed=false,genericRecent=[],genericSet=null,historyScope='verbs',historyDeck='';
let historyDeckQuery='',historyIncludeArchived=false,historyCardQuery='',historyCardSort='weak',historyCardVisible=50,customQuery='',customSort='recent',showArchived=false,customVisible=30,vocabQuery='',vocabLevel='',vocabThemeId='',importDraft=null,importError='',importOptions=defaultCsvOptions(),grammarConfig='grammar:connectors';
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
function launchSelect(){return '<label class="launch-choice"><span>'+trh('set.launch')+'</span><select aria-label="'+trh('set.primary')+'" onchange="setPrimary(this.value)">'+['verbs',...Object.keys(GRAMMAR_BY_ID),...(getCustom(state.study.primary)&&!getCustom(state.study.primary).archived?[state.study.primary]:[])].map(primaryOption).join('')+'</select></label><p class="muted">'+trh('set.launchHint')+'</p>'}
function setPrimary(id){if(!setExists(id))return;let old=state.study.primary;state.study.primary=id;if(!save()){state.study.primary=old;alert(tr('error.preferenceStorage'))}if(page==='settings')renderSettings();else renderStudy()}
function studySetLabel(id=activeSet){
 if(id==='verbs'){
  const mode=state.settings.deckMode;
  return mode==='normal'?tr('set.verbs'):tr('set.verbsMode',{mode:mode==='tenses'?tr('set.modeWeakest'):mode==='weak'?tr('set.modeWeak'):mode==='saved'?tr('set.modeSaved'):activeDeckName()});
 }
 return tr(Object.hasOwn(GRAMMAR_BY_ID,id)?'set.grammarName':isVocab(id)?'set.vocabularyName':'set.customName',{name:setName(id)});
}
function studySelectorHTML(){
 const label=studySetLabel();
 return `<button class="study-selector" onclick="openStudyView('hub')" aria-label="${trh('set.choose',{name:label})}" title="${H(label)}"><span class="study-set-label">${H(label)}</span><span class="study-set-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/></svg></span></button>`;
}
function openStudyView(view,deck=''){
 clearUndo();stopPronunciation();
 if(view==='import'){importDraft=null;importError='';importOptions=defaultCsvOptions();importLevel=''}
 navigateTo({page:'study',verb:null,studyView:view,grammarConfig:view==='topics'?grammarConfig:null,deck:view==='import'?deck:'',scroll:0});
}
function studyBack(label=tr('set.title')){return '<button class="back" onclick="if(!goBack())chooseStudySet(activeSet)">‹ '+H(label)+'</button>'}
function studyRow(name,sub,action){return '<button class="ref-row study-directory-row" onclick="'+action+'"><span class="ref-row-label"><strong>'+H(name)+'</strong><small>'+H(sub)+'</small></span><span class="ref-chevron" aria-hidden="true">›</span></button>'}
function openPracticeSettings(){
 nav('settings');
 document.getElementById('practiceSettings')?.scrollIntoView?.({block:'start'});
}
function verbQuickOptions(){
 const stats=tenseStats(),weakest=weakestTenses(stats).length>0,weak=Object.keys(state.history).some(weakPair);
 const enough=stats.some(t=>t.recent>=10);
 return `<div class="practice-shortcuts">
  <button class="study-quick small" onclick="practiceWeakTenses()" ${weakest?'':'disabled'}>${trh('mode.tenses')}${weakest?'':`<small>${enough?tr('quick.noWeakTenses'):tr('quick.needReviews')}</small>`}</button>
  <button class="study-quick small" onclick="setDeckMode('weak',null,true)" ${weak?'':'disabled'}>${trh('mode.weak')}${weak?'':'<small>'+trh('quick.noWeakPairs')+'</small>'}</button>
  <button class="linkbutton practice-settings-link" onclick="openPracticeSettings()">${trh('set.settings')}</button>
 </div>`;
}
function weakestGrammarSet(){
 return weakestGenericSets(Object.keys(GRAMMAR_BY_ID).filter(id=>setCards(id).length>0).map(genericDeckStats))[0]?.id||'';
}
function practiceWeakestGrammar(){
 const id=weakestGrammarSet();if(id)chooseStudySet(id);
}
function lastStudiedDeck(){
 return lastStudied(state.study.decks.filter(d=>!d.archived).map(d=>d.id));
}
function practiceLastStudiedDeck(){
 const id=lastStudiedDeck();if(id)chooseStudySet(id);
}
// The most recently studied set among the given IDs, or '' if none has been studied.
function lastStudied(ids){
 return ids.filter(id=>track(id).last>0).sort((a,b)=>track(b).last-track(a).last)[0]||'';
}
function lastStudiedGrammar(){return lastStudied(Object.keys(GRAMMAR_BY_ID).filter(id=>setCards(id).length>0))}
function practiceLastStudiedGrammar(){
 const id=lastStudiedGrammar();if(id)chooseStudySet(id);
}
function quickButton(action,label,id,empty){return `<button class="study-quick small" onclick="${action}()" ${id?'':'disabled'}>${trh(label)}<small>${id?H(setName(id)):trh(empty)}</small></button>`}
function grammarQuickOptions(){
 const enough=Object.keys(GRAMMAR_BY_ID).some(id=>setCards(id).length&&genericDeckStats(id).recent>=10);
 return `<div class="practice-shortcuts">${quickButton('practiceLastStudiedGrammar','quick.lastSet',lastStudiedGrammar(),'quick.noSets')}${quickButton('practiceWeakestGrammar','quick.weakestSet',weakestGrammarSet(),enough?'quick.noWeakSets':'quick.needReviews')}</div>`;
}
function lastStudiedVocabulary(){return lastStudied(vocabIds())}
function practiceLastStudiedVocabulary(){const id=lastStudiedVocabulary();if(id)chooseStudySet(id)}
function weakestVocabulary(){return weakestGenericSets(vocabIds().filter(id=>track(id).last>0).map(genericDeckStats))[0]?.id||''}
function practiceWeakestVocabulary(){const id=weakestVocabulary();if(id)chooseStudySet(id)}
// The shortcuts appear once a vocabulary deck has been studied.
function vocabularyQuickOptions(){
 const last=lastStudiedVocabulary();if(!last)return '';
 const enough=vocabIds().some(id=>track(id).last>0&&genericDeckStats(id).recent>=10);
 return `<div class="practice-shortcuts">${quickButton('practiceLastStudiedVocabulary','quick.lastDeck',last,'quick.noDecks')}${quickButton('practiceWeakestVocabulary','quick.weakestDeck',weakestVocabulary(),enough?'quick.noWeakDecks':'quick.needReviews')}</div>`;
}
function weakestDeck(){
 return weakestGenericSets(state.study.decks.filter(d=>!d.archived).map(d=>genericDeckStats(d.id)))[0]?.id||'';
}
function practiceWeakestDeck(){
 const id=weakestDeck();if(id)chooseStudySet(id);
}
function customQuickOptions(){
 const active=state.study.decks.filter(d=>!d.archived);if(!active.length)return '';
 const enough=active.some(d=>genericDeckStats(d.id).recent>=10);
 return `<div class="practice-shortcuts">${quickButton('practiceLastStudiedDeck','quick.lastDeck',lastStudiedDeck(),'quick.noDecks')}${quickButton('practiceWeakestDeck','quick.weakestDeck',weakestDeck(),enough?'quick.noWeakDecks':'quick.needReviews')}</div>`;
}
// One card per category, with its shortcuts nested inside.
function studyGroup(html){return '<section class="study-group">'+html+'</section>'}
function renderStudyDirectory(){
 main.dataset.hasCard='false';
 if(studyView==='hub'){
  const activeDecks=state.study.decks.filter(d=>!d.archived).length;
  main.innerHTML=studyBack(tr('set.flashcards'))+'<h1>'+trh('set.title')+'</h1>'+studyGroup(
   studyRow(tr('set.verbs'),state.settings.deckMode==='normal'?tr('set.verbsHint'):tr('set.verbsReturn'),state.settings.deckMode==='normal'?"chooseStudySet('verbs')":"resumeNormal()")+
   (['saved','family'].includes(state.settings.deckMode)?studyRow(studySetLabel('verbs'),tr('set.continue'),"chooseStudySet('verbs')"):'')+
   verbQuickOptions())+(GRAMMAR_GROUPS.length?studyGroup(
   studyRow(tr('set.grammar'),tr('set.grammarHint'),"openStudyView('grammar')")+
   grammarQuickOptions()):'')+(VOCABULARY.length?studyGroup(
   studyRow(tr('set.vocabulary'),tr('set.vocabularyHint',{n:VOCABULARY.length}),"openStudyView('vocabulary')")+
   vocabularyQuickOptions()):'')+studyGroup(
   studyRow(tr('set.custom'),activeDecks?tr('set.decks',{n:activeDecks}):state.study.decks.length?tr('set.noActive'):tr('set.firstDeck'),"openStudyView('custom')")+
   customQuickOptions())+'<section class="panel">'+launchSelect()+'</section>';
 }else if(studyView==='grammar'){
  main.innerHTML=studyBack()+'<h1>'+trh('grammar.title')+'</h1><div class="list ref-list">'+GRAMMAR_GROUPS.map(g=>{
   let id='grammar:'+g.id,cards=setCards(id);
   return '<div class="grammar-set-row">'+studyRow(g.name,tr('grammar.selected',{n:cards.length}),"chooseStudySet('"+id+"')")+'<button class="small grammar-config" aria-label="'+trh('grammar.topicsFor',{name:g.name})+'" onclick="openGrammarConfig(\''+id+'\')">'+trh('grammar.topics')+'</button></div>';
  }).join('')+'</div>';
 }else if(studyView==='topics')renderGrammarTopics();
 else if(['vocabulary','theme'].includes(studyView))renderVocabulary();
 else if(studyView==='custom')renderCustomDirectory();
 else if(studyView==='select')renderDeckSelection();
 else if(studyView==='edit')renderDeckEditor();
 else if(studyView==='import')renderCsvImport();
}
function studiedCards(id){return Object.values(track(id).cards).filter(h=>h.known+h.missed>0).length}
const openTheme=()=>studyView==='theme'?vocabThemeId:'';
function renderVocabulary(){
 const theme=openTheme(),levels=DECK_LEVELS.filter(l=>vocabIds().some(id=>VOCAB_BY_ID[id].level===l&&(!theme||vocabTheme(id)===theme)));
 const head=theme?studyBack(tr('set.vocabulary'))+`<h1>${trh('vocabTheme.'+theme)}</h1>`:studyBack()+`<h1>${trh('set.vocabulary')}</h1><input class="search" type="search" placeholder="${trh('deck.searchHint')}" aria-label="${trh('deck.search')}" value="${H(vocabQuery)}" oninput="vocabQuery=this.value;vocabularyRows()">`;
 const filter=levels.length>1?`<div class="level-filter" role="group" aria-label="${trh('deck.level')}">${['',...levels].map(l=>`<button class="opt" id="vocab-level-${l}" aria-pressed="${vocabLevel===l}" onclick="setVocabLevel('${l}')">${l||trh('common.all')}</button>`).join('')}</div>`:'';
 const toggle=theme?'':`<button type="button" class="history-archive history-archive-toggle" id="groupThemes" role="switch" aria-checked="${state.settings.groupThemes}" onclick="toggleVocabThemes()"><span>${trh('deck.groupThemes')}</span><span class="archive-switch-track" aria-hidden="true"></span></button>`;
 main.innerHTML=head+filter+toggle+'<div class="list ref-list" id="vocabularyRows"></div>';
 vocabularyRows();
}
function setVocabLevel(level){vocabLevel=level;renderVocabulary();document.getElementById('vocab-level-'+level)?.focus({preventScroll:true})}
function toggleVocabThemes(){state.settings.groupThemes=!state.settings.groupThemes;save();renderVocabulary();document.getElementById('groupThemes')?.focus({preventScroll:true})}
function openVocabTheme(theme){if(Object.hasOwn(VOCAB_THEMES,theme))navigateTo({page:'study',verb:null,studyView:'theme',theme,scroll:0})}
function vocabularyRow(id){return `<button class="ref-row" onclick="chooseStudySet('${id}')"><span class="ref-row-label"><strong>${H(setName(id))}</strong><small>${trh('deck.summary',{n:VOCAB_CARDS[id].length,studied:studiedCards(id)})}</small></span>${levelTag(VOCAB_BY_ID[id])}<span class="ref-chevron" aria-hidden="true">›</span></button>`}
// Decks of the chosen level, as one list or as themes that each open on a page of their own.
// A search always lists the matching decks themselves.
function vocabularyRows(){
 const theme=openTheme(),q=theme?'':searchNorm(vocabQuery);
 const ids=vocabIds().filter(id=>(!vocabLevel||VOCAB_BY_ID[id].level===vocabLevel)&&(!theme||vocabTheme(id)===theme)&&searchNorm([setName(id),VOCAB_BY_ID[id].level,tr('vocabTheme.'+vocabTheme(id))].join(' ')).includes(q));
 const rows=state.settings.groupThemes&&!theme&&!q?Object.keys(VOCAB_THEMES).map(t=>[t,ids.filter(id=>vocabTheme(id)===t).length]).filter(([,n])=>n).map(([t,n])=>`<button class="ref-row" onclick="openVocabTheme('${t}')"><span class="ref-row-label"><strong>${trh('vocabTheme.'+t)}</strong><small>${trh('set.decks',{n})}</small></span><span class="ref-chevron" aria-hidden="true">›</span></button>`):ids.map(vocabularyRow);
 document.getElementById('vocabularyRows').innerHTML=rows.join('')||`<p class="muted list-empty">${trh('deck.noMatch')}</p>`;
}
function openGrammarConfig(id){if(!Object.hasOwn(GRAMMAR_BY_ID,id))return;grammarConfig=id;openStudyView('topics')}
function grammarTopics(id){let seen=new Set();return allSetCards(id).filter(c=>!seen.has(c.topicId)&&seen.add(c.topicId))}
function renderGrammarTopics(){
 let id=grammarConfig,selectedIds=new Set(setCards(id).map(c=>c.topicId));
 main.innerHTML=studyBack(tr('set.grammar'))+'<h1>'+H(setName(id))+'</h1><p class="muted">'+trh('grammar.choose')+'</p><div class="row"><button class="linkbutton" onclick="setAllTopics(true)">'+trh('common.all')+'</button><button class="linkbutton" onclick="setAllTopics(false)">'+trh('common.none')+'</button></div>'+
 GRAMMAR_BY_ID[id].sections.map(section=>'<details class="panel" open><summary>'+H(refById[section][1])+'</summary>'+grammarTopics(id).filter(c=>c.section===section).map(c=>'<label class="checkrow"><input type="checkbox" '+(selectedIds.has(c.topicId)?'checked':'')+' onchange="toggleGrammarTopic(\''+c.topicId+'\',this.checked)"><span>'+H(c.topic)+'</span></label>').join('')+'</details>').join('')+'<button class="primary" onclick="chooseStudySet(\''+id+'\')">'+trh('grammar.start')+'</button>';
}
// Keep choices made in other card languages, unless word patterns are now switched off altogether.
function saveTopics(id,chosen){
 const shown=new Set(grammarTopics(id).map(c=>c.topicId)),pattern=t=>t.startsWith('patterns:'),anyPattern=chosen.some(pattern);
 state.study.topics[id]=[...chosen,...(state.study.topics[id]||[]).filter(t=>!shown.has(t)&&(anyPattern||!pattern(t)))];
}
function setAllTopics(on){saveTopics(grammarConfig,on?grammarTopics(grammarConfig).map(c=>c.topicId):[]);save();genericCard=null;renderGrammarTopics()}
function toggleGrammarTopic(topic,on){let id=grammarConfig,ids=new Set(setCards(id).map(c=>c.topicId));if(on)ids.add(topic);else ids.delete(topic);saveTopics(id,[...ids]);genericCard=null;save()}
function genericGoalHTML(){
 let today=track(activeSet).days[localDay()]||[0,0],n=today[0]+today[1],goal=state.settings.goal,done=n>=goal;
 return '<section class="goalpanel '+(done?'complete':'')+'" aria-label="'+trh('goal.label')+'">'+goalBarHTML(n,goal,tr('goal.reviewedSet'))+'<div class="row"><b>'+trh('goal.thisSet')+'</b><span class="goalcount">'+n+' <span>/ '+goal+'</span></span></div>'+studySelectorHTML()+'</section>';
}
function reversibleSet(id){return !!getCustom(id)||isVocab(id)||!!GRAMMAR_BY_ID[id]&&GRAMMAR_BY_ID[id].sections.every(x=>['connectors','patterns','affixes'].includes(x))}
function reversedSet(id){return reversibleSet(id)&&state.study.directions[id]===true}
function genericSides(c,id=activeSet){
 if(!reversedSet(id))return {front:c.front,back:c.back,hint:c.hint,note:c.note};
 return {front:c.back,back:c.front,hint:'',note:c.note};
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
 const rev=reversedSet(activeSet),vocab=isVocab(activeSet),builtIn=!!GRAMMAR_BY_ID[activeSet],label=vocab||builtIn?((rev===vocab?[cardLang,STUDY_LANG]:[STUDY_LANG,cardLang]).join(' → ').toUpperCase()):(rev?tr('direction.backFront'):tr('direction.frontBack'));
 return '<button class="focus-direction" onclick="switchDirection()" aria-label="'+trh('direction.current',{order:label})+'" title="'+trh('direction.switch')+'"><span aria-hidden="true">⇄</span> '+H(label)+'</button>';
}
// The level of the deck being studied and, for included vocabulary, its theme.
function deckSummary(id){
 const level=(VOCAB_BY_ID[id]||getCustom(id))?.level;if(!level)return '';
 return `<p class="card-summary">${trh('card.level',{level})}${isVocab(id)?' · '+trh('vocabTheme.'+vocabTheme(id)):''}</p>`;
}
function renderGenericStudy(){
 if(genericSet!==activeSet||!genericCard||!setCards(activeSet).some(c=>c.id===genericCard.id))nextGeneric();
 main.dataset.hasCard=String(!!genericCard);let c=genericCard;
 if(!c){main.innerHTML=genericGoalHTML()+'<section class="panel"><h2>'+trh('empty.cards')+'</h2><p class="muted">'+trh('empty.cardsHint')+'</p><button class="small" onclick="openStudyView(\'hub\')">'+trh('empty.choose')+'</button></section>';return}
 const sides=genericSides(c),reversed=reversedSet(activeSet),builtIn=!!c.section,vocab=isVocab(activeSet),studiedFront=vocab?!reversed:builtIn&&reversed;
 const meaningLang=vocab?c.lang:cardLang;
 const gap=builtIn&&c.hint.includes('___');
 const frontLang=builtIn||vocab?` lang="${studiedFront?STUDY_LANG:meaningLang}"`:'',backLang=builtIn||vocab?` lang="${studiedFront?meaningLang:STUDY_LANG}"`:'';
 const ref=builtIn?`<button class="focus-reference" aria-label="${trh('card.openGrammar')}" title="${trh('card.openGrammar')}" onclick="openReference('${c.section}',${c.topicIndex})"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6C9 4 5 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-2-1-6-1-9 1zm0 0v14"/></svg></button>`:'';
 const answer=genericRevealed
  ?`<span class="solution-word ${textSize(sides.back)}"${backLang}>${gap?filledGapHTML(c.hint,sides.back):H(sides.back)}</span>${sides.note?`<span class="generic-note">${sides.note.split('\n').map(line=>`<span>${H(line).replace(/(^|[\s(])-(?=\p{L})/gu,'$1-\u2060')}</span>`).join('')}</span>`:''}`
  :`${gap?`<span class="generic-gap ${textSize(sides.back)}" lang="${STUDY_LANG}">${H(c.hint).replace('___','<span class="gap-line"></span>')}</span>`:'<span class="focus-blank" aria-hidden="true"></span>'}<span class="focus-hint">${trh('card.tap')}</span>`;
 main.innerHTML=genericGoalHTML()+`<div class="focus-shell"><button class="focus-card generic-card" id="flashcard" aria-expanded="${genericRevealed}" onclick="flipGeneric()"><div class="focus-prompt"><div class="generic-front ${textSize(sides.front)}"${frontLang}>${H(sides.front)}</div>${sides.hint&&!gap?`<div class="generic-hint">${H(sides.hint)}</div>`:''}</div><div class="focus-answer"><div class="generic-answer">${answer}</div></div></button>${directionHTML()}${ref}</div><div class="focus-controls">${deckSummary(activeSet)}${genericRevealed?ratingsHTML('rateGeneric'):''}</div>${storageOK?'':`<p class="muted" role="status">${trh('error.storage')}</p>`}${undoHTML()}`;
}
function textSize(text){const n=text.length,word=Math.max(...text.split(/\s+/).map(w=>w.length));return 'text-'+(n<=16&&word<=13?'xl':n<=40&&word<=17?'l':n<=60?'m':'s')}
// Highlight the words that fill the gap, when the answer repeats the rest of the sentence.
function filledGapHTML(prompt,answer){
 const [before,after]=prompt.split('___');
 if(!answer.startsWith(before)||!answer.endsWith(after)||answer.length<=before.length+after.length)return H(answer);
 return H(before)+'<mark class="gap-fill">'+H(answer.slice(before.length,answer.length-after.length))+'</mark>'+H(after);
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
 main.innerHTML=studyBack()+'<div class="row"><h1>'+trh('set.custom')+'</h1><button class="small primary" onclick="openDeckEditor()">'+trh('deck.new')+'</button></div><input class="search" type="search" placeholder="'+trh('deck.searchHint')+'" aria-label="'+trh('deck.search')+'" value="'+H(customQuery)+'" oninput="customQuery=this.value;customVisible=30;customRows()"><div class="row"><label><input type="checkbox" '+(showArchived?'checked':'')+' onchange="showArchived=this.checked;customVisible=30;customRows()"> '+trh('deck.archived')+'</label><select aria-label="'+trh('deck.sort')+'" onchange="customSort=this.value;customRows()"><option value="recent" '+(customSort==='recent'?'selected':'')+'>'+trh('deck.recent')+'</option><option value="alpha" '+(customSort==='alpha'?'selected':'')+'>A–Z</option></select></div><div id="customRows" onpointerdown="deckPressStart(event)" oncontextmenu="deckContextMenu(event)"></div>';
 customRows();
}
function deckList(){
 const decks=state.study.decks.filter(d=>showArchived?d.archived:!d.archived).filter(d=>searchNorm(d.name+' '+(d.level||'')).includes(searchNorm(customQuery)));
 decks.sort((a,b)=>customSort==='alpha'?a.name.localeCompare(b.name):track(b.id).last-track(a.id).last||b.created-a.created);
 return decks;
}
function customRows(){
 const decks=deckList();
 document.getElementById('customRows').innerHTML=decks.slice(0,customVisible).map(deckRowHTML).join('')+(decks.length>customVisible?'<button class="small" onclick="customVisible+=30;customRows()">'+trh('deck.more')+'</button>':'')+(!decks.length?'<p class="muted">'+trh(!state.study.decks.length?'deck.empty':showArchived?'deck.noArchived':'deck.noMatch')+'</p>':'')+(decks.length>1?'<p class="muted select-hint">'+trh('select.hint')+'</p>':'');
}
function updateCustom(mutator){
 let before=state.study;state.study=JSON.parse(JSON.stringify(before));mutator(state.study);
 if(!setExists(state.study.primary))state.study.primary='verbs';
 if(!save()){state.study=before;alert(tr('error.save'));return false}
 if(!setExists(activeSet)){activeSet='verbs';genericCard=null;genericSet=null}
 return true;
}
