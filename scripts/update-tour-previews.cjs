// SPDX-License-Identifier: GPL-3.0-only
// Capture the real app in a fresh, isolated Chromium profile. No user data,
// external services, or additional runtime dependencies are involved.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawnSync}=require('node:child_process'),{pathToFileURL}=require('node:url');
const {createHash}=require('node:crypto'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),file=path.join(root,'web/index.html');
const html=fs.readFileSync(file,'utf8');
const marker=/\/\/ BEGIN GENERATED TOUR IMAGES \(scripts\/update-tour-previews\.cjs\)[\s\S]*?\/\/ END GENERATED TOUR IMAGES/;
const scenes=[
 {page:'study',alt:'Practice screen showing a study-set selector, a revealed conjugation card and recall ratings.',setup:"state.daily.count=12;state.settings.tenses=['pret'];rebuild();card={...pairs.find(p=>p.key==='tener|pret'),person:1};revealed=true;renderRoute({page:'study',studyView:'card'});",required:['.study-selector','.focus-ratings']},
 {page:'verbs',alt:'Verb library search results showing quedar and quedarse as separate study entries.',setup:"query='quedar';visible=8;renderRoute({page:'verbs'});",required:['#verbSearch','#verbrows']},
 {page:'reference',alt:'Reference screen with category icons and grammar topics.',setup:"renderRoute({page:'reference'});",required:['.ref-icon']},
 {page:'settings',alt:'Settings showing the launch study-set choice and daily study goal.',setup:"renderRoute({page:'settings'});document.querySelectorAll('main details').forEach(e=>e.open=false);",required:['.launch-choice','.goaloptions']}
];
function validatePNG(src){
 assert(/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(src),'Invalid embedded image');
 const bytes=Buffer.from(src.slice('data:image/png;base64,'.length),'base64');
 assert(bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),'Invalid PNG signature');
 assert.equal(bytes.toString('ascii',12,16),'IHDR');
 assert(bytes.readUInt32BE(16)>=300&&bytes.readUInt32BE(20)>=500,'Screenshot resolution too small');
 assert.equal(bytes.toString('ascii',bytes.length-8,bytes.length-4),'IEND','Incomplete PNG');
}
function validate(images){
 assert.deepEqual(images.map(x=>x.page),scenes.map(x=>x.page));
 for(const image of images){assert(image.alt.length>12);assert(['current','legacy'].includes(image.source));validatePNG(image.src)}
}
const previous=JSON.parse(html.match(/const TOUR_IMAGES=(\[.*\]);\n/)[1]);
validate(previous);
if(process.argv.includes('--check')||process.argv.includes('--require-current')){
 if(process.argv.includes('--require-current'))assert(previous.every(x=>x.source==='current'),'Refresh the guide screenshots before release.');
 console.log('PASS: four valid embedded PNG screenshots'+(previous.every(x=>x.source==='current')?' from the current app.':' (previous-release captures; refresh before release).'));
 process.exit(0);
}
const chrome=[process.env.CHROME_BIN,'chromium','google-chrome','chromium-browser'].filter(Boolean).find(bin=>spawnSync(bin,['--version'],{stdio:'ignore'}).status===0);
if(!chrome)throw Error('Install Chromium or set CHROME_BIN to a compatible browser. Existing images were not changed.');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'conjulibre-tour-'));
try{
 const images=[];
 for(const scene of scenes){
  const captureFile=path.join(dir,scene.page+'.html'),shot=path.join(dir,scene.page+'.png');
  const injection=`<script>
   try{
    if(tourActive)finishTour();
    state.settings.theme='vice';state.settings.density='compact';state.settings.motion=false;
    activeSet='verbs';applyAppearance();
    ${scene.setup}
    if(!${JSON.stringify(scene.required)}.every(s=>document.querySelector(s)))throw Error('Missing capture UI');
    document.activeElement?.blur();window.scrollTo(0,0);
    document.documentElement.dataset.tourCapture='ready';
   }catch(e){document.documentElement.dataset.tourCapture='failed';document.body.textContent=e.message}
   </script>`;
  // Strip the old screenshots from the temporary source to keep the capture
  // lightweight. The tour is closed synchronously before taking a screenshot.
  fs.writeFileSync(captureFile,html.replace(marker,'const TOUR_IMAGES='+JSON.stringify(previous.map(({src,...rest})=>({...rest,src:''})))+';').replace('</body>',injection+'</body>'));
  const flags=['--headless','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--disable-gpu','--hide-scrollbars','--window-size=456,924','--force-device-scale-factor=1','--virtual-time-budget=3000','--user-agent=ConjuLibreAndroid/1.0'];
  const run=(mode,profile)=>spawnSync(chrome,[...flags,'--user-data-dir='+path.join(dir,profile),mode,pathToFileURL(captureFile).href],{encoding:'utf8',timeout:45000,maxBuffer:12*1024*1024});
  const result=run('--dump-dom','check-'+scene.page);
  assert.equal(result.status,0,result.error?.message||result.stderr.slice(-800));
  assert(/<html\b[^>]*data-tour-capture="ready"/.test(result.stdout),'Failed to prepare '+scene.page+' capture');
  const capture=run('--screenshot='+shot,'shot-'+scene.page);
  assert.equal(capture.status,0,capture.error?.message||capture.stderr.slice(-800));
  const src='data:image/png;base64,'+fs.readFileSync(shot).toString('base64');
  validatePNG(src);
  images.push({page:scene.page,alt:scene.alt,source:'current',src});
  console.log('Captured '+scene.page);
 }
 validate(images);
 const block='// BEGIN GENERATED TOUR IMAGES (scripts/update-tour-previews.cjs)\nconst TOUR_IMAGES='+JSON.stringify(images)+';\n// END GENERATED TOUR IMAGES';
 assert(marker.test(html),'Missing image marker');
 const updated=html.replace(marker,()=>block);
 const swFile=path.join(root,'web/sw.js'),sw=fs.readFileSync(swFile,'utf8');
 assert(/const CACHE = 'conjulibre-[a-f0-9]+';/.test(sw),'Unexpected cache format');
 const cache=createHash('sha256').update(updated).digest('hex').slice(0,16);
 fs.writeFileSync(file,updated);
 fs.writeFileSync(swFile,sw.replace(/const CACHE = 'conjulibre-[a-f0-9]+';/,"const CACHE = 'conjulibre-"+cache+"';"));
 console.log('Updated four offline screenshots and service-worker cache key.');
}finally{fs.rmSync(dir,{recursive:true,force:true})}
