// SPDX-License-Identifier: GPL-3.0-only
// First-launch and replayable tour.
let tourStep=0,tourActive=false;
// Pictures in the language being studied.
const TOUR_RESUME='conjulibre-tour';
const TOUR_PICTURES=TOUR_IMAGES.filter(x=>x.study===STUDY_LANG);
// On first launch the first screen also asks what to study. The app reloads in that language and the guide starts again.
let tourChoice=(()=>{try{const on=sessionStorage.getItem(TOUR_RESUME)==='1';sessionStorage.removeItem(TOUR_RESUME);return on}catch(e){return false}})()||!state.study.tourSeen;
function tourChoiceHTML(){
 return `<p class="tour-choice-label" id="tourChoice">${trh('language.studyShort')}</p><div class="regular-mode tour-choice" role="group" aria-labelledby="tourChoice">${STUDY_LANGUAGES.map(id=>`<button aria-pressed="${id===STUDY_LANG}" onclick="chooseTourLanguage('${id}')">${H(upperFirst(tr('language.'+id)))}${id==='es'?'':' <small>Beta</small>'}</button>`).join('')}</div>`;
}
function chooseTourLanguage(id){
 if(id===STUDY_LANG)return;
 try{sessionStorage.setItem(TOUR_RESUME,'1')}catch(e){}
 // Seen from here on, so that no language starts the guide again later.
 state.study.tourSeen=true;setStudyLanguage(id);
}
function startTour(){tourStep=0;tourActive=true;renderTour()}
function renderTour(){
 const el=document.getElementById('tour');el.hidden=false;el.innerHTML='<div class="tour-panel" role="dialog" aria-modal="true" aria-labelledby="tourTitle"><div class="row"><span class="muted">'+trh('tour.step',{n:tourStep+1,total:TOUR.length})+'</span><button class="linkbutton" onclick="finishTour()">'+trh('tour.skip')+'</button></div><h1 id="tourTitle">'+H(TOUR[tourStep][0])+'</h1>'+(tourChoice&&tourStep===0?tourChoiceHTML():'')+'<img class="tour-preview" id="tourPreview" src="'+TOUR_PICTURES[tourStep].src+'" alt="'+H(TOUR[tourStep][2])+'" draggable="false">'+(TOUR_PICTURES[tourStep].source==='current'?'':'<div class="tour-image-caption">'+trh('tour.old')+'</div>')+'<p>'+H(TOUR[tourStep][1])+'</p>'+(tourStep===TOUR.length-1?languageNoteHTML():'')+'<div class="tour-dots" aria-hidden="true">'+TOUR.map((_,i)=>'<i class="'+(i===tourStep?'current':'')+'"></i>').join('')+'</div><button class="primary" id="tourNext" onclick="advanceTour()">'+(tourStep===TOUR.length-1?tr('tour.start'):tr('tour.next'))+'</button><div class="row"><button class="linkbutton" onclick="previousTour()" '+(tourStep===0?'disabled':'')+'>'+trh('common.back')+'</button><button class="linkbutton" onclick="advanceTour()">'+trh('tour.skipScreen')+'</button></div></div>';
 document.getElementById('tourNext')?.focus?.({preventScroll:true});
 document.querySelector('.tour-panel')?.scrollTo?.(0,0);
 // Native WebViews and modern browsers support inert. The overlay also blocks touch.
 for(const target of ['header','main','.nav']){let node=document.querySelector(target);if(node)node.inert=true}
}
function advanceTour(){if(tourStep===TOUR.length-1)finishTour();else{tourStep++;renderTour()}}
function previousTour(){if(tourStep>0){tourStep--;renderTour()}}
function finishTour(){tourActive=false;tourChoice=false;document.getElementById('tour').hidden=true;for(const target of ['header','main','.nav']){let node=document.querySelector(target);if(node)node.inert=false}state.study.tourSeen=true;save()}
