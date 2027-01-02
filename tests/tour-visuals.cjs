// SPDX-License-Identifier: GPL-3.0-only
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const root=path.join(__dirname,'..'),{source:html,read}=require('../scripts/lib/web-source.cjs');
const check=spawnSync(process.execPath,[path.join(root,'scripts/update-tour-previews.cjs'),'--check'],{encoding:'utf8'});
assert.equal(check.status,0,check.stderr||check.stdout);
const images=JSON.parse(require('node:vm').runInNewContext(read('data/tour-images.js')+'\nJSON.stringify(TOUR_IMAGES)'));
const studies=['es','it','fr'],pages=['study','verbs','reference','settings'];
assert.deepEqual(images.map(x=>x.src),studies.flatMap(s=>pages.map(p=>'./assets/tour/'+s+'/'+p+'.png')));
assert.equal(new Set(images.map(x=>fs.readFileSync(path.join(root,'web',x.src)).toString('base64'))).size,images.length);
// The guide shows the language being studied, and every picture is described.
const {boot}=require('./helpers/screens.cjs'),{scripts}=require('../scripts/lib/web-source.cjs');
for(const studyLanguage of studies){
 const app=boot({scripts,read,saved:{studyLanguage}});app.run('startTour()');
 for(const page of pages){const tour=app.node('tour').innerHTML;assert(tour.includes('src="./assets/tour/'+studyLanguage+'/'+page+'.png"'),studyLanguage+' '+page);assert.match(tour,/id="tourPreview"[^>]* alt="[^"]{12,}"/);app.run('advanceTour()')}
}
assert(html.includes('<img class="tour-preview" id="tourPreview"'));
assert(!html.includes('function renderTourPreview('));
assert(!html.includes('const TOUR_SCREENS='));
// First launch asks what to study, then goes on in that language. It never returns, in any language, and a replay does not ask.
const session={},start=saved=>{
 const app=boot({scripts,read,saved,inject:`globalThis.sessionStorage={getItem:k=>globalThis.tabStore[k]??null,setItem:(k,v)=>{globalThis.tabStore[k]=v},removeItem:k=>{delete globalThis.tabStore[k]}};globalThis.tabStore=${JSON.stringify(session)};location.reload=()=>{}`});
 const stored=()=>JSON.parse(app.memory['conjulibre-es-v1']),sync=()=>{for(const k in session)delete session[k];Object.assign(session,app.read('tabStore'))};sync();
 return {app,stored,choose:id=>{app.run(`chooseTourLanguage('${id}')`);sync();return start(stored())}};
};
const asks=({app})=>app.run('tourActive')&&app.node('tour').innerHTML.includes('tourChoice');
let first=start();assert(asks(first));
for(const id of ['it','fr']){first=first.choose(id);assert.equal(first.app.run('STUDY_LANG'),id);assert(asks(first),id)}
first.app.run('finishTour();startTour()');assert(!asks(first));first.app.run('finishTour()');
for(const studyLanguage of studies)assert.equal(start({...first.stored(),studyLanguage}).app.run('tourActive'),false,studyLanguage);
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
console.log('PASS: four local offline screenshots for each studied language; theme wordmark gradients and colour-stop contrast checked.');
