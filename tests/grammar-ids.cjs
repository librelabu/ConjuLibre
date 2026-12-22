// SPDX-License-Identifier: GPL-3.0-only
// Saved grammar progress refers to these IDs. The fixture lists every card ID released in v1.1.2;
// do not regenerate it to make this test pass.
const vm=require('node:vm'),assert=require('node:assert/strict');
const {runScripts,scripts,read:source}=require('../scripts/lib/web-source.cjs');
const released=require('./fixtures/grammar-ids-v1.1.2.json');
const topicOf=id=>id.split(':').slice(0,2).join(':');
function boot(saved,edit){
 const memory=saved?{'conjulibre-es-v1':JSON.stringify(saved)}:{},nodes={};
 const node=id=>nodes[id]??={innerHTML:'',textContent:'',value:'',dataset:{},style:{},hidden:false,classList:{toggle(){}},focus(){},setAttribute(){}};
 const window={matchMedia:()=>({matches:true,addEventListener(){}}),scrollTo(){},addEventListener(){}};
 const c=vm.createContext({console,Blob,localStorage:{getItem:k=>memory[k]||null,setItem:(k,v)=>{memory[k]=v}},document:{body:node('body'),documentElement:node('root'),getElementById:node,querySelector:node,querySelectorAll:()=>[],addEventListener(){}},window,getComputedStyle:()=>({getPropertyValue:()=>''}),setInterval(){},navigator:{userAgent:'test'},location:{protocol:'file:'},confirm:()=>true,alert:m=>{throw Error(m)}});
 const run=s=>vm.runInContext(s,c);
 for(const name of scripts){runScripts(c,[name]);if(edit&&name==='locales/en/reference.js')run(edit);}
 return {run,read:s=>JSON.parse(run('JSON.stringify('+s+')')),node};
}
const app=boot(),cards=app.read('BUILTIN_CARDS');
const all=Object.values(cards).flat();
assert.equal(Object.values(released).flat().length,244);
assert.equal(new Set(all.map(c=>c.id)).size,all.length,'Duplicate grammar card ID');
for(const c of all)assert.match(c.id,/^[a-z]+:[a-z0-9-]+:[a-z0-9-]+$/,'Missing or malformed ID: '+c.front);
const topicIds=app.read("REFERENCE_DATA.filter(c=>c[0]!=='regular').flatMap(c=>c[3].map(t=>c[0]+':'+t[4]))");
assert.equal(new Set(topicIds).size,topicIds.length,'Duplicate grammar topic ID');
for(const [set,ids] of Object.entries(released)){
 const now=new Set(cards[set].map(c=>c.id));
 for(const id of ids)assert(now.has(id),'Released grammar card ID is missing: '+set+' '+id);
}
assert(app.read('Object.keys(USAGE_CLOZE)').every(id=>topicIds.includes(id)),'Prompt refers to an unknown topic');

// A v1.1.2 profile with progress on every card and a partial topic choice in every set.
const now=Date.now(),day=app.run('localDay()');
const progress=Object.fromEntries(Object.entries(released).map(([set,ids])=>[set,{last:now,days:{[day]:[3,1]},cards:Object.fromEntries(ids.map((id,i)=>[id,{known:i+1,missed:i%4,priority:1.9,last:now,streak:1,intervalDays:1,dueAt:now+86400000}]))}]));
const topics=Object.fromEntries(Object.entries(released).map(([set,ids])=>[set,[...new Set(ids.map(topicOf))].filter((_,i)=>i%2===0)]));
const settings=app.read('defaults');
const old={settings,history:{},total:0,correct:0,daily:{date:day,count:0},study:{primary:'grammar:connectors',tourSeen:true,decks:[],progress,topics,directions:{'grammar:words':true}}};
function preserved(b,label){
 const study=b.read('state.study');
 for(const key of ['progress','topics','directions','primary'])assert.deepEqual(study[key],old.study[key],label+': '+key);
}
preserved(boot(old),'upgrade');
(async()=>{
 const restored=boot();
 await restored.run('importProgress({text:async()=>'+JSON.stringify(JSON.stringify({format:'conjulibre-es-v1',state:old}))+'})');
 preserved(restored,'backup restore');
 // Rewriting every displayed string must not lose anything.
 const reworded=boot(old,"for(const c of REFERENCE_DATA)for(const t of c[3]){t[0]='X '+t[0];t[1]='X '+t[1];for(const e of t[2]){e[0]='X '+e[0];e[1]='X '+e[1]}}");
 preserved(reworded,'reworded text');
 assert.deepEqual(reworded.read('Object.values(BUILTIN_CARDS).flat().map(c=>c.id)'),all.map(c=>c.id));
 // Internal IDs must not appear in reference search results.
 app.run("page='reference';refQuery='vbnqgw';referenceRows()");assert(app.node('ref-results').innerHTML.includes('No matching topics'));
 app.run("refQuery='sin embargo';referenceRows()");assert(app.node('ref-results').innerHTML.includes('Contrast'));
 assert(!source('js/study-sets.js').includes('stableCardId'));
 console.log('PASS: all 244 released grammar IDs unchanged and unique; v1.1.2 progress, topic choices and backups survive upgrade and rewording.');
})().catch(e=>{console.error(e);process.exit(1)});
