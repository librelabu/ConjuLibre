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
const original=fs.readFileSync(path.join(__dirname,'../web/index.html'),'utf8');
const testScript=`(async function(){
  await document.fonts.ready;
  if(!tourActive)startTour();
  for(let i=0;i<4;i++){
    const preview=document.getElementById('tourPreview');
    if(!preview||preview.tagName!=='IMG'||!preview.src.startsWith('data:image/png;base64,')||!preview.alt)throw Error('Missing tour image '+i);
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
  activeSet='grammar:connectors';studyView='card';page='study';renderStudy();
  if(!document.querySelector('.generic-card')||!document.querySelector('.study-selector'))throw Error('Generic flashcard or selector missing');
  if(document.querySelector('.generic-card .solution-word'))throw Error('Generic answer visible before reveal');
  const genericRect=rect('.generic-card');flipGeneric();
  if(!document.querySelector('.generic-card .solution-word')||!document.querySelector('.focus-ratings'))throw Error('Generic card reveal failed');
  if(Math.abs(rect('.generic-card').height-genericRect.height)>1)throw Error('Generic reveal changed card size');
  studyView='hub';renderStudy();
  if(!document.querySelector('.study-directory-row')||main.scrollWidth>main.clientWidth+1)throw Error('Study directory overflows');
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
 fs.writeFileSync(file,original);
 let centeredChecks=0;
 for(const [w,h] of [[420,900],[390,720],[320,520]]){
  const measurements=await measureInChrome(file,path.join(dir,'profile-'+h),w,h);
  for(const {density,before,after} of measurements){
   const label=w+'x'+h+' '+density+' (viewport '+before.viewport+')';
   assert(Math.abs(before.cardTop-after.cardTop)<=1,label+': answer shifted the card '+JSON.stringify({before,after}));
   assert(Math.abs(before.cardHeight-after.cardHeight)<=1,label+': answer changed card height');
   const expected=before.viewport<=650?Math.min(360,Math.max(300,.54*before.viewport)):Math.min(470,Math.max(360,.53*before.viewport));
   assert(Math.abs(before.cardHeight-expected)<=1,label+': card size changed');
   assert(before.cardTop>=before.goalBottom-1,label+': goal overlaps flashcard');
   const available=(before.navTop-before.cardHeight)/2;
   if(available>=Math.max(before.goalBottom,before.controlsHeight)+2){
    assert(Math.abs(before.cardTop-(before.navTop-before.cardBottom))<=3,label+': card not centered '+JSON.stringify(before));
    centeredChecks++;
   }
   assert(after.ratingsBottom!==null&&after.ratingsBottom+after.navHeight<=after.scrollHeight+2,label+': rating controls inaccessible');
   console.log('PASS:',label, 'card margins',before.cardTop.toFixed(1),(before.navTop-before.cardBottom).toFixed(1));
  }
 }
 assert(centeredChecks>=2,'No sufficiently tall viewport tested centering');
}finally{fs.rmSync(dir,{recursive:true,force:true})}
}
run().catch(error=>{console.error(error);process.exitCode=1});
