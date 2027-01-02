// SPDX-License-Identifier: GPL-3.0-only
// Compare the French rules with Lefff forms: node tools/compare-french.cjs /path/to/conjugations.json [--all]
// conjugations.json comes from the npm package french-verbs-lefff (Lefff, LGPLLR). It is not bundled.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const context=vm.createContext({});
const load=file=>fs.readFileSync(path.join(__dirname,'../web',file),'utf8');
vm.runInContext(load('js/conjugation-fr.js')+(fs.existsSync(path.join(__dirname,'../web/data/french.js'))?load('data/french.js')+';globalThis.LIST=FRENCH_DATA.verbs.map(v=>v[0]);':';globalThis.LIST=[];')+'globalThis.FRENCH=FRENCH;',context);
const {form,baseVerb}=context.FRENCH,data=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),showAll=process.argv.includes('--all');
const chosen=new Set([...context.LIST].map(baseVerb));
const slots={pres:'P',impf:'I',rem:'J',fut:'F',cond:'C',sub:'S',cmd:'Y'};
let checked=0,matched=0,own=0,ownMatched=0;const wrong={},missing=[...chosen].filter(v=>!data[v]);
for(const [v,entry] of Object.entries(data)){
 if(/^(?:se |s')/.test(v)||/ /.test(v))continue;
 const test=(t,i,ref)=>{
  if(!ref||ref==='NA')return;const mine=form(v,t,i);if(!mine)return;
  const refs=[].concat(ref),ok=mine.split(' / ').some(x=>refs.includes(x));
  checked++;if(ok)matched++;if(chosen.has(v)){own++;if(ok)ownMatched++}
  if(!ok)(wrong[v]||=[]).push(`${t}${i}: ${mine} ≠ ${refs.join(',')}`);
 };
 for(const [t,slot] of Object.entries(slots))for(let i=0;i<6;i++)test(t,i,entry[slot]?.[i]);
 test('ger',0,entry.G?.[0]);test('part',0,entry.K?.[0]);
}
const pct=(a,b)=>`${a} of ${b} compared forms match (${(100*a/b).toFixed(2)}%)`;
console.log('All verbs: '+pct(matched,checked)+`; ${Object.keys(wrong).length} verbs differ`);
if(chosen.size)console.log('Verbs in the app: '+pct(ownMatched,own)+'; not in the reference: '+(missing.join(', ')||'none'));
const order=Object.entries(wrong).sort(([a],[b])=>chosen.has(b)-chosen.has(a));
for(const [v,list] of order.slice(0,showAll?Infinity:60))console.log((chosen.has(v)?'* ':'')+v+': '+list.slice(0,showAll?50:4).join('; '));
