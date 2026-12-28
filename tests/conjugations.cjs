// SPDX-License-Identifier: GPL-3.0-only
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const {runScripts}=require('../scripts/lib/web-source.cjs');
const context=vm.createContext({});
runScripts(context,['data/verbs.js','data/pronominal.js','locales/en/verb-glosses.js','locales/en/reference.js','js/conjugation.js']);
vm.runInContext('globalThis.audit={WORDS,GLOSSES,T,STUDY_T,form,raw,expected,isIrreg,info,PRON};',context);
const {WORDS,GLOSSES,T,STUDY_T,form,raw,expected,isIrreg,PRON}=context.audit;
assert.equal(WORDS.length,2000);assert.equal(new Set(WORDS).size,2000);
assert.equal(STUDY_T.length,11);assert.equal(WORDS.filter(v=>!GLOSSES[v]).length,0);
const checks=[
 ['tener','pres',0,'tengo'],['tener','pret',1,'tuviste'],['ser','pret',4,'fuisteis'],['ir','pres',4,'vais'],
 ['hablar','pres',4,'habláis'],['comer','pres',4,'coméis'],['vivir','pres',4,'vivís'],
 ['haber','pres',0,'he'],['estar','pres',0,'estoy'],['tener','part',0,'tenido'],['trabajar','ger',0,'trabajando'],
 ['hacer','part',0,'hecho'],['decir','part',0,'dicho'],['dormir','ger',0,'durmiendo'],
 ['predecir','fut',0,'predeciré / prediré'],['predecir','cond',3,'predeciríamos / prediríamos'],
 ['ascender','pres',0,'asciendo'],['soldar','pres',0,'sueldo'],['tatuar','pres',0,'tatúo'],
 ['amnistiar','pres',0,'amnistío'],['oir','pres',0,null],['oír','fut',0,'oiré'],
 ['reír','sub',4,'riais'],['sonreír','pret',2,'sonrió'],['pudrir','part',0,'podrido'],
 ['tocar','pret',0,'toqué'],['coger','pres',0,'cojo'],['conocer','pres',0,'conozco'],
 ['lavar','pres',0,'lavo'],['tener','cmd',4,'tened'],['hablar','neg',4,'no habléis'],
];
for(const [v,t,i,a] of checks){if(a!==null)assert.equal(raw(v,t,i),a,`${v} ${t} ${i}`)}
assert.equal(form('llover','pres',0),'');
assert.equal(form('hablar','cmd',0),'');
assert.equal(isIrreg('tener'),true);assert.equal(isIrreg('hablar'),false);
for(const v of ['adentrar','automedicar','empecinar','encaprichar','querellar'])assert(PRON.has(v),v);
let slots=0;
for(const v of WORDS){
 for(const t of [...STUDY_T.map(x=>x[0]),'ger','part']){
  for(let i=0;i<(['ger','part'].includes(t)?1:6);i++){
   const f=form(v,t,i);
   assert.equal(typeof f,'string');
   if(f){assert(!/undefined|null|NaN/.test(f),`${v}/${t}/${i}`);slots++}
  }
 }
}
assert(slots>125000);
console.log(`PASS: ${WORDS.length} unique verbs, all English glosses, 11 study tenses, ${slots.toLocaleString('en-US')} available slots, irregular forms and Spain pronouns.`);
