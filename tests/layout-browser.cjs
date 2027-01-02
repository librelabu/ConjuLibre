// SPDX-License-Identifier: GPL-3.0-only
// Exercise actual CSS layout using an installed Chrome/Chromium, with no npm dependencies.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawn,spawnSync}=require('node:child_process'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const chrome=[process.env.CHROME_BIN,'google-chrome','chromium','chromium-browser'].filter(Boolean).find(bin=>spawnSync(bin,['--version'],{stdio:'ignore'}).status===0);
if(!chrome){
 if(process.env.GITHUB_ACTIONS==='true')throw Error('A Chromium browser is required for the CI layout test');
 console.log('SKIP: browser layout test (Chrome/Chromium not installed)');process.exit(0);
}
const {web}=require('../scripts/lib/web-source.cjs');
const testScript=`(async function(){
  await document.fonts.ready;
  for(const weight of [400,700]){const faces=await document.fonts.load(weight+" 16px Nunito");if(!faces.length||faces.some(f=>f.status!=='loaded'))throw Error('Local Nunito font could not load: '+weight);}
  if(!tourActive)startTour();
  for(let i=0;i<4;i++){
    const preview=document.getElementById('tourPreview');
    if(!preview||preview.tagName!=='IMG'||!preview.src.includes('/assets/tour/')||!preview.alt)throw Error('Missing tour image '+i);
    await preview.decode();
    if(!preview.naturalWidth||!preview.naturalHeight)throw Error('Tour image failed to load '+i);
    const panel=document.querySelector('.tour-panel'),box=preview.getBoundingClientRect(),frame=panel.getBoundingClientRect();
    if(box.width<=0||box.height<=0||box.left<frame.left-1||box.right>frame.right+1||box.height>innerHeight*.43+2)throw Error('Tour image overflows its frame');
    if(!document.getElementById('tourNext')||!panel.textContent.includes('Skip this screen')||!panel.textContent.includes('Skip tour'))throw Error('Tour controls missing');
    if(i<3)advanceTour();
  }
  finishTour();state.settings.motion=false;state.settings.theme='dark';
  state.settings.tenses=['pret'];rebuild();
  card={...pairs.find(p=>p.key==='tener|pret'),person:1};
  const rect=s=>document.querySelector(s).getBoundingClientRect();
  const measure=()=>({
    viewport:innerHeight,cardTop:rect('.focus-card').top,cardBottom:rect('.focus-card').bottom,
    cardHeight:rect('.focus-card').height,navTop:rect('.nav').top,navHeight:rect('.nav').height,
    goalBottom:rect('.goalpanel').bottom+parseFloat(getComputedStyle(document.querySelector('.goalpanel')).marginBottom),
    controlsHeight:rect('.focus-controls').height,
    ratingsBottom:document.querySelector('.focus-ratings')?rect('.focus-ratings').bottom:null,
    scrollHeight:document.documentElement.scrollHeight
  });
  const result=[];
  for(const density of ['compact','comfortable']){
    state.settings.density=density;applyAppearance();scrollTo(0,0);
    revealed=false;renderStudy();const before=measure();
    revealed=true;renderStudy();const after=measure();
    result.push({density,before,after});
  }
  // Actual layout and screen-reader labels in each conjugation prompt mode.
  for(const mode of ['spanish','english']){
   setConjugationPrompt(mode);revealed=false;renderStudy();
   const before=measure();
   const spanish=document.querySelector('.focus-verb'),english=document.querySelector('.focus-english');
   if(mode==='spanish'&&(!spanish||english)||mode==='english'&&(!english||spanish))throw Error('Incorrect prompt language visibility');
   if(mode==='english'&&document.getElementById('flashcard').getAttribute('aria-label').includes('tener'))throw Error('Hidden Spanish leaks through accessibility label');
   if(mode==='spanish'&&document.getElementById('flashcard').getAttribute('aria-label').includes('to have'))throw Error('Hidden English leaks through accessibility label');
   revealed=true;renderStudy();
   const after=measure();
   if(!document.querySelector('.focus-verb')||!document.querySelector('.focus-english'))throw Error('Reveal did not restore both languages');
   if(Math.abs(before.cardHeight-after.cardHeight)>1||Math.abs(before.cardTop-after.cardTop)>1)throw Error('Prompt mode changed card dimensions');
  }
  setConjugationPrompt('both');
  // Temporary modes must use the same-height single selector, with no bubble.
  state.settings.reviewTenses=['pret'];setDeckMode('tenses',null,true);
  for(const density of ['compact','comfortable']){
    state.settings.density=density;applyAppearance();scrollTo(0,0);
    card={...pairs.find(p=>p.key==='tener|pret'),person:1};revealed=false;renderStudy();
    if(document.querySelectorAll('.study-selector').length!==1||document.querySelector('.mode-chip')||!document.querySelector('.study-set-label').textContent.includes('Verb conjugation: weakest'))throw Error('Temporary practice header is not compact');
    const selector=document.querySelector('.study-selector'),selectorStyle=getComputedStyle(selector);
    if(selectorStyle.backgroundColor==='rgba(0, 0, 0, 0)'||selectorStyle.borderTopStyle==='none'||rect('.study-selector').height<44)throw Error('Study selector is not a full-width tappable bar');
    const bar=document.querySelector('.goaltrack'),blank=document.querySelector('.focus-blank');
    if(bar.children.length!==1||!bar.firstElementChild.classList.contains('goalfill')||getComputedStyle(blank).borderBottomStyle==='dashed')throw Error('Goal or answer placeholder is not continuous');
    const low=measure(),normal=result.find(r=>r.density===density).before;
    if(Math.abs(low.goalBottom-normal.goalBottom)>1||low.scrollHeight>normal.scrollHeight+2)throw Error('Temporary practice adds height');
    revealed=true;renderStudy();
    scrollTo(0,document.documentElement.scrollHeight);await new Promise(r=>requestAnimationFrame(r));
    if(rect('.goaltrack').top<0||rect('.goaltrack').bottom>=rect('.nav').top)throw Error('Goal disappears while scrolling in temporary practice');
    if(rect('.focus-ratings').bottom>rect('.nav').top+2)throw Error('Ratings inaccessible on short viewport');
    scrollTo(0,0);
  }
  // Undo must never cover the ratings, at any scroll position.
  for(const density of ['compact','comfortable'])for(const set of ['verbs',Object.keys(GRAMMAR_BY_ID)[0]]){
    state.settings.density=density;applyAppearance();
    activeSet=set;renderStudy();
    if(set==='verbs'){if(!revealed)flip();rate(true);flip()}else{if(!genericRevealed)flipGeneric();rateGeneric(true);flipGeneric()}
    for(const y of [0,document.documentElement.scrollHeight]){
      scrollTo(0,y);await new Promise(r=>requestAnimationFrame(r));
      if(y&&!scrollY)continue;
      const undo=rect('.undo-toast button'),ratings=rect('.focus-ratings');
      if(undo.height<44||undo.top<0||undo.bottom>rect('.nav').top)throw Error('Undo is not reachable');
      if(undo.top<ratings.bottom&&undo.bottom>ratings.top)throw Error('Undo covers the ratings: '+JSON.stringify({density,set,y,scrollY,innerHeight,undo,ratings}));
      if(!document.querySelector('.undo-toast button').contains(document.elementFromPoint(undo.left+undo.width/2,undo.top+undo.height/2)))throw Error('Undo is covered');
    }
    clearUndo();scrollTo(0,0);
  }
  // Long words shrink to one line instead of splitting.
  activeSet='verbs';card={...card,v:'acostumbrarse',t:'cond',person:3};revealed=true;renderStudy();
  for(const s of ['.focus-verb','.solution-word']){
    const range=document.createRange(),el=document.querySelector(s);range.selectNodeContents(el);
    const lines=new Set([...range.getClientRects()].map(r=>Math.round(r.bottom))).size;
    if(lines>el.textContent.split(' ').length)throw Error('Long word splits across lines: '+s);
  }
  openStudyView('hub');if(!main.textContent.includes('Return to regular practice'))throw Error('Normal practice shortcut missing');
  document.querySelector('button[onclick="resumeNormal()"]').click();
  for(let i=0;i<80&&studyView!=='card';i++)await new Promise(r=>setTimeout(r,25));
  if(studyView!=='card'||state.settings.deckMode!=='normal')throw Error('Normal practice could not be restored');
  nav('history');
  openTenseReference('pret');
  const topic=document.querySelector('.ref-topic[open]');
  if(!topic||!topic.querySelector('summary').textContent.includes('Preterite'))throw Error('History did not open the correct reference');
  const summary=topic.querySelector('summary'),content=topic.querySelector('.ref-content');
  if(getComputedStyle(summary).backgroundColor===getComputedStyle(content).backgroundColor)throw Error('Expanded reference heading has no distinct background');
  for(const density of ['compact','comfortable']){
    state.settings.density=density;applyAppearance();
    setRegularRefMode('endings');
    if(getComputedStyle(topic.querySelector('.regular-endings')).display==='none'||getComputedStyle(topic.querySelector('.regular-examples')).display!=='none')throw Error('Endings toggle failed');
    setRegularRefMode('examples');
    if(getComputedStyle(topic.querySelector('.regular-endings')).display!=='none'||getComputedStyle(topic.querySelector('.regular-examples')).display==='none')throw Error('Examples toggle failed');
    const table=topic.querySelector('.regular-examples');
    if(table.scrollWidth>table.clientWidth+1)throw Error('Regular conjugation table overflows');
  }
  openVerb('quedarse','pret');
  if(!document.querySelector('.reference-details[data-tense="pret"]').open||document.querySelector('.reference-details[data-tense="pres"]').open)throw Error('Flashcard book link did not open only its tense');
  // Non-finite forms are never cut off or split, even for the longest verbs; the details open below.
  for(const density of ['compact','comfortable'])for(const v of ['tener','quedarse','proveer','comprometerse','descontextualizar','internacionalizar']){
    state.settings.density=density;applyAppearance();selected=v;page='verbs';renderDetail();
    for(const el of document.querySelectorAll('.nonfinite-row strong')){
      const range=document.createRange();range.selectNodeContents(el);
      const text=range.getBoundingClientRect(),box=el.parentElement.getBoundingClientRect(),lines=new Set([...range.getClientRects()].map(r=>Math.round(r.bottom))).size;
      if(text.left<box.left||text.right>box.right+.5||box.right>innerWidth||lines>el.textContent.split(' ').length)throw Error('Non-finite form cut off: '+v+' '+density);
    }
    if(main.scrollWidth>main.clientWidth+1)throw Error('Verb page overflows: '+v);
  }
  if(innerWidth>=700&&document.querySelector('.stacked'))throw Error('Non-finite forms do not share a row on a large screen');
  toggleNonfinite('ger');toggleNonfinite('part');
  if(document.querySelectorAll('.nonfinite-info:not([hidden])').length!==1||rect('.nonfinite-info:not([hidden])').top<rect('.nonfinite-row').bottom)throw Error('Non-finite details do not open below the row');
  toggleNonfinite('part');if(document.querySelector('.nonfinite-info:not([hidden])'))throw Error('Non-finite details do not close');
  activeSet='verbs';studyView='card';page='study';revealed=true;renderStudy();
  if(innerHeight>560&&(rect('.card-summary').top<rect('.focus-card').bottom||rect('.card-summary').bottom>rect('.focus-ratings').top))throw Error('Verb summary overlaps the card or ratings');
  activeSet='grammar:connectors';studyView='card';page='study';renderStudy();
  if(!document.querySelector('.generic-card')||!document.querySelector('.study-selector'))throw Error('Generic flashcard or selector missing');
  if(document.querySelector('.generic-card .solution-word'))throw Error('Generic answer visible before reveal');
  const genericRect=rect('.generic-card');flipGeneric();
  if(!document.querySelector('.generic-card .solution-word')||!document.querySelector('.focus-ratings'))throw Error('Generic card reveal failed');
  if(Math.abs(rect('.generic-card').height-genericRect.height)>1)throw Error('Generic reveal changed card size');
  const originalGeneric=genericCard.id,expectedReverse=genericCard.back;
  switchDirection();
  if(genericCard.id!==originalGeneric||genericRevealed||document.querySelector('.generic-front').textContent!==expectedReverse)throw Error('Reverse study direction failed');
  const direction=rect('.focus-direction'),reference=rect('.focus-reference');
  if(direction.right>reference.left+1)throw Error('Direction control overlaps grammar reference');
  switchDirection();
  studyView='hub';renderStudy();
  if(!document.querySelector('.study-directory-row')||main.scrollWidth>main.clientWidth+1)throw Error('Study directory overflows');
  const primaryStyle=getComputedStyle(document.querySelector('.study-directory-row strong')),quickStyle=getComputedStyle(document.querySelector('.study-quick')),settingsStyle=getComputedStyle(document.querySelector('.practice-settings-link'));
  if(parseFloat(primaryStyle.fontSize)-parseFloat(quickStyle.fontSize)<3||parseFloat(primaryStyle.fontSize)-parseFloat(settingsStyle.fontSize)<3)throw Error('Directory category headings lack visual hierarchy');
  if(main.textContent.includes('Import CSV')||main.textContent.includes('Last studied deck'))throw Error('Empty deck directory has unnecessary shortcuts');
  openStudyView('vocabulary');
  if(document.querySelectorAll('#vocabularyRows .ref-row').length!==VOCABULARY.length||main.scrollWidth>main.clientWidth+1)throw Error('Vocabulary list missing or overflowing');
  document.getElementById('groupThemes').click();
  if(document.querySelectorAll('#vocabularyRows .ref-row').length!==Object.keys(VOCAB_THEMES).length||main.scrollWidth>main.clientWidth+1)throw Error('Themes missing or overflowing');
  document.querySelector('#vocabularyRows .ref-row').click();
  if(studyView!=='theme'||document.querySelectorAll('#vocabularyRows .ref-row').length!==8||main.scrollWidth>main.clientWidth+1)throw Error('Theme page missing or overflowing');
  goBack();for(let i=0;i<80&&studyView!=='vocabulary';i++)await new Promise(resolve=>setTimeout(resolve,25));
  if(studyView!=='vocabulary'||document.querySelectorAll('#vocabularyRows .ref-row').length!==Object.keys(VOCAB_THEMES).length)throw Error('Back did not return to the themes');
  document.getElementById('groupThemes').click();
  openStudyView('custom');openStudyView('import');
  document.getElementById('csvName').value='Health';
  document.getElementById('csvField').value='tab';csvOptionsChanged();
  document.getElementById('csvText').value='la salud\\t'+'health\\n'+'la tos\\t'+'cough';
  previewCsv();
  if(!document.getElementById('csvPreview').textContent.includes('2 cards ready'))throw Error('Headerless spreadsheet paste did not preview');
  const create=document.querySelector('#csvPreview .primary');
  if(!create||create.getBoundingClientRect().top<0||create.getBoundingClientRect().bottom>rect('.nav').top+2)throw Error('Create deck button not brought into view');
  document.getElementById('csvText').value='invalid';previewCsv();
  if(!document.querySelector('#csvPreview [role="alert"]')||document.querySelector('#csvPreview .primary'))throw Error('Import validation missing');
  document.getElementById('csvText').value='la salud\\t'+'health\\n'+'la tos\\t'+'cough';previewCsv();commitCsv();
  for(let i=0;i<80&&studyView!=='custom';i++)await new Promise(resolve=>setTimeout(resolve,25));
  if(studyView!=='custom')throw Error('Deck creation did not return to My Decks');
  const deck=state.study.decks.find(d=>d.name==='Health');if(!deck||deck.cards.length!==2)throw Error('Deck not saved');
  const row=document.querySelector('.swipe-deck'),edit=row.querySelector('.swipe-edit');
  if(edit.getBoundingClientRect().left<row.getBoundingClientRect().right-1)throw Error('Deck actions visible before swiping');
  row.scrollLeft=row.scrollWidth;
  if(Math.abs(row.querySelector('.swipe-delete').getBoundingClientRect().right-row.getBoundingClientRect().right)>2)throw Error('Swipe does not reveal the deck actions');
  row.scrollLeft=0;
  const openBox=row.querySelector('.deck-open').getBoundingClientRect(),moreBox=row.querySelector('.deck-more').getBoundingClientRect();
  if(openBox.left>row.getBoundingClientRect().left+2||openBox.right<moreBox.left-2||openBox.height<44)throw Error('The whole deck entry is not tappable');
  edit.click();
  if(studyView!=='edit'||document.querySelectorAll('.editor-card').length!==2)throw Error('Deck editor did not open');
  setDeckLevel('B1');if(document.getElementById('level-B1').getAttribute('aria-pressed')!=='true'||Math.min(...[...document.querySelectorAll('#editorLevel .opt')].map(b=>b.getBoundingClientRect().height))<44)throw Error('Deck level buttons missing or too small');
  addEditorCard();if(document.activeElement!==document.querySelector('.editor-card:last-of-type textarea'))throw Error('New card is not focused');
  if(main.scrollWidth>main.clientWidth+1)throw Error('Deck editor overflows');
  document.querySelector('#editorOptions details').open=true;openDeckExport(deck.id);
  const exported=document.getElementById('export-'+deck.id);
  if(!exported.textContent.includes('Save CSV')||!exported.textContent.includes('Copy CSV')||exported.textContent.includes('Share CSV')||parseCsv(deckCsv(deck.id)).cards[0].front!=='la salud')throw Error('Deck export unavailable or duplicate share action');
  nav('history');setHistoryScope('custom');
  let archiveToggle=document.querySelector('.history-archive-toggle');
  if(!archiveToggle||archiveToggle.getAttribute('aria-checked')!=='false')throw Error('Archived filter switch missing');
  const archiveOff=getComputedStyle(archiveToggle.querySelector('.archive-switch-track')).backgroundColor;
  archiveToggle.click();archiveToggle=document.querySelector('.history-archive-toggle');
  if(archiveToggle.getAttribute('aria-checked')!=='true'||getComputedStyle(archiveToggle.querySelector('.archive-switch-track')).backgroundColor===archiveOff)throw Error('Archived filter does not show enabled state');
  archiveToggle.click();
  if(!document.querySelector('#historyDeckRows .coverage-row')||document.getElementById('historyCardRows'))throw Error('Deck overview missing or card rankings clutter overview');
  if(main.scrollWidth>main.clientWidth+1)throw Error('Deck overview overflows');
  document.querySelector('#historyDeckRows .coverage-row').click();
  if(!document.querySelector('#historyCardRows .deck-ranking-row')||!main.textContent.includes('Card rankings'))throw Error('Deck detail did not open');
  document.querySelector('.deck-history-back').click();
  for(let i=0;i<80&&historyDeck;i++)await new Promise(resolve=>setTimeout(resolve,25));
  if(historyDeck||!document.querySelector('#historyDeckRows .coverage-row'))throw Error('Back did not restore deck overview');
  for(const scope of ['verbs','vocabulary'])for(const group of (setHistoryScope(scope),BREAKDOWNS[scope])){setHistoryGroup(group);if(!document.querySelector('#historyBreakdown .coverage-row')||main.scrollWidth>main.clientWidth+1)throw Error('Performance by '+group+' missing or overflowing')}
  setHistoryGroup('theme');const themeRow=document.querySelector('.group-details');themeRow.open=true;
  if(themeRow.querySelectorAll('.group-decks .coverage-row').length!==8||main.scrollWidth>main.clientWidth+1)throw Error('Theme decks missing or overflowing');
  setHistoryScope('grammar');setHistoryGroup('set');
  if(document.querySelectorAll('#historyDeckRows .coverage-row').length!==3||document.querySelector('.history-archive'))throw Error('Grammar overview failed');
  document.querySelector('#historyDeckRows .coverage-row').click();
  if(!document.querySelector('#historyCardRows .deck-ranking-row')||main.scrollWidth>main.clientWidth+1)throw Error('Grammar detail missing or overflowing');
  return result;
})()`;

// A virtual-time budget can expire before PNG decoding finishes. Use Chrome's
// private, null-delimited DevTools pipe so the test waits for the real promise,
// and reports JavaScript errors directly. No debugging network port is opened.
async function measureInChrome(file,profile,w,h){
 const child=spawn(chrome,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking',
  '--no-first-run','--disable-gpu','--window-size='+w+','+h,'--user-data-dir='+profile,
  '--remote-debugging-pipe','about:blank'],{stdio:['ignore','ignore','pipe','pipe','pipe']});
 const pending=new Map(),loaded=new Set();
 let nextId=0,buffer='',stderr='',failure=null,sessionId;
 const closed=new Promise(resolve=>child.once('close',resolve));
 function fail(error){
  if(!failure)failure=error;
  for(const [id,p] of pending){clearTimeout(p.timer);p.reject(failure);pending.delete(id)}
 }
 child.stderr.setEncoding('utf8');
 child.stderr.on('data',chunk=>{stderr=(stderr+chunk).slice(-2000)});
 child.once('error',fail);
 child.once('exit',(code,signal)=>fail(Error('Chromium exited ('+(code??signal)+'): '+stderr)));
 child.stdio[3].on('error',fail);
 child.stdio[4].on('error',fail);
 child.stdio[4].setEncoding('utf8');
 child.stdio[4].on('data',chunk=>{
  buffer+=chunk;
  let end;
  while((end=buffer.indexOf('\0'))!==-1){
   const raw=buffer.slice(0,end);buffer=buffer.slice(end+1);
   if(!raw)continue;
   let msg;
   try{msg=JSON.parse(raw)}catch(e){fail(Error('Invalid DevTools message: '+e.message));return}
   if(msg.id!==undefined){
    const p=pending.get(msg.id);
    if(!p)continue;
    pending.delete(msg.id);clearTimeout(p.timer);
    if(msg.error)p.reject(Error(p.method+': '+msg.error.message));
    else p.resolve(msg.result);
   }else if(msg.sessionId===sessionId&&msg.method==='Page.lifecycleEvent'&&msg.params.name==='load'){
    loaded.add(msg.params.loaderId);
   }
  }
 });
 function send(method,params={},session){
  if(failure)return Promise.reject(failure);
  return new Promise((resolve,reject)=>{
   const id=++nextId;
   const timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timed out: '+stderr))},30000);
   pending.set(id,{method,resolve,reject,timer});
   const packet={id,method,params};
   if(session)packet.sessionId=session;
   child.stdio[3].write(JSON.stringify(packet)+'\0',err=>{if(err)fail(err)});
  });
 }
 try{
  const {targetInfos}=await send('Target.getTargets');
  const targetId=targetInfos.find(t=>t.type==='page')?.targetId||(await send('Target.createTarget',{url:'about:blank'})).targetId;
  ({sessionId}=await send('Target.attachToTarget',{targetId,flatten:true}));
  // Exact viewport size, without the window frame that --window-size includes.
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false},sessionId);
  await send('Page.enable',{},sessionId);
  await send('Page.setLifecycleEventsEnabled',{enabled:true},sessionId);
  const navigation=await send('Page.navigate',{url:pathToFileURL(file).href},sessionId);
  assert(!navigation.errorText,navigation.errorText);
  assert(navigation.loaderId,'Missing navigation loader');
  const deadline=Date.now()+30000;
  while(!loaded.has(navigation.loaderId)){
   if(failure)throw failure;
   if(Date.now()>deadline)throw Error('Timed out waiting for the app to load: '+stderr);
   await new Promise(resolve=>setTimeout(resolve,25));
  }
  const measured=await send('Runtime.evaluate',{expression:testScript,awaitPromise:true,returnByValue:true},sessionId);
  if(measured.exceptionDetails)throw Error('Browser layout failure: '+(measured.exceptionDetails.exception?.description||measured.exceptionDetails.text));
  assert(Array.isArray(measured.result.value),'Browser did not return layout measurements');
  return measured.result.value;
 }finally{
  // Shut down the isolated browser before deleting its temporary profile.
  child.kill();
  let timer;
  await Promise.race([closed,new Promise(resolve=>{timer=setTimeout(()=>{child.kill('SIGKILL');resolve()},3000)})]);
  clearTimeout(timer);
 }
}
async function run(){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'conjulibre-layout-'));
 try{
 const file=path.join(dir,'index.html');
 fs.cpSync(web,dir,{recursive:true});
 let centeredChecks=0;
 for(const [w,h] of [[1280,800],[420,900],[390,720],[320,600],[320,530],[320,320]]){
  const measurements=await measureInChrome(file,path.join(dir,'profile-'+h),w,h);
  for(const {density,before,after} of measurements){
   const label=w+'x'+h+' '+density+' (viewport '+before.viewport+')';
   assert(Math.abs(before.cardTop-after.cardTop)<=1,label+': answer shifted the card '+JSON.stringify({before,after}));
   assert(Math.abs(before.cardHeight-after.cardHeight)<=1,label+': answer changed card height');
   const preferred=before.viewport<=650?Math.min(360,Math.max(300,.54*before.viewport)):Math.min(470,Math.max(360,.53*before.viewport));
   // The card gives way on short screens, so that the summary, ratings and undo fit below it.
   const expected=Math.min(preferred,Math.max(230,before.viewport-63-before.goalBottom-(before.viewport<=560?126:142)));
   assert(Math.abs(before.cardHeight-expected)<=1,label+': card size changed');
   assert(before.cardTop>=before.goalBottom-1,label+': goal overlaps flashcard');
   const available=(before.navTop-before.cardHeight)/2;
   if(available>=Math.max(before.goalBottom,before.controlsHeight)+2){
    assert(Math.abs(before.cardTop-(before.navTop-before.cardBottom))<=3,label+': card not centered '+JSON.stringify(before));
    centeredChecks++;
   }
   if(before.viewport>=530)assert(before.scrollHeight<=before.viewport+2&&after.scrollHeight<=after.viewport+2,label+': card screen should fit without scrolling');
   assert(after.ratingsBottom!==null&&after.ratingsBottom+after.navHeight<=after.scrollHeight+2,label+': rating controls inaccessible');
   console.log('PASS:',label, 'card margins',before.cardTop.toFixed(1),(before.navTop-before.cardBottom).toFixed(1));
  }
 }
 assert(centeredChecks>=2,'No sufficiently tall viewport tested centering');
}finally{fs.rmSync(dir,{recursive:true,force:true})}
}
run().catch(error=>{console.error(error);process.exitCode=1});
