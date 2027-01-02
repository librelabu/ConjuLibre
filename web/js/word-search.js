// SPDX-License-Identifier: GPL-3.0-only
// Search screen shared by verbs and vocabulary, the vocabulary list, and the scroll handle of both lists.
let libraryKind='verbs',wordLevel='';
const SCROLL_HANDLE='<div class="scroll-track" id="scrollTrack" aria-hidden="true" hidden><div class="scroll-handle" id="scrollHandle" onpointerdown="scrollDragStart(event)" onpointermove="scrollDrag(event)" onpointerup="scrollDragEnd()" onpointercancel="scrollDragEnd()" onlostpointercapture="scrollDragEnd()"><span class="scroll-label" id="scrollLabel"></span></div></div>';
// One search for both lists: the words typed stay when switching, and each button shows its number of matches.
function libraryHead(){
 const kinds=[['verbs','library.verbs'],['vocabulary','set.vocabulary']];
 return `<h1 class="visually-hidden">${trh('nav.verbs')}</h1><div class="regular-mode library-switch" role="group" aria-label="${trh('nav.verbs')}">${kinds.map(([id,label])=>`<button id="library-${id}" aria-pressed="${libraryKind===id}" onclick="setLibraryKind('${id}')">${trh(label)}<span class="match-count" id="matches-${id}"></span></button>`).join('')}</div><input class="search" id="verbSearch" type="search" placeholder="${trh('search.languages')}" aria-label="${trh(libraryKind==='verbs'?'library.search':'search.languages')}" value="${H(query)}" oninput="query=this.value;libraryRows()">`;
}
function setLibraryKind(kind){
 if(!['verbs','vocabulary'].includes(kind)||kind===libraryKind)return;
 libraryKind=kind;renderList();window.scrollTo(0,0);document.getElementById('library-'+kind)?.focus?.({preventScroll:true});
}
function libraryRows(){if(libraryKind==='vocabulary')wordRows();else listRows()}
function searchCounts(){
 const counts=searchNorm(query)?{verbs:foundVerbs().length,vocabulary:foundWords().length}:{};
 for(const id of ['verbs','vocabulary'])document.getElementById('matches-'+id).textContent=Object.hasOwn(counts,id)?' '+counts[id].toLocaleString(appTag()):'';
}

// Articles are ignored when sorting: la nieve under N, l’hiver under H.
const ARTICLES={es:/^(?:(?:el|la|los|las)(?:\/(?:el|la|los|las))? )/i,it:/^(?:(?:il|lo|la|i|gli|le) |l’)/i,fr:/^(?:(?:le|la|les) |l’)/i}[STUDY_LANG];
const wordKey=front=>front.replace(ARTICLES,'').replace(/^[^\p{L}\p{N}]+/u,'');
// Sorting also looks past un and a or al, as in un momento, a la derecha or à l’heure, unless nothing else is left.
const SORT_PREFIX={es:/^(?:al |(?:a )?(?:(?:el|la|los|las|un|una|unos|unas)(?:\/(?:el|la|los|las|una))? )?|a lo )/i,
 it:/^(?:(?:al|allo|alla|ai|agli|alle) |all’|(?:ad? )?(?:(?:il|lo|la|i|gli|le|un|uno|una) |l’|un’)?)/i,
 fr:/^(?:(?:au|aux) |(?:à )?(?:(?:le|la|les|un|une) |l’)?)/i}[STUDY_LANG];
function sortKey(front){const rest=front.replace(SORT_PREFIX,'');return /^\p{L}/u.test(rest)?rest:front.replace(/^[^\p{L}\p{N}]+/u,'')}
function firstLetter(text){return Array.from(searchNorm(text))[0]?.toUpperCase()||''}
// divertido/a is also found as divertida.
const withEndings=front=>front.replace(/(\p{L}+)\/(as?|e|i)(?!\p{L})/gu,(all,word,end)=>all+' '+word.replace(/[oei]s?$/,'')+end);
const plainText=s=>searchNorm(s).replace(/;/g,' ; ').replace(/[^\p{L}\p{N};]+/gu,' ').trim();
let wordIndex=null,wordIndexLang='';
function allWords(){
 if(wordIndex&&wordIndexLang===cardLang)return wordIndex;
 wordIndexLang=cardLang;
 return wordIndex=vocabIds().flatMap(id=>VOCAB_CARDS[id].map(c=>({deck:id,level:VOCAB_BY_ID[id].level,card:c,key:sortKey(c.front),text:'; '+plainText([wordKey(c.front),withEndings(c.front),c.back].join(';'))+' ;'})));
}
// The word or meaning itself comes first, then whole words, beginnings of words and any other match.
function wordMatch(text,q){return text.includes('; '+q+' ;')?0:text.includes(' '+q+' ')?1:text.includes(' '+q)?2:text.includes(q)?3:-1}
function foundWords(){
 const q=plainText(query),words=allWords().filter(w=>!wordLevel||w.level===wordLevel);
 if(!q)return words;
 const ranked=[[],[],[],[]];
 for(const w of words){const n=wordMatch(w.text,q);if(n>=0)ranked[n].push(w)}
 return ranked.flat();
}
function setWordLevel(level){wordLevel=level;renderWords();document.getElementById('word-level-'+level)?.focus?.({preventScroll:true})}
function renderWords(){
 const levels=DECK_LEVELS.filter(l=>VOCABULARY.some(d=>d.level===l)),sort=state.settings.wordSort;
 main.innerHTML=libraryHead()+`<div class="level-filter" role="group" aria-label="${trh('deck.level')}">${['',...levels].map(l=>`<button class="opt" id="word-level-${l}" aria-pressed="${wordLevel===l}" onclick="setWordLevel('${l}')">${l||trh('common.all')}</button>`).join('')}</div><div class="row word-sort"><span class="muted" id="resultcount"></span><select id="librarySort" aria-label="${trh('library.sort')}" onchange="state.settings.wordSort=this.value;save();wordRows()"><option value="level" ${sort==='level'?'selected':''}>${trh('deck.level')}</option><option value="alphabetical" ${sort==='alphabetical'?'selected':''}>${trh('library.alphabetical')}</option></select></div><div class="list" id="wordrows"></div>${SCROLL_HANDLE}`;
 wordRows();
}
function wordRows(){
 const alphabetical=state.settings.wordSort==='alphabetical',found=foundWords();
 if(alphabetical){const order=new Intl.Collator(STUDY_LANG,{sensitivity:'base'});found.sort((a,b)=>order.compare(a.key,b.key))}
 document.getElementById('resultcount').textContent=tr('count.words',{n:found.length.toLocaleString(appTag())});
 searchCounts();
 fillList('wordrows',found,w=>`<details class="wordrow" ontoggle="wordDetails(this,'${w.deck}','${w.card.id}')"><summary class="verbrow"><span class="rank">${w.level}</span><strong lang="${STUDY_LANG}">${H(w.card.front)}</strong><span class="translation" lang="${w.card.lang}">${H(w.card.back)}</span></summary></details>`,
  w=>alphabetical?firstLetter(w.key):w.level,'library.noWords');
}
// The note and deck are added when a word is opened.
function wordDetails(row,deck,id){
 if(!row.open||row.children.length>1)return;
 const card=VOCAB_CARDS[deck].find(c=>c.id===id);
 row.insertAdjacentHTML('beforeend',`<div class="word-details">${card.note?`<p lang="${card.lang}">${H(card.note)}</p>`:''}<button class="linkbutton" onclick="chooseStudySet('${deck}')">${trh('library.studyDeck',{name:setName(deck)})}</button></div>`);
}

// Long lists appear at once and fill up in short steps, so that typing stays quick.
let listItems=[],listRow=null,listLabel=null,listFilled=0,listTarget='',listTimer=0;
function fillList(target,items,row,label,empty){
 const stepwise=typeof setTimeout==='function';if(stepwise)clearTimeout(listTimer);
 listItems=items;listRow=row;listLabel=label;listTarget=target;listFilled=stepwise?Math.min(60,items.length):items.length;
 document.getElementById(target).innerHTML=items.slice(0,listFilled).map(row).join('')||`<p class="muted list-empty">${trh(empty)}</p>`;
 if(listFilled<items.length)listTimer=setTimeout(fillMore,50);
 placeScrollHandle();
}
function fillMore(count=200){
 const list=document.getElementById(listTarget);if(!list||listFilled>=listItems.length)return;
 clearTimeout(listTimer);
 const next=Math.min(listItems.length,listFilled+count);
 list.insertAdjacentHTML('beforeend',listItems.slice(listFilled,next).map(listRow).join(''));listFilled=next;
 if(next<listItems.length)listTimer=setTimeout(fillMore,30);
 placeScrollHandle();
}
// Going back to a place far down the list needs its rows first.
function fillListTo(scroll){while(page==='verbs'&&!selected&&listFilled<listItems.length&&document.documentElement.scrollHeight<scroll+window.innerHeight)fillMore()}

// The handle appears while a long list is scrolled. Dragging it shows the rank, level or letter beside the finger.
let scrollDragging=null,scrollHideTimer=0;
const scrollRoom=()=>document.documentElement.scrollHeight-window.innerHeight;
function placeScrollHandle(){
 const track=document.getElementById('scrollTrack'),handle=document.getElementById('scrollHandle');if(!track||!handle)return;
 track.hidden=!(scrollRoom()>window.innerHeight*3);if(track.hidden)return;
 // The handle starts level with the first row, but always keeps some room to move.
 const list=document.getElementById(listTarget).getBoundingClientRect().top+window.scrollY,bottom=track.getBoundingClientRect().bottom;
 track.style.top=Math.max(8,Math.min(list,bottom-220))+'px';
 handle.style.transform=`translateY(${Math.max(0,Math.min(1,window.scrollY/scrollRoom()))*(track.clientHeight-handle.offsetHeight)}px)`;
}
function showScrollHandle(){
 const track=document.getElementById('scrollTrack');if(!track)return;
 placeScrollHandle();track.classList.add('shown');clearTimeout(scrollHideTimer);
 if(!scrollDragging)scrollHideTimer=setTimeout(()=>track.classList.remove('shown'),1600);
}
function scrollDragStart(e){
 if(e.button>0)return;
 e.preventDefault();fillMore(Infinity);
 const handle=document.getElementById('scrollHandle');
 scrollDragging={offset:e.clientY-handle.getBoundingClientRect().top};
 handle.setPointerCapture(e.pointerId);handle.classList.add('dragging');scrollDrag(e);
}
function scrollDrag(e){
 if(!scrollDragging)return;
 const track=document.getElementById('scrollTrack'),handle=document.getElementById('scrollHandle'),box=track.getBoundingClientRect();
 const place=Math.max(0,Math.min(1,(e.clientY-scrollDragging.offset-box.top)/(box.height-handle.offsetHeight)));
 window.scrollTo(0,place*scrollRoom());showScrollHandle();
 // Find the row level with the middle of the handle.
 const rows=document.getElementById(listTarget).children,middle=handle.getBoundingClientRect().top+handle.offsetHeight/2;
 let low=0,high=listItems.length-1;
 while(low<high){const i=low+high>>1;if(rows[i].getBoundingClientRect().bottom<middle)low=i+1;else high=i}
 document.getElementById('scrollLabel').textContent=listItems.length?listLabel(listItems[low]):'';
}
function scrollDragEnd(){if(!scrollDragging)return;scrollDragging=null;document.getElementById('scrollHandle')?.classList.remove('dragging');showScrollHandle()}
window.addEventListener('scroll',()=>{if(page==='verbs'&&!selected&&window.scrollY>0)showScrollHandle()},{passive:true});
window.addEventListener('resize',placeScrollHandle);
