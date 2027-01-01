// SPDX-License-Identifier: GPL-3.0-only
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {web,index,scripts,read}=require('../scripts/lib/web-source.cjs');
const {buildStandalone}=require('../scripts/build-standalone.cjs');
assert(!/<style>|<script>/.test(index),'Production entry point must not embed application code');
const gradle=fs.readFileSync(path.resolve(web,'../app/build.gradle'),'utf8');
assert.equal(read('js/state-and-review.js').match(/const APP_VERSION='([^']+)'/)[1],gradle.match(/versionName '([^']+)'/)[1]);
assert.equal(new Set(scripts).size,scripts.length);assert.equal(scripts.at(-1),'js/startup.js');
for(const name of scripts){assert(fs.existsSync(path.join(web,name)),name);new vm.Script(read(name),{filename:name});}
const html=buildStandalone(),embedded=[...html.matchAll(/<script>\n([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert.equal(embedded.length,scripts.length);
for(let i=0;i<scripts.length;i++){
 const name=scripts[i];
 if(name==='js/app-icon.js')assert.equal(embedded[i].replace(/data:image\/png;base64,[^"]+/g,''),read(name).replace(/\.\/icon[^"']*-192\.png(?=")/g,''),name);
 else if(name!=='data/tour-images.js')assert.equal(embedded[i],read(name),name);
 else {
  const local=JSON.parse(vm.runInNewContext(read(name)+'\nJSON.stringify(TOUR_IMAGES)'));
  const portable=JSON.parse(vm.runInNewContext(embedded[i]+'\nJSON.stringify(TOUR_IMAGES)'));
  assert.equal(local.length,portable.length);
  for(let j=0;j<local.length;j++){
   assert.deepEqual({...portable[j],src:local[j].src},local[j]);
   assert(portable[j].src.startsWith('data:image/png;base64,'));
   assert(Buffer.from(portable[j].src.split(',')[1],'base64').equals(fs.readFileSync(path.join(web,local[j].src))));
  }
 }
}
for(const weight of [400,700]){
 const raw=fs.readFileSync(path.join(web,'assets/fonts/nunito-'+weight+'.woff'));
 assert.equal(raw.subarray(0,4).toString(),'wOFF');
 assert(html.includes('data:font/woff;base64,'+raw.toString('base64')));
}
assert(html.includes('data-conjulibre-pwa="1.0"'));
assert(!/<script src=|href="\.\/|url\(\.\//.test(html));
console.log('PASS: independent production scripts, portable HTML uses identical app logic and byte-identical local fonts and screenshots');
