// SPDX-License-Identifier: GPL-3.0-only
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const {source:html,runScripts}=require('../scripts/lib/web-source.cjs');
let nodes={},memory={};
function node(id){return nodes[id]??={innerHTML:'',textContent:'',dataset:{},style:{},classList:{toggle(){}},focus(){},setAttribute(){}}}
const navs=['study','verbs','reference','history','settings'].map(page=>({dataset:{page},setAttribute(){}}));
const c=vm.createContext({console,localStorage:{getItem:k=>memory[k]||null,setItem:(k,v)=>memory[k]=v},sessionStorage:{getItem:()=>null,setItem(){}},document:{body:node('body'),documentElement:node('root'),getElementById:node,querySelector:node,querySelectorAll:s=>s==='.nav button'?navs:[],addEventListener(){}},window:{matchMedia:()=>({matches:true,addEventListener(){}}),scrollTo(){},addEventListener(){}},getComputedStyle:()=>({getPropertyValue:()=>''}),setInterval(){},navigator:{userAgent:'test'},location:{protocol:'file:'},confirm:()=>true});
const run=s=>vm.runInContext(s,c);runScripts(c);
const main=node('main');
assert.equal(run('state.daily.count'),0);
assert.deepEqual(JSON.parse(run('JSON.stringify(state.settings.people.map(i=>P[i]))')),['yo','tú','él','ella','usted','nosotros','vosotros','ellos','ellas','ustedes']);
assert(run('pairs.every(p=>p.pp.every(i=>i!==6&&i!==8))'));
assert.deepEqual(JSON.parse(run('JSON.stringify(normalizePeople([6,8,5,7,9]))')),[5,7,9]);
run('state.settings.people=[6,8];normalizeState();rebuild();next()');
assert.deepEqual(JSON.parse(run('JSON.stringify(state.settings.people)')),[5,7]);
assert(run('pairs.every(p=>p.pp.every(i=>i===5||i===7))'));
run("state.settings.people=[...STUDY_PEOPLE];rebuild();next()");

run("state.daily.count=18;card={...pairs.find(x=>x.key==='tener|pret'),person:1};revealed=false;renderStudy()");
assert.equal(run('card.v'),'tener');assert.equal(run('card.t'),'pret');
assert.equal(run('state.daily.count'),18);
assert.equal((main.innerHTML.match(/class="goalfill"/g)||[]).length,1);
assert(main.innerHTML.includes('style="width:36%"'));
assert(!main.innerHTML.includes('goal-segment'));
assert(run("goalBarHTML(0,50,'Test')").includes('width:0%'));
assert(run("goalBarHTML(75,50,'Test')").includes('width:100%'));
assert(run("goalBarHTML(75,50,'Test')").includes('aria-valuenow="50"'));
assert(run("goalBarHTML(75,50,'Test')").includes('75 of 50 cards reviewed today'));
assert.equal((main.innerHTML.match(/class="study-selector"/g)||[]).length,1);
assert(main.innerHTML.indexOf('role="progressbar"')<main.innerHTML.indexOf('class="goalcount"'));
assert(main.innerHTML.indexOf('class="goalcount"')<main.innerHTML.indexOf('class="focus-shell"'));

assert(main.innerHTML.includes('tener')&&main.innerHTML.includes('to have')&&main.innerHTML.includes('Preterite')&&main.innerHTML.includes('tú'));
assert(main.innerHTML.indexOf('focus-verb')<main.innerHTML.indexOf('focus-english')&&main.innerHTML.indexOf('focus-english')<main.innerHTML.indexOf('tense-label')&&main.innerHTML.indexOf('tense-label')<main.innerHTML.indexOf('focus-pronoun'));
assert(!main.innerHTML.includes('solution-word')&&!main.innerHTML.includes('focus-ratings'));
assert.equal(main.dataset.hasCard,'true');
assert(!main.innerHTML.includes('focus-ratings'));assert(main.innerHTML.includes('class="card-summary"'));
assert(main.innerHTML.indexOf('class="focus-shell"')<main.innerHTML.indexOf('class="focus-controls"'));

// A prompt preference changes visibility/accessible text without changing the card or ranking.
let keyBefore=run('card.key'),historyBefore=run('JSON.stringify(state.history)');
const label=()=>main.innerHTML.match(/id="flashcard"[^>]*aria-label="([^"]*)"/)[1];
run("setConjugationPrompt('english')");
assert(main.innerHTML.includes('focus-english-only')&&main.innerHTML.includes('to have'));
assert(!main.innerHTML.includes('class="focus-verb" lang="es">tener'));
assert(!label().includes('tener')&&label().includes('to have'));
assert.equal(run('card.key'),keyBefore);assert.equal(run('state.daily.count'),18);
assert.equal(JSON.parse(memory['conjulibre-es-v1']).settings.verbPrompt,'english');
run('flip()');assert(main.innerHTML.includes('lang="es">tener</div>')&&main.innerHTML.includes('to have')&&label().includes('tuviste'));
run('flip()');assert(!main.innerHTML.includes('class="focus-verb" lang="es">tener'));
run("setConjugationPrompt('spanish')");
assert(main.innerHTML.includes('class="focus-verb" lang="es">tener'));
assert(!main.innerHTML.includes('class="focus-english"')&&!label().includes('to have'));
run('flip()');assert(main.innerHTML.includes('class="focus-english" lang="en">to have'));
run('flip()');
run("setConjugationPrompt('bad')");assert.equal(run('state.settings.verbPrompt'),'spanish');
run("state.settings.verbPrompt='invalid';normalizeState();renderStudy()");
assert.equal(run('state.settings.verbPrompt'),'both');
assert.equal(run('JSON.stringify(state.history)'),historyBefore);assert.equal(run('state.daily.count'),18);
assert.equal(run('card.key'),keyBefore);
run('rate(true)');assert.equal(run('state.daily.count'),18);
run('flip()');assert(main.innerHTML.includes('solution-word')&&main.innerHTML.replace(/<[^>]*>/g,'').includes('tuviste')&&main.innerHTML.includes('focus-ratings'));
assert(main.innerHTML.includes('</p><div class="focus-ratings">'));
assert.equal(main.dataset.hasCard,'true');

run('rate(true)');assert.equal(run('state.daily.count'),19);assert.equal(run("state.history['tener|pret'].known"),1);assert(!main.innerHTML.includes('focus-ratings'));
run("state.settings.tenses=STUDY_T.map(x=>x[0]);rebuild();");
for(const t of JSON.parse(run('JSON.stringify(STUDY_T.map(x=>x[0]))'))){run(`card={...pairs.find(x=>x.v==='tener'&&x.t==='${t}'),person:1};revealed=false;renderStudy()`);assert(main.innerHTML.includes(run(`TENSE_COLORS['${t}']`)));}
run("nav('verbs')");assert.equal(node('body').dataset.page,'verbs');run("openVerb('tener')");assert(main.innerHTML.includes('Non-finite forms'));
run("nav('settings')");assert(main.innerHTML.includes('goaloptions'));assert(main.innerHTML.includes('id="conjugationPrompt"')&&main.innerHTML.includes('English only')&&main.innerHTML.includes('Spanish only'));
assert(main.innerHTML.includes('Pronouns · 10 selected'));
assert(!main.innerHTML.includes("toggle('people',6,")&&!main.innerHTML.includes("toggle('people',8,"));
assert(main.innerHTML.includes("toggle('people',5,")&&main.innerHTML.includes("toggle('people',7,"));
assert(main.innerHTML.includes('Copy / paste backup (also works on Android)'));

assert(main.innerHTML.includes('Install &amp; offline use')&&main.innerHTML.includes('Add to Home Screen'));
run("navigator.userAgent='Android Chrome';renderSettings()");
assert(main.innerHTML.includes('Install &amp; offline use'));
run("navigator.userAgent='Mozilla/5.0 (Android) ConjuLibreAndroid/1.0';renderSettings()");
assert(!main.innerHTML.includes('Install &amp; offline use')&&!main.innerHTML.includes('Add to Home Screen')&&!main.innerHTML.includes('pwa-status'));
assert(main.innerHTML.includes('Export backup')&&main.innerHTML.includes('Import backup'));
assert(main.innerHTML.includes('Copy / paste backup</summary>')&&!main.innerHTML.includes('(also works on Android)'));

run("navigator.userAgent='iPhone Safari';renderSettings()");
assert(main.innerHTML.includes('Add to Home Screen'));

assert.equal(run('WORDS.length'),2000);
assert(html.includes("STORE='conjulibre-es-v1'"));assert(!html.includes('conjulibre-visual-preview'));
console.log('PASS: approved card, display order, independently selectable conjugation prompt languages, continuous goal bar, answer reveal, ratings, daily progress, all 11 tense colors, library and settings navigation, production storage. DOM mocked.');
