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
assert(html.includes(':root[data-density=comfortable] .verbrow strong{font-size:18px}'));
assert(html.includes(':root[data-density=comfortable] .formrow{font-size:17px'));
console.log('PASS: left-edge swipe, native/browser back popstate, return to previous tab and scroll, form controls and vertical swipe ignored, root Practice, comfortable font scale');
