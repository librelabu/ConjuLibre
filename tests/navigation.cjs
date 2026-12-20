// SPDX-License-Identifier: GPL-3.0-only
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(require('path').join(__dirname,'../web/index.html'),'utf8'),script=html.split('<script>')[1].split('</script>')[0];
let nodes={},memory={},events={},wevents={},stack=[],idx=0;
function node(id){return nodes[id]??={innerHTML:'',textContent:'',dataset:{},style:{},classList:{toggle(){}},focus(){},setAttribute(){}}}
const navs=['study','verbs','reference','history','settings'].map(page=>({dataset:{page},setAttribute(){}}));
const w={matchMedia:()=>({matches:true,addEventListener(){}}),scrollY:0,scrollTo(x,y){this.scrollY=y},addEventListener(n,f){wevents[n]=f}};
const h={get state(){return stack[idx]||null},replaceState(s){stack[idx]=s},pushState(s){stack=stack.slice(0,idx+1);stack.push(s);idx++},back(){this.go(-1)},go(delta){const next=idx+delta;if(next<0||next>=stack.length)return;idx=next;wevents.popstate({state:stack[idx]})}};
w.history=h;
const c=vm.createContext({console,localStorage:{getItem:k=>memory[k]||null,setItem:(k,v)=>memory[k]=v},document:{body:node('body'),documentElement:node('root'),getElementById:node,querySelector:node,querySelectorAll:s=>s==='.nav button'?navs:[],addEventListener(n,f){events[n]=f}},window:w,getComputedStyle:()=>({getPropertyValue:()=>''}),setInterval(){},navigator:{userAgent:'test'},location:{protocol:'file:'},confirm:()=>true});
const run=s=>vm.runInContext(s,c);run(script);
assert.equal(run('page'),'study');assert.equal(idx,0);
run("nav('verbs');query='tener';listRows()");w.scrollY=321;run("openVerb('tener')");assert.equal(idx,2);assert.equal(run('selected'),'tener');
function swipe(x,y,x2,y2,target={closest:()=>null}){let prevented=false;
 events.touchstart({touches:[{clientX:x,clientY:y}],target});
 events.touchmove({touches:[{clientX:x2,clientY:y2}],cancelable:true,preventDefault(){prevented=true}});
 events.touchend({changedTouches:[{clientX:x2,clientY:y2}],cancelable:true,preventDefault(){prevented=true}});
 return prevented;
}
assert(swipe(15,200,125,205));assert.equal(run('page'),'verbs');assert.equal(run('selected'),null);assert.equal(run('query'),'tener');assert.equal(w.scrollY,321);
assert(!swipe(15,200,24,320));assert.equal(idx,1);
assert(!swipe(120,200,230,202));assert.equal(idx,1);
assert(!swipe(15,200,125,205,{closest:()=>({})}));assert.equal(idx,1);
assert(swipe(15,200,125,205));assert.equal(idx,0);assert.equal(run('page'),'study');assert(!swipe(15,200,125,205));
run("nav('history');openVerb('tener')");h.back();assert.equal(run('page'),'history');h.back();assert.equal(run('page'),'study');
run("nav('verbs');openVerb('haber');openVerb('estar')");h.back();assert.equal(run('selected'),'haber');h.back();assert.equal(run('selected'),null);h.back();assert.equal(run('page'),'study');
run("nav('settings');nav('verbs');openVerb('tener');nav('study')");assert.equal(idx,0);assert.equal(run('page'),'study');
run("nav('verbs');openVerb('tocar');nav('settings');setAppearance('density','comfortable')");assert.equal(node('root').dataset.density,'comfortable');h.back();assert.equal(run('selected'),'tocar');h.back();assert.equal(run('page'),'verbs');h.back();assert.equal(run('page'),'study');
// Regular reference covers every practice tense and uses the study engine for examples.
run("nav('reference')");
assert(node('ref-results').innerHTML.includes('Regular conjugations'));
assert.equal(run('REGULAR_TOPICS.filter(t=>t[4]).length'),11);
assert.equal(run("REGULAR_TOPICS.filter(t=>t[4]).every(t=>STUDY_IDS.has(t[4]))"),true);
assert.equal(run("REGULAR_MODELS.every(v=>STUDY_T.every(([id])=>REGULAR_PEOPLE.every((_,i)=>regularReferenceForm(v,id,i,'examples')===(raw(v,id,i)||'—'))))"),true);
for(const [v,t,i,ending] of [
 ['hablar','pres',4,'-áis'],['comer','pret',2,'-ió'],['vivir','impf',3,'-íamos'],
 ['hablar','fut',1,'-ás'],['comer','cond',3,'-íamos'],['vivir','sub',4,'-áis'],
 ['hablar','subra',3,'-áramos'],['comer','subse',3,'-iésemos'],['vivir','subf',3,'-iéremos'],
 ['hablar','cmd',0,'—'],['vivir','cmd',4,'-id'],['comer','neg',4,'-áis']
]) assert.equal(run(`regularReferenceForm('${v}','${t}',${i},'endings')`),ending);
run("setReferenceQuery('pretérito perfecto simple')");
assert(node('ref-results').innerHTML.includes('Preterite'));
run("setReferenceQuery('');openReference('regular')");
assert(node('main').innerHTML.includes('Indicative'));
assert(node('main').innerHTML.includes('Subjunctive'));
assert(node('main').innerHTML.includes('Imperative'));
assert(node('main').innerHTML.includes('Gerunds and participles'));
run("openTenseReference('pret')");
assert.equal(run("REGULAR_TOPICS[refTopic][4]"),'pret');
assert(node('main').innerHTML.includes('hablaste'));
run("setRegularRefMode('examples')");
assert.equal(node('.ref-topics').dataset.refMode,'examples');
run("nav('study');nav('history')");
assert(node('main').innerHTML.includes("openTenseReference('pret')"));
node('.history-coverage').open=true;w.scrollY=412;
const stateBefore=run('JSON.stringify(state)');
run("openTenseReference('sub')");
assert.equal(run('page'),'reference');
assert.equal(run('refSection'),'regular');
assert.equal(run("REGULAR_TOPICS[refTopic][4]"),'sub');
assert(node('main').innerHTML.includes('‹ History'));
node('.history-coverage').open=false;
h.back();assert.equal(run('page'),'history');assert.equal(w.scrollY,412);
assert.equal(node('.history-coverage').open,true);
assert.equal(run('JSON.stringify(state)'),stateBefore);
h.back();assert.equal(run('page'),'study');
console.log('PASS: regular reference endings, examples, Spanish search, tense deep links and restored History navigation');
assert(html.includes(':root[data-density=comfortable] .verbrow strong{font-size:18px}'));
assert(html.includes(':root[data-density=comfortable] .formrow{font-size:17px'));
console.log('PASS: left-edge swipe, native/browser back popstate, return to previous tab and scroll, form controls and vertical swipe ignored, root Practice, comfortable font scale');
