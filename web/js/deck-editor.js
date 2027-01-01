// SPDX-License-Identifier: GPL-3.0-only
// Add, edit and remove the cards of a custom deck, and undo deck changes.
let editor=null,editorTimer=null,editorKey=0,importTarget='',importedDeck='',importLevel='',deckUndo=null;
const DECK_UNDO_MS=10000,EDITOR_PAGE=50;

// --- Undo -------------------------------------------------------------------
function clearDeckUndo(){
 if(deckUndo?.timer!==undefined&&typeof clearTimeout==='function')clearTimeout(deckUndo.timer);
 deckUndo=null;const el=document.getElementById('deck-undo');if(el){el.hidden=true;el.innerHTML=''}
}
function offerDeckUndo(message,restore,vars={}){
 clearDeckUndo();deckUndo={restore};
 const el=document.getElementById('deck-undo');
 if(el){el.innerHTML=`<button onclick="undoDeckChange()"><span>${trh(message,vars)}</span><strong>${trh('undo.action')}</strong></button>`;el.hidden=false}
 if(typeof setTimeout==='function')deckUndo.timer=setTimeout(clearDeckUndo,DECK_UNDO_MS);
}
function undoDeckChange(){
 const u=deckUndo;if(!u)return;clearDeckUndo();u.restore();
}
function refreshDeckScreens(){
 if(page==='history')renderHistory();
 else if(page==='study'&&['hub','custom'].includes(studyView))renderStudyDirectory();
}
function archiveDecks(ids,on){
 ids=ids.filter(id=>getCustom(id)&&getCustom(id).archived!==on);if(!ids.length)return false;
 const primary=state.study.primary;
 if(!updateCustom(data=>{for(const id of ids)getCustom(id,data).archived=on}))return false;
 offerDeckUndo(on?'undo.archived':'undo.restored',()=>{
  if(updateCustom(data=>{for(const id of ids){const d=getCustom(id,data);if(d)d.archived=!on}if(ids.includes(primary)&&data.primary==='verbs')data.primary=primary}))refreshDeckScreens();
 },{n:ids.length});
 return true;
}
function deleteDecks(ids){
 const study=state.study,gone=study.decks.map((deck,index)=>({deck,index})).filter(x=>ids.includes(x.deck.id));if(!gone.length)return false;
 if(!updateCustom(data=>{data.decks=data.decks.filter(d=>!ids.includes(d.id));for(const id of ids){delete data.progress[id];delete data.directions[id]}}))return false;
 offerDeckUndo('undo.deleted',()=>{
  if(state.study.decks.length+gone.length>MAX_DECKS)return;
  if(updateCustom(data=>{
   for(const {deck,index} of gone){
    const id=deck.id;if(getCustom(id,data))continue;
    data.decks.splice(index,0,deck);if(study.progress[id])data.progress[id]=study.progress[id];if(study.directions[id])data.directions[id]=true;
   }
   if(ids.includes(study.primary)&&data.primary==='verbs')data.primary=study.primary;
  }))refreshDeckScreens();
 },{n:gone.length});
 return true;
}
function archiveDeck(id,on){if(archiveDecks([id],on))refreshDeckScreens()}
function deleteDeck(id){if(deleteDecks([id]))refreshDeckScreens()}
// The first deck keeps its name and settings and receives the other decks' new cards, with their history.
function mergeDecks(ids){
 const decks=ids.map(id=>getCustom(id)).filter(Boolean);if(decks.length<2)return false;
 const [target,...others]=decks,id=target.id,study=state.study,key=c=>JSON.stringify([c.front,c.back,c.hint,c.note]);
 const known=new Map(target.cards.map(c=>[key(c),c.id])),make=cardIdMaker(new Set([...target.cards.map(c=>c.id),...Object.keys(track(id).cards)]));
 const added=[],progress=JSON.parse(JSON.stringify(track(id))),adopted=new Set();
 for(const d of others){
  const p=track(d.id);
  for(const c of d.cards){
   let cardId=known.get(key(c));if(!cardId){cardId=make();known.set(key(c),cardId);added.push({...c,id:cardId})}
   if(p.cards[c.id]&&!progress.cards[cardId]){progress.cards[cardId]=p.cards[c.id];adopted.add(cardId)}
  }
  for(const [day,[ok,missed]] of Object.entries(p.days)){const x=progress.days[day]||(progress.days[day]=[0,0]);progress.days[day]=[x[0]+ok,x[1]+missed]}
  progress.last=Math.max(progress.last,p.last);
 }
 if(target.cards.length+added.length>MAX_DECK_CARDS){alert(tr('error.deckCards',{n:MAX_DECK_CARDS}));return false}
 const gone=others.map(deck=>({deck,index:study.decks.findIndex(d=>d.id===deck.id)})).sort((a,b)=>a.index-b.index);
 if(!updateCustom(data=>{
  getCustom(id,data).cards.push(...added);data.progress[id]=progress;
  data.decks=data.decks.filter(d=>d.id===id||!ids.includes(d.id));for(const d of others){delete data.progress[d.id];delete data.directions[d.id]}
  if(others.some(d=>d.id===study.primary))data.primary=id;
 }))return false;
 forgetCurrentCard(id);
 offerDeckUndo('undo.merged',()=>{
  const newIds=new Set(added.map(c=>c.id));
  if(state.study.decks.length+gone.length>MAX_DECKS)return;
  if(updateCustom(data=>{
   const d=getCustom(id,data),p=data.progress[id];
   if(d)d.cards=d.cards.filter(c=>!newIds.has(c.id));
   if(p&&d){for(const k of adopted)delete p.cards[k];p.days=study.progress[id]?.days||{};p.last=study.progress[id]?.last||0;if(!study.progress[id])delete data.progress[id]}
   for(const {deck,index} of gone){data.decks.splice(index,0,deck);if(study.progress[deck.id])data.progress[deck.id]=study.progress[deck.id];if(study.directions[deck.id])data.directions[deck.id]=true}
   if(others.some(d=>d.id===study.primary)&&data.primary===id)data.primary=study.primary;
  })){forgetCurrentCard(id);refreshDeckScreens()}
 },{name:target.name});
 return true;
}

// --- Press and hold a deck to select several ------------------------------------
let deckSelection=[],exportChoice=false,deckPress=null,selectReady=true;
function deckPressStart(event){
 const row=event.target.closest('.swipe-deck');closeSwipes(row);cancelDeckPress();
 if(!row||event.button>0)return;
 deckPress={x:event.clientX,y:event.clientY,timer:setTimeout(()=>{deckPress=null;startDeckSelection(row.dataset.deck,true)},500)};
}
function cancelDeckPress(){if(deckPress)clearTimeout(deckPress.timer);deckPress=null}
document.addEventListener('pointermove',e=>{if(deckPress&&Math.hypot(e.clientX-deckPress.x,e.clientY-deckPress.y)>10)cancelDeckPress()});
// Releasing the finger that started the selection must not toggle a deck.
for(const type of ['pointerup','pointercancel'])document.addEventListener(type,()=>{cancelDeckPress();if(!selectReady)setTimeout(()=>{selectReady=true},60)});
document.addEventListener('scroll',cancelDeckPress,true);
// Right-click, the keyboard's menu key and Android's own long press.
function deckContextMenu(event){
 const row=event.target.closest('.swipe-deck');if(!row)return;event.preventDefault();cancelDeckPress();
 if(studyView==='custom')startDeckSelection(row.dataset.deck,event.pointerType==='touch');
}
function startDeckSelection(id,pressed=false){
 if(!getCustom(id)||page!=='study'||studyView!=='custom')return;
 const y=window.scrollY;selectReady=!pressed;deckSelection=[id];haptic(true);
 navigateTo({page:'study',verb:null,studyView:'select',scroll:0});window.scrollTo(0,y);
 document.getElementById('select-'+id)?.focus({preventScroll:true});
}
function endDeckSelection(){deckSelection=[];exportChoice=false;if(studyView==='select'&&!goBack())openStudyView('custom')}
function toggleDeckSelection(id){
 if(!selectReady)return;
 exportChoice=false;
 deckSelection=deckSelection.includes(id)?deckSelection.filter(x=>x!==id):[...deckSelection,id];
 if(!deckSelection.length){endDeckSelection();return}
 renderDeckSelection();document.getElementById('select-'+id)?.focus({preventScroll:true});
}
function selectAllDecks(){const ids=deckList().map(d=>d.id);deckSelection=[...deckSelection,...ids.filter(id=>!deckSelection.includes(id))];renderDeckSelection()}
function renderDeckSelection(){
 const decks=deckList(),n=deckSelection.length,button=(label,call,off,kind='')=>`<button class="${kind}" onclick="${call}" ${off?'disabled':''}>${trh(label)}</button>`;
 main.innerHTML=`<div class="row select-head"><h1 role="status">${trh('select.count',{n})}</h1><span><button class="linkbutton" onclick="selectAllDecks()" ${n===decks.length?'disabled':''}>${trh('common.all')}</button><button class="linkbutton" onclick="endDeckSelection()">${trh('select.cancel')}</button></span></div><div id="selectRows">${decks.map(d=>{const on=deckSelection.includes(d.id);return `<button class="select-deck" id="select-${d.id}" role="checkbox" aria-checked="${on}" onclick="toggleDeckSelection('${d.id}')"><span class="select-mark" aria-hidden="true">${on?'✓':''}</span><span class="deck-text"><strong>${H(d.name)}</strong><small>${trh('count.cards',{n:d.cards.length})}</small></span>${levelTag(d)}</button>`}).join('')}</div><div class="select-bar">${exportChoice?`<div class="export-choice">${[['zip','select.zip'],['csv','select.csv']].map(([f,k])=>`<button onclick="exportSelectedDecks('${f}')"><strong>${trh(k)}</strong><small>${trh(k+'Hint')}</small></button>`).join('')}</div>`:''}${button('select.export','exportSelectedDecks()')}${button('select.merge',"finishSelection(mergeDecks)",n<2)}${showArchived?button('deck.restore',"finishSelection(ids=>archiveDecks(ids,false))"):button('deck.archive',"finishSelection(ids=>archiveDecks(ids,true))")}${button('deck.delete',"finishSelection(deleteDecks)",false,'danger')}</div>`;
}
function finishSelection(action){const ids=deckSelection.filter(id=>getCustom(id));if(action(ids))endDeckSelection()}
// One deck is saved directly. For several, ask for separate files in a ZIP or one combined CSV.
function exportSelectedDecks(format=''){
 const ids=state.study.decks.map(d=>d.id).filter(id=>deckSelection.includes(id));if(!ids.length)return;
 if(ids.length===1){saveCsvText(deckCsvFilename(ids[0]),deckCsv(ids[0]));return}
 if(!format){exportChoice=!exportChoice;renderDeckSelection();document.querySelector('.export-choice button')?.focus?.();return}
 exportChoice=false;renderDeckSelection();
 if(format==='zip')saveZip('conjulibre-decks.zip',decksZip(ids));else saveCsvText('conjulibre-decks.csv',decksCsv(ids));
}

// --- Swipe a deck left to show its actions ------------------------------------
function closeSwipes(except=null){
 document.querySelectorAll('.swipe-deck').forEach(e=>{if(e!==except&&e.scrollLeft>0)e.scrollTo({left:0,behavior:'smooth'})});
}
function toggleSwipe(button){
 const row=button.closest('.swipe-deck'),open=row.scrollLeft>20;closeSwipes(row);
 row.scrollTo({left:open?0:row.scrollWidth,behavior:'smooth'});
 if(!open)row.querySelector('.swipe-actions button')?.focus({preventScroll:true});
}
// Tapping a deck studies it. An archived deck shows its actions instead, and an open swipe closes first.
function openDeck(button,id){
 const row=button.closest('.swipe-deck');
 if(row.scrollLeft>20||getCustom(id)?.archived)toggleSwipe(button);else chooseStudySet(id);
}
function deckRowHTML(d){
 const studied=studiedCards(d.id);
 const action=(label,call,kind)=>`<button class="swipe-${kind}" onclick="${call}">${trh(label)}</button>`;
 return `<section class="swipe-deck custom-deck" data-deck="${d.id}" aria-label="${H(d.name)}"><div class="swipe-main"><button class="deck-open" onclick="openDeck(this,'${d.id}')"><span class="deck-text"><strong>${H(d.name)}</strong><span class="muted">${trh('deck.summary',{n:d.cards.length,studied})}${state.study.primary===d.id?' · '+trh('deck.default'):''}</span></span>${levelTag(d)}</button><button class="deck-more" aria-label="${trh('deck.options',{name:d.name})}" onclick="toggleSwipe(this)"></button></div><div class="swipe-actions">${action('deck.edit',`openDeckEditor('${d.id}')`,'edit')}${d.archived?action('deck.restore',`archiveDeck('${d.id}',false)`,'archive'):action('deck.archive',`archiveDeck('${d.id}',true)`,'archive')}${action('deck.delete',`deleteDeck('${d.id}')`,'delete')}</div></section>`;
}

// --- Editor -------------------------------------------------------------------
function newDeckId(){
 let id='custom:d-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);while(getCustom(id))id+='x';return id;
}
// Card IDs are never reused while their history, or an undo, could still refer to them.
function cardIdMaker(used){
 let n=0;for(const id of used)n=Math.max(n,Number(id.slice(2))||0);
 return ()=>{n++;if(n>999999){n=1;while(used.has('c-'+n))n++}const id='c-'+n;used.add(id);return id};
}
function openDeckEditor(id=''){
 clearUndo();stopPronunciation();
 navigateTo({page:'study',verb:null,studyView:'edit',deck:id,scroll:0});
}
function editorCard(c={}){return {key:++editorKey,id:c.id||'',front:c.front||'',back:c.back||'',hint:c.hint||'',note:c.note||'',more:!!(c.hint||c.note)}}
function startDeckEditor(id=''){
 const d=getCustom(id);
 editor={id:d?id:'',name:d?d.name:'',level:d?.level||'',cards:d?d.cards.map(editorCard):[editorCard()],added:new Set(),used:new Set([...(d?d.cards.map(c=>c.id):[]),...Object.keys(track(id).cards)]),
  start:d?{name:d.name,level:d.level,cards:d.cards,progress:{...track(id).cards}}:null,visible:EDITOR_PAGE,query:'',dirty:false};
}
// Called before every route change: save, then offer to undo the whole edit on the deck list.
function leaveDeckEditor(route){
 const e=editor;if(!e)return;commitEditor();editor=null;
 const now=getCustom(e.id);
 if(!e.start||!now||route.page!=='study'||route.studyView!=='custom'||now.name===e.start.name&&now.level===e.start.level&&JSON.stringify(now.cards)===JSON.stringify(e.start.cards))return;
 offerDeckUndo('undo.edited',()=>{
  if(getCustom(e.id)&&updateCustom(data=>{
   const d=getCustom(e.id,data),ids=new Set(e.start.cards.map(c=>c.id)),p=data.progress[e.id];
   d.name=e.start.name;if(e.start.level)d.level=e.start.level;else delete d.level;d.cards=e.start.cards;
   if(p){for(const k of Object.keys(p.cards))if(!ids.has(k))delete p.cards[k];for(const k of ids)if(!p.cards[k]&&e.start.progress[k])p.cards[k]=e.start.progress[k]}
  })){forgetCurrentCard(e.id);refreshDeckScreens()}
 });
}
function forgetCurrentCard(id){if(genericSet===id){genericCard=null;genericSet=null;genericRecent=[]}}
function editorChanged(){
 if(!editor)return;editor.dirty=true;
 if(typeof setTimeout!=='function')return;
 clearTimeout(editorTimer);editorTimer=setTimeout(commitEditor,500);
}
const cardFilled=c=>!!(c.front.trim()&&c.back.trim());
function savedEditorCards(e){
 const old=new Map((getCustom(e.id)?.cards||[]).map(c=>[c.id,c])),make=cardIdMaker(e.used),cards=[];
 for(const c of e.cards){
  if(cardFilled(c)){if(!c.id)c.id=make();cards.push({id:c.id,front:c.front.trim(),back:c.back.trim(),hint:c.hint.trim(),note:c.note.trim()})}
  // A side being retyped keeps its saved text until both sides are filled in again.
  else if(old.has(c.id))cards.push(old.get(c.id));
 }
 return cards;
}
function commitEditor(){
 if(typeof clearTimeout==='function')clearTimeout(editorTimer);editorTimer=null;
 const e=editor;if(!e||!e.dirty)return true;
 const saved=getCustom(e.id);if(e.id&&!saved)return false;
 const cards=savedEditorCards(e);if(!cards.length)return true;
 const deck={id:e.id||newDeckId(),name:e.name.trim()||saved?.name||tr('deck.untitled'),cards,archived:!!saved?.archived,created:saved?.created??Date.now(),...levelField(e.level)};
 const decks=saved?state.study.decks.map(d=>d.id===deck.id?deck:d):[...state.study.decks,deck];
 try{validateStudy({...state.study,decks})}catch(error){editorError(error.message);return false}
 if(!updateCustom(data=>{
  data.decks=decks.map(d=>JSON.parse(JSON.stringify(d)));const p=data.progress[deck.id],ids=new Set(cards.map(c=>c.id));
  if(p)for(const k of Object.keys(p.cards))if(!ids.has(k))delete p.cards[k];
 }))return false;
 e.dirty=false;forgetCurrentCard(deck.id);editorError('');
 if(!e.id){e.id=deck.id;if(page==='study'&&studyView==='edit'){persistCurrentRoute();renderEditorOptions()}}
 editorCount();return true;
}
function setDeckLevel(level){
 if(!editor)return;editor.level=editor.level===level?'':level;renderEditorLevel();editorChanged();
 document.getElementById('level-'+level)?.focus({preventScroll:true});
}
function renderEditorLevel(){
 const el=document.getElementById('editorLevel');if(!el||!editor)return;
 el.innerHTML=`<span class="muted">${trh('deck.level')}</span>`+DECK_LEVELS.map(l=>`<button class="opt" id="level-${l}" aria-pressed="${editor.level===l}" onclick="setDeckLevel('${l}')">${l}</button>`).join('');
}
function editorError(message){const el=document.getElementById('editorError');if(el){el.hidden=!message;el.textContent=message}}
function editorCount(){const el=document.getElementById('editorCount');if(el&&editor)el.textContent=tr('count.cards',{n:editor.cards.filter(c=>c.id||cardFilled(c)).length})+' · '+tr('editor.autosave')}
function editCard(key,field,el){
 const c=editor?.cards.find(c=>c.key===key);if(!c||!['front','back','hint','note'].includes(field))return;
 c[field]=el.value;growField(el);cardNotice(c);editorChanged();
}
function cardNotice(c){const el=document.getElementById('card-notice-'+c.key);if(el)el.hidden=cardFilled(c)||!c.id&&![c.front,c.back,c.hint,c.note].some(t=>t.trim())}
function growField(el){
 if(typeof CSS!=='undefined'&&CSS.supports?.('field-sizing','content')||!el.style)return;
 el.style.height='auto';el.style.height=el.scrollHeight+2+'px';
}
function focusField(key,field){document.getElementById('card-'+field+'-'+key)?.focus()}
// Enter moves front → back → next card, adding a card at the end. Shift+Enter adds a line.
function editorEnter(event,key,field){
 if(event.key!=='Enter'||event.shiftKey||event.isComposing)return;
 event.preventDefault();
 if(field==='front'){focusField(key,'back');return}
 const shown=editorShown(),i=shown.findIndex(c=>c.key===key);
 if(i>=0&&i<shown.length-1)focusField(shown[i+1].key,'front');else addEditorCard();
}
function addEditorCard(){
 const e=editor;if(!e)return;
 let c=e.cards.find(c=>!c.id&&![c.front,c.back,c.hint,c.note].some(t=>t.trim()));
 if(!c){
  if(e.cards.length>=MAX_DECK_CARDS){editorError(tr('error.deckCards',{n:MAX_DECK_CARDS}));return}
  c=editorCard();e.cards.push(c);e.added.add(c.key);
  document.getElementById('editorCards')?.insertAdjacentHTML?.('beforeend',editorCardHTML(c,e.cards.length));
 }
 focusField(c.key,'front');document.getElementById('editor-card-'+c.key)?.scrollIntoView?.({block:'center'});
}
function removeEditorCard(key){
 const e=editor,index=e?e.cards.findIndex(c=>c.key===key):-1;if(index<0)return;
 commitEditor();
 const c=e.cards[index],history=c.id?track(e.id).cards[c.id]:null;
 if(c.id&&!e.cards.some(x=>x!==c&&x.id)){editorError(tr('editor.lastCard'));return}
 e.cards.splice(index,1);e.dirty=e.dirty||!!c.id;
 if(!commitEditor()){e.cards.splice(index,0,c);return}
 editorRows();editorCount();
 if(![c.front,c.back,c.hint,c.note].some(t=>t.trim()))return;
 offerDeckUndo('undo.cardRemoved',()=>{
  if(editor===e){
   e.cards.splice(Math.min(index,e.cards.length),0,c);e.dirty=true;
   if(commitEditor()&&history){track(e.id,true).cards[c.id]=history;save()}
   editorRows();editorCount();
  }else if(c.id&&getCustom(e.id)&&!getCustom(e.id).cards.some(x=>x.id===c.id)&&updateCustom(data=>{
   getCustom(e.id,data).cards.splice(index,0,{id:c.id,front:c.front.trim(),back:c.back.trim(),hint:c.hint.trim(),note:c.note.trim()});
   if(history&&data.progress[e.id])data.progress[e.id].cards[c.id]=history;
  }))refreshDeckScreens();
 });
}
function showCardExtras(key){
 const e=editor,c=e?.cards.find(c=>c.key===key);if(!c)return;c.more=true;
 const el=document.getElementById('editor-card-'+key);if(el)el.outerHTML=editorCardHTML(c,e.cards.indexOf(c)+1);
 focusField(key,'hint');
}
function editorFieldHTML(c,field,label){
 const enter=field==='front'||field==='back'?` onkeydown="editorEnter(event,${c.key},'${field}')" enterkeyhint="next"`:'';
 return `<label class="editor-field"><span>${trh(label)}</span><textarea id="card-${field}-${c.key}" rows="1" maxlength="500" autocapitalize="off" oninput="editCard(${c.key},'${field}',this)"${enter}>${H(c[field])}</textarea></label>`;
}
function editorCardHTML(c,number){
 return `<section class="panel editor-card" id="editor-card-${c.key}"><div class="editor-card-head"><span class="muted">${number}</span>${c.more?'':`<button class="linkbutton" onclick="showCardExtras(${c.key})">${trh('editor.more')}</button>`}<button class="editor-remove" aria-label="${trh('editor.remove',{n:number})}" onclick="removeEditorCard(${c.key})"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg></button></div>${editorFieldHTML(c,'front','editor.front')}${editorFieldHTML(c,'back','editor.back')}${c.more?editorFieldHTML(c,'hint','editor.hint')+editorFieldHTML(c,'note','editor.note'):''}<p class="editor-notice" id="card-notice-${c.key}" ${cardFilled(c)||!c.id&&!c.front.trim()&&!c.back.trim()?'hidden':''}>${trh('editor.incomplete')}</p></section>`;
}
// Cards added now stay at the end, whatever the search or page limit.
function editorMatches(){
 const q=searchNorm(editor.query);
 return editor.cards.filter(c=>!editor.added.has(c.key)&&(!q||searchNorm([c.front,c.back,c.hint,c.note].join(' ')).includes(q)));
}
function editorShown(){return [...editorMatches().slice(0,editor.visible),...editor.cards.filter(c=>editor.added.has(c.key))]}
function editorRows(){
 const el=document.getElementById('editorCards');if(!el||!editor)return;
 const matches=editorMatches(),number=new Map(editor.cards.map((c,i)=>[c.key,i+1])),html=list=>list.map(c=>editorCardHTML(c,number.get(c.key))).join('');
 el.innerHTML=html(matches.slice(0,editor.visible))+(matches.length>editor.visible?`<button class="small" onclick="editor.visible+=EDITOR_PAGE;editorRows()">${trh('common.more')}</button>`:'')+(editor.query&&!matches.length?`<p class="muted">${trh('deckHistory.noCards')}</p>`:'')+html(editor.cards.filter(c=>editor.added.has(c.key)));
 el.querySelectorAll?.('textarea').forEach(growField);
}
function renderEditorOptions(){
 const el=document.getElementById('editorOptions'),d=getCustom(editor?.id);if(!el)return;
 el.innerHTML=d?`<details class="panel"><summary>${trh('editor.options')}</summary>${d.archived?'':`<label class="checkrow"><input type="checkbox" ${state.study.primary===d.id?'checked':''} onchange="setDeckLaunch('${d.id}',this.checked)"><span>${trh('editor.launch')}</span></label>`}<div class="deck-actions"><button class="small" onclick="commitEditor();openDeckExport('${d.id}')">${trh('deck.export')}</button></div><div class="deck-export" id="export-${d.id}" hidden></div></details>`:'';
}
function setDeckLaunch(id,on){updateCustom(data=>{data.primary=on?id:'verbs'})}
function renderDeckEditor(){
 if(!editor)startDeckEditor();
 const e=editor;
 main.innerHTML=studyBack(tr('set.custom'))+`<h1>${trh(e.id?'editor.edit':'deck.new')}</h1><input class="search" id="editorName" maxlength="100" placeholder="${trh('deck.name')}" aria-label="${trh('deck.name')}" value="${H(e.name)}" oninput="editor.name=this.value;editorChanged()"><div class="editor-level" id="editorLevel" role="group" aria-label="${trh('deck.level')}"></div><div class="row editor-bar"><span class="muted" id="editorCount"></span><button class="small" onclick="openDeckImport()">${trh('deck.import')}</button></div><p class="panel csv-error" id="editorError" role="alert" hidden></p><div id="editorOptions"></div>${e.cards.length>20?`<input class="search" type="search" placeholder="${trh('deckHistory.findCards')}" aria-label="${trh('deckHistory.findCards')}" value="${H(e.query)}" oninput="editor.query=this.value;editor.visible=EDITOR_PAGE;editorRows()">`:''}<div id="editorCards"></div><div class="editor-add"><button class="primary" onclick="addEditorCard()">${trh('editor.add')}</button></div>`;
 editorRows();editorCount();renderEditorLevel();renderEditorOptions();
 if(!e.id&&!e.name)document.getElementById('editorName')?.focus();
}
// Import into the deck being edited. A deck without cards yet is created by the import.
function openDeckImport(){
 const e=editor;if(!e||!commitEditor())return;
 const {name,level}=e;openStudyView('import',e.id);if(!e.id)importLevel=level;
 if(!e.id&&name)document.getElementById('csvName').value=name;
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')commitEditor()});
