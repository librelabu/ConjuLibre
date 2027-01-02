// SPDX-License-Identifier: GPL-3.0-only
// Capture the real app in a fresh, isolated Chromium profile. No user data,
// external services, or additional runtime dependencies are involved.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawn,spawnSync}=require('node:child_process'),{pathToFileURL}=require('node:url');
const assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.join(__dirname,'..'),web=path.join(root,'web'),file=path.join(web,'index.html');
const html=fs.readFileSync(file,'utf8'),metadata=path.join(web,'data/tour-images.js');
// One set of pictures for each studied language, with a verb of that language.
const studies={
 es:{card:'tener|pret',person:1,search:'quedar'},
 it:{card:'venire|pres',person:1,search:'prendere'},
 fr:{card:'venir|pres',person:1,search:'trouver'}
};
const pages=[
 {page:'study',setup:({card,person})=>`state.daily.count=12;state.settings.tenses=['${card.split('|')[1]}'];rebuild();card={...pairs.find(p=>p.key==='${card}'),person:${person}};revealed=true;renderRoute({page:'study',studyView:'card'});`,required:['.study-selector','.focus-ratings']},
 {page:'verbs',setup:({search})=>`query='${search}';renderRoute({page:'verbs'});`,required:['#verbSearch','#verbrows']},
 {page:'reference',setup:()=>"renderRoute({page:'reference'});",required:['.ref-icon']},
 {page:'settings',setup:()=>"renderRoute({page:'settings'});document.querySelectorAll('main details').forEach(e=>e.open=false);",required:['.launch-choice','.goaloptions']}
];
const scenes=Object.entries(studies).flatMap(([study,sample])=>pages.map(p=>({...p,study,name:study+'/'+p.page,setup:p.setup(sample)})));
function validatePNG(bytes){
 assert(bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),'Invalid PNG signature');
 assert.equal(bytes.toString('ascii',12,16),'IHDR');
 assert(bytes.readUInt32BE(16)>=300&&bytes.readUInt32BE(20)>=500,'Screenshot resolution too small');
 assert.equal(bytes.toString('ascii',bytes.length-8,bytes.length-4),'IEND','Incomplete PNG');
}
function validate(images,base=web){
 assert.deepEqual(images.map(x=>x.study+'/'+x.page),scenes.map(x=>x.name));
 for(const image of images){assert(['current','legacy'].includes(image.source));assert.equal(image.src,'./assets/tour/'+image.study+'/'+image.page+'.png');validatePNG(fs.readFileSync(path.join(base,image.src)))}
}
const previous=JSON.parse(vm.runInNewContext(fs.readFileSync(metadata,'utf8')+'\nJSON.stringify(TOUR_IMAGES)'));
if(process.argv.includes('--check')||process.argv.includes('--require-current')){
 validate(previous);
 if(process.argv.includes('--require-current'))assert(previous.every(x=>x.source==='current'),'Refresh the guide screenshots before release.');
 console.log('PASS: '+scenes.length+' valid local PNG screenshots'+(previous.every(x=>x.source==='current')?' from the current app.':' (previous-release captures; refresh before release).'));
 process.exit(0);
}
const chrome=[process.env.CHROME_BIN,'chromium','google-chrome','chromium-browser'].filter(Boolean).find(bin=>spawnSync(bin,['--version'],{stdio:'ignore'}).status===0);
if(!chrome)throw Error('Install Chromium or set CHROME_BIN to a compatible browser. Existing images were not changed.');
(async()=>{
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'conjulibre-tour-'));
try{
 const captureRoot=path.join(dir,'web');fs.cpSync(web,captureRoot,{recursive:true});
 const capture=async scene=>{
  const captureFile=path.join(captureRoot,scene.study+'-'+scene.page+'.html'),shot=path.join(captureRoot,'assets/tour',scene.name+'.png');
  fs.mkdirSync(path.dirname(shot),{recursive:true});
  // The studied language is read while the app starts.
  const choice=`<script>localStorage.setItem('conjulibre-es-v1',JSON.stringify({studyLanguage:'${scene.study}'}))</script>`;
  const injection=`<script>
   try{
    if(STUDY_LANG!=='${scene.study}')throw Error('Wrong study language');
    if(tourActive)finishTour();
    state.settings.theme='vice';state.settings.density='compact';state.settings.motion=false;
    activeSet='verbs';applyAppearance();
    ${scene.setup}
    if(!${JSON.stringify(scene.required)}.every(s=>document.querySelector(s)))throw Error('Missing capture UI');
    document.activeElement?.blur();window.scrollTo(0,0);
    document.documentElement.dataset.tourCapture='ready';
   }catch(e){document.documentElement.dataset.tourCapture='failed';document.body.textContent=e.message}
   </script>`;
  // The actual modular entry point runs with a fresh browser profile.
  fs.writeFileSync(captureFile,html.replace('<head>','<head>'+choice).replace('</body>',injection+'</body>'));
  const flags=['--headless','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--disable-gpu','--hide-scrollbars','--window-size=456,924','--force-device-scale-factor=1','--virtual-time-budget=3000','--user-agent=ConjuLibreAndroid/1.0'];
  const run=(mode,profile)=>new Promise((resolve,reject)=>{
   const child=spawn(chrome,[...flags,'--user-data-dir='+path.join(dir,profile),mode,pathToFileURL(captureFile).href],{timeout:45000}),out=[],err=[];
   child.stdout.on('data',d=>out.push(d));child.stderr.on('data',d=>err.push(d));child.on('error',reject);
   child.on('close',status=>resolve({status,stdout:Buffer.concat(out).toString(),stderr:Buffer.concat(err).toString()}));
  });
  const result=await run('--dump-dom','check-'+scene.name.replace('/','-'));
  assert.equal(result.status,0,result.stderr.slice(-800));
  assert(/<html\b[^>]*data-tour-capture="ready"/.test(result.stdout),'Failed to prepare '+scene.name+' capture');
  const picture=await run('--screenshot='+shot,'shot-'+scene.name.replace('/','-'));
  assert.equal(picture.status,0,picture.stderr.slice(-800));
  const src='./assets/tour/'+scene.name+'.png';
  validatePNG(fs.readFileSync(shot));
  console.log('Captured '+scene.name);
  return {study:scene.study,page:scene.page,source:'current',src};
 };
 // A few browsers at a time; the pictures keep their order.
 const images=[],waiting=[...scenes.entries()];
 const results=await Promise.allSettled(Array.from({length:Math.min(4,os.availableParallelism())},async()=>{for(let next;next=waiting.shift();)images[next[0]]=await capture(next[1])}));
 const failed=results.find(r=>r.status==='rejected');if(failed)throw failed.reason;
 validate(images,captureRoot);
 for(const image of images){fs.mkdirSync(path.dirname(path.join(web,image.src)),{recursive:true});fs.copyFileSync(path.join(captureRoot,image.src),path.join(web,image.src))}
 fs.writeFileSync(metadata,'// SPDX-License-Identifier: GPL-3.0-only\n// Generated metadata. Update using scripts/update-tour-previews.cjs.\nconst TOUR_IMAGES='+JSON.stringify(images,null,2)+';\n');
 const cache=spawnSync(process.execPath,[path.join(root,'scripts/update-web-cache.cjs')],{encoding:'utf8'});
 assert.equal(cache.status,0,cache.stderr||cache.stdout);
 console.log('Updated '+images.length+' offline screenshots and service-worker cache key.');

}finally{fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
