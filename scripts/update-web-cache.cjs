// SPDX-License-Identifier: GPL-3.0-only
// Synchronize the explicit first-install offline allowlist and content-derived cache key.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto'),assert=require('node:assert/strict');
const root=path.join(__dirname,'../web'),worker=path.join(root,'sw.js');
function files(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(d=>d.isDirectory()?files(path.join(dir,d.name)):[path.join(dir,d.name)]);}
const names=files(root).map(p=>path.relative(root,p).split(path.sep).join('/')).filter(p=>p!=='sw.js'&&p!=='index.html').sort();
assert(names.every(n=>/^[\w./-]+$/.test(n)&&!n.split('/').some(s=>s.startsWith('.'))),'Unexpected web asset path');
const current=fs.readFileSync(worker,'utf8');
const cachePattern=/const CACHE = 'conjulibre-[a-f0-9]+';/,assetsPattern=/const ASSETS = \[[\s\S]*?\];/;
assert(cachePattern.test(current)&&assetsPattern.test(current),'Unexpected worker declaration');
const body=current.replace(assetsPattern,'const ASSETS = '+JSON.stringify(['./',...names.map(n=>'./'+n)],null,2)+';').replace(cachePattern,"const CACHE = 'conjulibre-0000000000000000';");
const digest=createHash('sha256');
for(const name of ['index.html',...names].sort()){
 digest.update(name+'\0');digest.update(createHash('sha256').update(fs.readFileSync(path.join(root,name))).digest());
}
digest.update(body);
const next=body.replace(cachePattern,"const CACHE = 'conjulibre-"+digest.digest('hex').slice(0,16)+"';");
if(process.argv.includes('--check')){assert.equal(current,next,'Run node scripts/update-web-cache.cjs after changing bundled web files.');}
else if(current!==next)fs.writeFileSync(worker,next);
console.log('PASS: offline cache lists '+(names.length+1)+' bundled resources and matches their contents.');
