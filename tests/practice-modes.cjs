// SPDX-License-Identifier: GPL-3.0-only
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const {source:html,runScripts}=require('../scripts/lib/web-source.cjs');
let nodes={},memory={},events={},wevents={},stack=[],idx=0;
function node(id){return nodes[id]??={innerHTML:'',textContent:'',dataset:{},style:{},classList:{toggle(){}},focus(){},setAttribute(){}}}
const navs=['study','verbs','reference','history','settings'].map(page=>({dataset:{page},setAttribute(){}}));
const w={matchMedia:()=>({matches:true,addEventListener(){}}),scrollY:0,scrollTo(x,y){this.scrollY=y},addEventListener(n,f){wevents[n]=f}};
const h={get state(){return stack[idx]||null},replaceState(s){stack[idx]=s},pushState(s){stack=stack.slice(0,idx+1);stack.push(s);idx++},back(){this.go(-1)},go(delta){const next=idx+delta;if(next<0||next>=stack.length)return;idx=next;wevents.popstate({state:stack[idx]})}};
w.history=h;
const c=vm.createContext({console,localStorage:{getItem:k=>memory[k]||null,setItem:(k,v)=>memory[k]=v},document:{body:node('body'),documentElement:node('root'),getElementById:node,querySelector:node,querySelectorAll:s=>s==='.nav button'?navs:[],addEventListener(n,f){events[n]=f}},window:w,getComputedStyle:()=>({getPropertyValue:()=>''}),setInterval(){},navigator:{userAgent:'test'},location:{protocol:'file:'},confirm:()=>true});
const run=s=>vm.runInContext(s,c);runScripts(c);
assert.equal(run('state.settings.deckMode'),'normal');assert.equal(run('state.settings.savedVerbs.length'),0);
run("state.settings.tenses=['pres'];state.settings.type='all';state.settings.limit=50;rebuild();next()");assert.equal(run('pairs.filter(p=>!p.v.endsWith("se")).length'),50);assert(run('pairs.every(p=>p.rank<=50)'));assert(run('pairs.some(p=>p.v==="quedarse")'));
run("nav('verbs');openVerb('reconducir')");assert(node('main').innerHTML.includes('Save verb'));run("saveVerb('reconducir')");assert(run("saved('reconducir')"));assert.equal(run('state.settings.savedVerbs.length'),1);assert(node('saveVerbButton').innerHTML.includes('fill="currentColor"'));assert(JSON.parse(memory['conjulibre-es-v1']).settings.savedVerbs.includes('reconducir'));
run("nav('verbs');listType='saved';visible=80;renderList()");assert.equal(node('resultcount').textContent,'1 verbs');assert(node('verbrows').innerHTML.includes("openVerb('reconducir')"));assert(!node('verbrows').innerHTML.includes("openVerb('ser')"));
run("setDeckMode('saved',null,true)");assert.equal(run('page'),'study');assert.equal(run('pairs.length'),1);assert.equal(run('pairs[0].v'),'reconducir');assert(run('weight(pairs[0])')>0);assert(node('main').innerHTML.includes('Verb conjugation: saved'));
run("state.settings.tenses=['pres','pret'];rebuild();next();card={...pairs.find(p=>p.t==='pres'),person:0};revealed=true;rate(false)");assert(run("weakPair('reconducir|pres')"));let n=run('state.daily.count');run("nav('history');setDeckMode('weak',null,true)");assert.equal(run('pairs.length'),1);assert.equal(run('pairs[0].v'),'reconducir');assert.equal(run('pairs[0].t'),'pres');assert(run('weight(pairs[0])')>0);
run('revealed=true;rate(true)');assert.equal(run('pairs.length'),1);run('revealed=true;rate(true)');assert.equal(run('pairs.length'),0);assert.equal(run('state.daily.count'),n+2);assert(node('main').innerHTML.includes('No weak pairs'));
run('resumeNormal()');assert.equal(run('state.settings.deckMode'),'normal');assert.equal(run('pairs.filter(p=>!p.v.endsWith("se")).length'),100);assert(run('pairs.every(p=>p.rank<=50)'));
run("nav('verbs');openVerb('tener')");assert(node('main').innerHTML.includes('Related verbs &amp; patterns'));assert(node('main').innerHTML.includes('mantener'));assert(node('main').innerHTML.includes('Practice this group'));
run("setDeckMode('family','tener',true)");assert.equal(run('page'),'study');assert.equal(run('new Set(pairs.map(p=>baseVerb(p.v))).size'),8);assert(run('pairs.every(p=>familyById.tener.verbs.includes(baseVerb(p.v)))'));assert(run('pairs.every(p=>weight(p)>0)'));
run("nav('settings')");assert(node('main').innerHTML.includes('Practice set'));assert(node('main').innerHTML.includes('High Contrast'));assert(node('main').innerHTML.includes('Princess Pink'));assert(node('main').innerHTML.includes('CC BY-SA 4.0'));
run("setAppearance('theme','princess')");assert.equal(node('root').dataset.theme,'princess');run("setFeedback('haptics',false)");assert.equal(run('state.settings.haptics'),false);assert.equal(JSON.parse(memory['conjulibre-es-v1']).settings.haptics,false);
run("setDeckMode('saved',null,true);nav('verbs');openVerb('reconducir');saveVerb('reconducir')");assert.equal(run('state.settings.savedVerbs.length'),0);assert.equal(run('pairs.length'),0);run("saveVerb('reconducir')");assert.equal(run('pairs.length'),2);assert(run('card!==null'));
run("nav('settings');resetProgress()");assert.equal(run('state.total'),0);assert(run("saved('reconducir')"));assert.equal(run('state.settings.theme'),'princess');assert.equal(run('state.settings.deckMode'),'saved');
assert.equal(run('FAMILIES.length'),17);assert.equal(run('new Set(FAMILIES.flatMap(f=>f.verbs)).size'),143);
console.log('PASS: saved list persistence, saved study beyond popularity cutoffs, weak pair review shrinks after correct recall, family practice, feedback controls, new themes, clearing history keeps bookmarks; original filters stay in normal mode.');
