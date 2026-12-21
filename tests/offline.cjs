// SPDX-License-Identifier: GPL-3.0-only
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const {spawnSync}=require('node:child_process');
const {web:dir,index,scripts}=require('../scripts/lib/web-source.cjs'),code=fs.readFileSync(path.join(dir,'sw.js'),'utf8');
const verify=spawnSync(process.execPath,[path.join(__dirname,'../scripts/update-web-cache.cjs'),'--check'],{encoding:'utf8'});assert.equal(verify.status,0,verify.stderr||verify.stdout);
const ROOT='https://conjulibre.example.test/',storage=new Map(),listeners={};let offline=false,claimed=false,skipped=false,failAsset=null;
const registration={scope:ROOT,active:null};
const cacheAPI={open:async k=>{if(!storage.has(k))storage.set(k,new Map());let map=storage.get(k);return {put:async(k,v)=>map.set(k,v.clone()),match:async k=>map.get(k)?.clone()}},keys:async()=>[...storage.keys()],delete:async k=>storage.delete(k)};
function mime(name){return name.endsWith('.png')?'image/png':name.endsWith('.webmanifest')?'application/manifest+json':name.endsWith('.js')?'text/javascript':name.endsWith('.css')?'text/css':name.endsWith('.woff')?'font/woff':'text/html'}
async function fetchStub(request){
 if(offline)throw Error('offline');const u=typeof request==='string'?request:request.url,name=new URL(u).pathname.slice(1)||'index.html',file=path.resolve(dir,name);
 if(name===failAsset||!file.startsWith(dir+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return new Response('not found',{status:404});
 return new Response(fs.readFileSync(file),{headers:{'content-type':mime(name)}});
}
const context=vm.createContext({self:{registration,addEventListener:(k,f)=>listeners[k]=f,skipWaiting:async()=>{skipped=true},clients:{claim:async()=>{claimed=true}}},caches:cacheAPI,fetch:fetchStub,URL,Response});
vm.runInContext(code,context);
const assets=JSON.parse(vm.runInContext('JSON.stringify(ASSETS)',context)),cache=vm.runInContext('CACHE',context);
async function dispatch(name,request){let promise;listeners[name]({request,waitUntil:p=>promise=p,respondWith:p=>promise=p});return promise}
(async()=>{
 // An incomplete modular update must not erase the working previous version.
 await cacheAPI.open('conjulibre-previous');registration.active={};failAsset=scripts.at(-1);
 await assert.rejects(dispatch('install'));assert(!storage.has(cache));assert(storage.has('conjulibre-previous'));assert(!skipped);
 failAsset=null;await dispatch('install');assert(!skipped,'Updates must wait until old clients close');assert(storage.has('conjulibre-previous'));
 await dispatch('activate');assert(claimed);assert(!storage.has('conjulibre-previous'));
 // A first install can take control immediately, as before.
 registration.active=null;await dispatch('install');assert(skipped);
 offline=true;
 const response=await dispatch('fetch',{method:'GET',mode:'navigate',url:ROOT});assert.equal(await response.text(),index);
 for(const asset of assets.slice(1)){
  const r=await dispatch('fetch',{method:'GET',url:new URL(asset,ROOT).href});
  assert(r?.ok,asset);assert(Buffer.from(await r.arrayBuffer()).equals(fs.readFileSync(path.join(dir,asset))),asset+' contents differ');
 }
 for(const script of scripts)assert(assets.includes('./'+script));
 assert(assets.includes('./styles.css'));assert(assets.includes('./assets/fonts/nunito-400.woff'));assert(assets.includes('./assets/tour/settings.png'));
 assert.equal(await dispatch('fetch',{method:'GET',url:ROOT+'auth/login',mode:'navigate'}),undefined);
 assert.equal(await dispatch('fetch',{method:'GET',url:'https://example.com/tracker.js'}),undefined);
 console.log('PASS: offline install, all modular assets cached byte-for-byte, safe upgrade/failure handling and no external/auth interception');
})().catch(err=>{console.error(err);process.exit(1)});
