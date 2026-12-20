// SPDX-License-Identifier: GPL-3.0-only
// Exercise actual CSS layout using an installed Chrome/Chromium, with no npm dependencies.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawnSync}=require('node:child_process'),assert=require('node:assert/strict');
const chrome=[process.env.CHROME_BIN,'google-chrome','chromium','chromium-browser'].filter(Boolean).find(bin=>spawnSync(bin,['--version'],{stdio:'ignore'}).status===0);
if(!chrome){
 if(process.env.GITHUB_ACTIONS==='true')throw Error('A Chromium browser is required for the CI layout test');
 console.log('SKIP: browser layout test (Chrome/Chromium not installed)');process.exit(0);
}
const original=fs.readFileSync(path.join(__dirname,'../web/index.html'),'utf8');
const testScript=`<script>
(function(){
 try{
  state.settings.motion=false;state.settings.theme='dark';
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
  document.body.innerHTML='';
  const pre=document.createElement('pre');pre.id='layout-result';pre.textContent=JSON.stringify(result);document.body.appendChild(pre);
 }catch(e){document.body.textContent='LAYOUT_FAILURE:'+e.message;}
})();
</script>`;
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'conjulibre-layout-'));
try{
 const file=path.join(dir,'index.html');
 fs.writeFileSync(file,original.replace('</body>',testScript+'</body>'));
 let centeredChecks=0;
 for(const [w,h] of [[420,900],[390,720],[320,520]]){
  const res=spawnSync(chrome,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking',
   '--no-first-run','--disable-gpu','--window-size='+w+','+h,'--user-data-dir='+path.join(dir,'profile-'+h),
   '--virtual-time-budget=2000','--dump-dom','file://'+file],{encoding:'utf8',timeout:45000,maxBuffer:4*1024*1024});
  assert.equal(res.status,0,res.error?.message||res.stderr.slice(-1000));
  const match=res.stdout.match(/<pre id="layout-result">(.*?)<\/pre>/s);
  assert(match,'Missing layout result: '+res.stdout.slice(-600));
  for(const {density,before,after} of JSON.parse(match[1])){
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
