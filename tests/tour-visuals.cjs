// SPDX-License-Identifier: GPL-3.0-only
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const root=path.join(__dirname,'..'),{source:html,read}=require('../scripts/lib/web-source.cjs');
const check=spawnSync(process.execPath,[path.join(root,'scripts/update-tour-previews.cjs'),'--check'],{encoding:'utf8'});
assert.equal(check.status,0,check.stderr||check.stdout);
const images=JSON.parse(require('node:vm').runInNewContext(read('data/tour-images.js')+'\nJSON.stringify(TOUR_IMAGES)'));
assert.deepEqual(images.map(x=>x.page),['study','verbs','reference','settings']);
assert.equal(new Set(images.map(x=>x.src)).size,4);
assert(images.every(x=>x.src==='./assets/tour/'+x.page+'.png'&&x.alt));
assert(html.includes('<img class="tour-preview" id="tourPreview"'));
assert(!html.includes('function renderTourPreview('));
assert(!html.includes('const TOUR_SCREENS='));
const themes=JSON.parse(html.match(/const THEMES=(\[.*?\]);/)[1]).filter(t=>t.id!=='system');
const l=color=>{let v=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);return v[0]*.2126+v[1]*.7152+v[2]*.0722};
for(const t of themes){
 const rule=html.match(new RegExp(':root\\[data-theme="'+t.id+'"\\]\\{([^}]+)\\}'));
 assert(rule,'Missing theme '+t.id);
 const g=rule[1].match(/--brand-gradient:linear-gradient\(([^)]+)\)/);
 assert(g,'Missing gradient '+t.id);
 const bg=rule[1].match(/--bg:(#[0-9a-f]{6})/i)[1];
 for(const c of g[1].match(/#[0-9a-f]{6}/ig)){const ratio=(Math.max(l(c),l(bg))+.05)/(Math.min(l(c),l(bg))+.05);assert(ratio>=4.5,t.id+' title stop contrast '+ratio)}
}
assert(html.includes('linear-gradient(115deg,#ffb777,#ff91cc 48%,#8d8cff)'));
assert(html.includes('@media (forced-colors:active)'));
console.log('PASS: four local offline screenshots; theme wordmark gradients and colour-stop contrast checked.');
