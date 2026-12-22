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
// Retired themes become a saved theme with the same name; the unsaved custom colours are untouched.
for(const id of Object.keys(app.read('RETIRED_THEMES'))){
 const old=profile();old.settings={...old.settings,theme:id,customTheme:mine};
 const moved=boot({scripts,read,saved:old});assert.equal(moved.run('state.settings.theme'),'my-1');assert.deepEqual(moved.read('state.settings.savedThemes'),[{id:'my-1',...app.read('RETIRED_THEMES')[id]}]);
 assert.deepEqual(moved.read('state.settings.customTheme'),mine);assert.equal(moved.node('root').dataset.theme,'custom');
}
// Save, edit, rename and delete named themes.
{
 const a=boot({scripts,read,saved:profile()}),names=()=>a.read('state.settings.savedThemes').map(t=>t.name),current=()=>a.run('state.settings.theme');
 a.run("page='settings';setAppearance('theme','custom');setCustomColor('ui','#2255aa');prompt=()=>'  <b>Blue</b> ';saveAsTheme()");
 assert.equal(current(),'my-1');assert.deepEqual(names(),['<b>Blue</b>']);assert(!a.node('main').innerHTML.includes('<b>Blue'));assert(a.node('main').innerHTML.includes('&lt;b&gt;Blue'));
 a.run("setCustomColor('ui','#aa2255')");assert.equal(a.run('savedTheme().ui'),'#aa2255');assert.equal(a.run('state.settings.customTheme.ui'),'#2255aa','Editing a saved theme leaves the draft alone');
 a.run("prompt=()=>'Berry';renameTheme();prompt=()=>null;renameTheme();setAppearance('theme','custom');saveAsTheme()");assert.deepEqual(names(),['Berry'],'Cancelling changes nothing');
 a.run("prompt=()=>'   ';saveAsTheme()");assert.deepEqual(names(),['Berry','My theme 2'],'An empty name uses the suggestion');
 a.run("confirm=()=>false;deleteTheme('my-2')");assert.equal(names().length,2);a.run("confirm=()=>true;deleteTheme('my-2')");assert.deepEqual(names(),['Berry']);assert.equal(current(),'system');
 // Built-in themes can be removed and restored, except System, Light, Dark and the Custom tile.
 for(const id of ['system','light','dark','custom','nope','constructor'])a.run(`deleteTheme('${id}')`);assert.deepEqual(a.read('state.settings.hiddenThemes'),[]);
 a.run("toggleManageThemes()");for(const id of ['system','light','dark','custom'])assert(!a.node('main').innerHTML.includes(`deleteTheme('${id}')`),id+' cannot be removed');assert(a.node('main').innerHTML.includes("deleteTheme('nord')"));
 a.run("setAppearance('theme','nord');deleteTheme('nord');deleteTheme('dracula')");assert.equal(current(),'system');assert(!a.node('main').innerHTML.includes("'nord'"));
 const kept=boot({scripts,read,saved:JSON.parse(a.memory['conjulibre-es-v1'])});assert.deepEqual(kept.read('state.settings.hiddenThemes'),['nord','dracula']);assert.equal(kept.read('state.settings.savedThemes').length,1);
 a.run('restoreDefaultThemes()');assert.deepEqual(a.read('state.settings.hiddenThemes'),[]);assert.deepEqual(names(),['Berry'],'Restoring keeps saved themes');assert(a.node('main').innerHTML.includes("'nord'"));
 a.run("prompt=()=>'x';for(let i=0;i<40;i++){setAppearance('theme','custom');saveAsTheme()}");assert.equal(names().length,30);
 const bad=JSON.parse(a.memory['conjulibre-es-v1']);bad.settings.theme="my-9');alert(1)//";bad.settings.hiddenThemes=['light','nope','nord','nord'];
 bad.settings.savedThemes=[null,5,{id:"my-1');alert(1)//",name:'x',...mine},{id:'my-3',name:'',...mine},{id:'my-4',name:'ok',...mine,bg:'red'},{id:'my-5',name:'n'.repeat(99),...mine},{id:'my-5',name:'twice',...mine}];
 const clean=boot({scripts,read,saved:bad});assert.deepEqual(clean.read('state.settings.savedThemes').map(t=>[t.id,t.name.length]),[['my-5',40]]);assert.deepEqual(clean.read('state.settings.hiddenThemes'),['nord']);assert.equal(clean.run('state.settings.theme'),'system');
}
// Whatever cannot be found becomes System, both in the settings and on screen.
for(const theme of ['nope','',null,undefined,5,{},'my-7','custom','constructor','__proto__']){
 const lost=profile();lost.settings={...lost.settings,theme};delete lost.settings.customTheme;
 const a=boot({scripts,read,saved:lost});assert.equal(a.run('state.settings.theme'),'system',String(theme));assert.equal(a.node('root').dataset.theme,a.run("mediaTheme.matches?'dark':'light'"));
 a.run("page='settings';renderSettings()");assert(a.node('main').innerHTML.includes(`aria-pressed="true" onclick="setAppearance('theme','system')"`));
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
