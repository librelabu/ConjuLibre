// SPDX-License-Identifier: GPL-3.0-only
// Compare the Italian rules with Morph-it! forms: node tools/compare-italian.cjs /path/to/verbs.json [--all]
// verbs.json comes from the npm package italian-verbs-dict (Morph-it! 0.4.8, CC BY-SA 2.0 / LGPL). It is not bundled.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const context=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../web/js/conjugation-it.js'),'utf8')+';globalThis.ITALIAN=ITALIAN;',context);
const {form}=context.ITALIAN,data=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),showAll=process.argv.includes('--all');
const people=['S1','S2','S3','P1','P2','P3'];
const slots={pres:['ind','pres'],impf:['ind','impf'],rem:['ind','past'],fut:['ind','fut'],cond:['cond','pres'],sub:['sub','pres'],subimpf:['sub','impf'],cmd:['impr','pres']};
const clean=s=>String(s).normalize('NFC').replace(/[’`]/g,"'").replace(/é$/,'è');
let checked=0,matched=0;const wrong={};
for(const [v,entry] of Object.entries(data)){
 if(!/(?:are|ere|ire|rre)$/.test(v)||/-/.test(v))continue;
 const test=(t,i,ref)=>{
  // Morph-it! has gerunds with attached pronouns and some lui/lei futures filed under io.
  if(!ref||t==='fut'&&i===0&&!/ò$/.test(ref))return;const mine=form(v,t,i);if(!mine)return;
  checked++;const refs=[].concat(ref).flatMap(x=>String(x).split(/[\/,]/)).map(x=>clean(x.trim()));
  if(mine.split(' / ').some(x=>refs.includes(clean(x))||t==='ger'&&refs.some(r=>r.startsWith(clean(x)))))matched++;else (wrong[v]||=[]).push(`${t}${i}: ${mine} ≠ ${refs.join(',')}`);
 };
 for(const [t,[mood,tense]] of Object.entries(slots))people.forEach((p,i)=>{if(t!=='cmd'||[1,3,4].includes(i))test(t,i,entry[mood]?.[tense]?.[p])});
 test('ger',0,entry.ger?.pres);test('part',0,entry.part?.past?.S);
}
console.log(`${matched} of ${checked} compared forms match (${(100*matched/checked).toFixed(2)}%); ${Object.keys(wrong).length} verbs differ`);
for(const [v,list] of Object.entries(wrong).slice(0,showAll?Infinity:40))console.log(v+': '+list.slice(0,showAll?50:4).join('; '));
