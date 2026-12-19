// SPDX-License-Identifier: GPL-3.0-only
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(require('path').join(__dirname,'../web/index.html'),'utf8'),script=html.split('<script>')[1].split('</script>')[0];
let now=Date.parse('2026-12-18T23:59:56'),nodes={},memory={},events={},wevents={},stack=[],idx=0;
function node(id){return nodes[id]??={innerHTML:'',textContent:'',dataset:{},style:{},classList:{toggle(){}},focus(){},setAttribute(){}}}
const navs=['study','verbs','reference','history','settings'].map(page=>({dataset:{page},setAttribute(){}}));
const w={matchMedia:()=>({matches:true,addEventListener(){}}),scrollY:0,scrollTo(x,y){this.scrollY=y},addEventListener(n,f){wevents[n]=f}};
const h={get state(){return stack[idx]||null},replaceState(s){stack[idx]=s},pushState(s){stack=stack.slice(0,idx+1);stack.push(s);idx++},back(){this.go(-1)},go(delta){const next=idx+delta;if(next<0||next>=stack.length)return;idx=next;wevents.popstate({state:stack[idx]})}};
w.history=h;
class FakeDate extends Date{constructor(...a){super(...(a.length?a:[now]))}static now(){return now}};memory['conjulibre-es-v1']=JSON.stringify({settings:{goal:50},history:{'tener|pres':{known:8,missed:4,priority:1}},total:12,correct:8,daily:{date:'2026-12-18',count:12}});
const c=vm.createContext({Date:FakeDate,console,localStorage:{getItem:k=>memory[k]||null,setItem:(k,v)=>memory[k]=v},document:{body:node('body'),documentElement:node('root'),getElementById:node,querySelector:node,querySelectorAll:s=>s==='.nav button'?navs:[],addEventListener(n,f){events[n]=f}},window:w,getComputedStyle:()=>({getPropertyValue:()=>''}),setInterval(){},navigator:{userAgent:'test'},location:{protocol:'file:'},confirm:()=>true});
const run=s=>vm.runInContext(s,c);run(script);
const read=s=>JSON.parse(run('JSON.stringify('+s+')'));
assert.equal(run('state.total'),12);
assert.equal(run('weeklyStats().total'),12);
assert.equal(run('weeklyStats().recorded'),1);
assert.deepEqual(read('weeklyStats().days.map(d=>d.count)'),[null,null,null,null,null,null,12]);
assert.equal(run('weakestTenses().length'),0);
run("state.settings.limit=50;state.settings.tenses=['pres'];rebuild();next()");
const normal=read('state.settings.tenses');
run("card={...pairs.find(p=>p.key==='tener|pres'),person:0};revealed=true;rate(false)");
assert.equal(run('weeklyStats().total'),13);
assert.equal(run("tenseStats().find(t=>t.id==='pres').recentMissed"),1);
// Undo after local midnight must remove the old day's review only.
now+=5000;run('syncDay();undoRating()');
assert.equal(run('state.daily.count'),0);
assert.deepEqual(read('weeklyStats().days.map(d=>d.count)'),[null,null,null,null,null,12,0]);
assert.equal(run('state.total'),12);
assert.equal(run("tenseStats().find(t=>t.id==='pres').recent"),0);
run("state.settings.tenses=STUDY_T.map(t=>t[0]);rebuild();for(let i=0;i<10;i++){for(let t of ['pret','sub','cond','fut','pres','impf']){card={...pairs.find(p=>p.key==='tener|'+t),person:1};revealed=true;rate(i<({pret:2,sub:3,cond:4,fut:5,pres:6,impf:7}[t]))}}");
assert.equal(run('weeklyStats().total'),72);
assert.deepEqual(read('weakestTenses().map(t=>t.id)'),['pret','sub','cond','fut','pres']);
assert.equal(run("tenseStats().find(t=>t.id==='pret').verbs"),1);
assert.equal(run("tenseStats().find(t=>t.id==='pret').recentAccuracy"),.2);
assert.equal(run('weeklyStats().goals'),1);
run("state.settings.tenses=['pres'];rebuild();nav('history')");
assert(node('main').innerHTML.includes('Weakest tenses'));
assert(node('main').innerHTML.includes('Tense breakdown'));
assert(node('main').innerHTML.includes('Verb rankings'));
assert(node('main').innerHTML.includes('Last 7 days'));
assert(node('main').innerHTML.includes('20%'));
run("practiceWeakTenses()");
assert.equal(run('state.settings.deckMode'),'tenses');
assert.deepEqual(read('state.settings.tenses'),normal);
assert.deepEqual(read('[...new Set(pairs.map(p=>p.t))].sort()'),['cond','fut','pres','pret','sub']);
assert(run('pairs.every(p=>p.rank<=50)'));
assert(node('main').innerHTML.includes('Exit Weakest tenses'));
assert(!node('main').innerHTML.includes('Last 7 days'));
run('resumeNormal()');assert.deepEqual(read('[...new Set(pairs.map(p=>p.t))]'),normal);
// Daily goal retained for historic days; changed goal affects only today.
run("setGoal(75)");assert.equal(run('weeklyStats().goals'),0);
now+=86400000;run("syncDay();setGoal(25)");assert.equal(run("state.activity.days['2026-12-19'].goal"),75);
// Backups and ranking resets preserve new totals; full reset clears them.
run("nav('settings');resetRankings()");assert.equal(run('weeklyStats().total'),72);
const backup=run("JSON.stringify({format:'verbo-es-v1',state})");
run('resetProgress()');assert.equal(run('weeklyStats().total'),0);assert.equal(run('state.total'),0);
(async()=>{c.backup=backup;await run('importProgress({text:async()=>backup})');assert.equal(run('weeklyStats().total'),72);assert.equal(run("tenseStats().find(t=>t.id==='pret').recent"),10);now+=31*86400000;run('syncDay()');assert.equal(run('weeklyStats().total'),0);assert.equal(run("tenseStats().find(t=>t.id==='pret').recent"),0);assert.equal(run("tenseStats().find(t=>t.id==='pret').verbs"),1);console.log('PASS: migration, unknown days, daily rollover/undo, weakest five, temporary filters, goal history, ranking reset, backup/restore, 30-day expiry and lifetime coverage.')})().catch(e=>{console.error(e);process.exit(1)});
