// SPDX-License-Identifier: GPL-3.0-only
const assert=require('node:assert/strict');
const {scripts,read}=require('../scripts/lib/web-source.cjs');
const {boot,profile}=require('./helpers/screens.cjs');
const app=boot({scripts,read,saved:profile()}),run=app.run,root=app.node('root');
const theme=()=>app.read('state.settings.customTheme');
run("page='settings';renderSettings()");assert(app.node('main').innerHTML.includes("setAppearance('theme','custom')"));assert(!app.node('main').innerHTML.includes('id="customTheme"'));
// Choosing Custom starts from readable colours, applies them and opens the editor.
run("setAppearance('theme','custom')");assert.equal(root.dataset.theme,'custom');assert(app.node('main').innerHTML.includes('id="customTheme"'));
assert(run('customContrastOK(state.settings.customTheme)'));assert.equal(root.style['--bg'],theme().bg);assert.equal(root.style['color-scheme'],'light');
// Hex codes may be short or lack #; anything else is ignored.
run("setCustomColor('ui','#ABC')");assert.equal(theme().ui,'#aabbcc');run("setCustomColor('ui','2255aa')");assert.equal(theme().ui,'#2255aa');
for(const bad of ['red','#12345','url(x)','#1234567','"><img>',''])run(`setCustomColor('ui',${JSON.stringify(bad)})`);assert.equal(theme().ui,'#2255aa');
run("setCustomColor('constructor','#000000')");assert.deepEqual(Object.keys(theme()),app.read('CUSTOM_COLORS'));
// Poor contrast warns; one tap repairs it, even for unhelpful combinations.
run("setCustomColor('ink',state.settings.customTheme.paper)");assert.equal(app.node('customContrast').hidden,false);
run('improveCustomContrast()');assert.equal(app.node('customContrast').hidden,true);
let seed=5;const hex=()=>'#'+[0,0,0].map(()=>((seed=seed*16807%2147483647)%256).toString(16).padStart(2,'0')).join('');
for(let i=0;i<400;i++){
 const t=Object.fromEntries(app.read('CUSTOM_COLORS').map(k=>[k,hex()]));
 run(`saveCustomTheme(${JSON.stringify(t)});improveCustomContrast()`);assert(run('customContrastOK(state.settings.customTheme)'),JSON.stringify(t));
 assert(run("lowestContrast(customTokens(state.settings.customTheme).vars['--sub'],state.settings.customTheme)>=4.5"),'Secondary text: '+JSON.stringify(t));
 assert(run("contrast(state.settings.customTheme.ui,customTokens(state.settings.customTheme).vars['--primary-ink'])>=4.5"),'Button text: '+JSON.stringify(t));
}
// Other themes remove every custom property; the colours are remembered.
const mine=theme();run("setAppearance('theme','nord')");assert.equal(root.dataset.theme,'nord');assert(!Object.keys(root.style).some(k=>k.startsWith('--')||k==='color-scheme'));
run("setAppearance('theme','custom')");assert.deepEqual(theme(),mine);
// Saved, restored and validated.
const saved=JSON.parse(app.memory['conjulibre-es-v1']),again=boot({scripts,read,saved});assert.equal(again.node('root').dataset.theme,'custom');assert.equal(again.node('root').style['--ui'],mine.ui);
saved.settings.customTheme.ui='red;}body{display:none';const broken=boot({scripts,read,saved});assert.equal(broken.run('state.settings.customTheme'),null);assert.equal(broken.run('state.settings.theme'),'system');
assert.equal(boot({scripts,read,saved:profile()}).run('state.settings.customTheme'),null);
// Retired themes keep their colours as the custom theme, without replacing colours already chosen.
for(const id of Object.keys(app.read('RETIRED_THEMES'))){
 const old=profile();old.settings={...old.settings,theme:id};delete old.settings.customTheme;
 const moved=boot({scripts,read,saved:old});assert.equal(moved.run('state.settings.theme'),'custom');assert.deepEqual(moved.read('state.settings.customTheme'),app.read('RETIRED_THEMES')[id]);
 old.settings.customTheme=mine;assert.deepEqual(boot({scripts,read,saved:old}).read('state.settings.customTheme'),mine);
}
// Built-in themes: at most twelve choices with System and Custom, readable everywhere, and clearly different from each other.
const css=read('styles.css'),builtIn=app.read('THEMES').filter(t=>t.id!=='system');assert(app.read('THEMES').length+1<=12);
const tokens=builtIn.map(t=>{const rule=css.match(new RegExp(':root\\[data-theme="'+t.id+'"\\]\\{([^}]+)\\}'))[1];const v=Object.fromEntries([...rule.matchAll(/--([a-z-]+):(#[0-9a-f]{3,6})/g)].map(m=>[m[1],m[2].length===4?'#'+[...m[2].slice(1)].map(c=>c+c).join(''):m[2]]));
 assert.deepEqual(t.colors,[v.bg,v.paper,v.ui,v.accent,v.green],t.id+' preview');return {id:t.id,...v}});
const ratio=(a,b)=>run(`contrast('${a}','${b}')`);
for(const t of tokens){
 for(const [fg,...on] of [['ink','bg','paper','selected'],['sub','bg','paper'],['ui','bg','paper','selected'],['accent','paper'],['green','paper','greenbg'],['red','paper','redbg'],['primary-ink','ui']])for(const b of on)assert(ratio(t[fg],t[b])>=4.5,`${t.id}: ${fg} on ${b} is ${ratio(t[fg],t[b]).toFixed(2)}`);
 if(t.id==='high-contrast')for(const k of ['ink','sub','ui','accent','green','red'])assert(ratio(t[k],t.paper)>=7,k);
}
const lab=h=>{const [r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4),f=x=>x>.008856?Math.cbrt(x):7.787*x+16/116,[x,y,z]=[f((.4124*r+.3576*g+.1805*b)/.9505),f(.2126*r+.7152*g+.0722*b),f((.0193*r+.1192*g+.9505*b)/1.089)];return [116*y-16,500*(x-y),200*(y-z)]};
const apart=(a,b)=>Math.hypot(...lab(a).map((v,i)=>v-lab(b)[i]));
for(const [i,a] of tokens.entries())for(const b of tokens.slice(i+1)){const d=apart(a.bg,b.bg)+apart(a.paper,b.paper)+apart(a.ui,b.ui);assert(d>=35,`${a.id} and ${b.id} look alike (${d.toFixed(0)})`)}
console.log('PASS: custom colours, short hex codes, contrast repair on 400 random palettes, theme switching, persistence and rejection of invalid saved colours.');
