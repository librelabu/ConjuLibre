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
console.log('PASS: custom colours, short hex codes, contrast repair on 400 random palettes, theme switching, persistence and rejection of invalid saved colours.');
