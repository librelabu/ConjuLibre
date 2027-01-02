// SPDX-License-Identifier: GPL-3.0-only
// Every verb has a level, and the everyday lists name only verbs in the catalogue, once each.
const assert=require('node:assert/strict');
const {scripts,read}=require('../scripts/lib/web-source.cjs');
const {boot}=require('./helpers/screens.cjs');
const expected={
 es:{A1:['ser','comer','levantarse'],A2:['pedir','divertirse'],B1:['realizar'],C1:['enrobustecer']},
 it:{A1:['essere','mangiare','alzarsi'],A2:['incontrarsi'],B1:['uccidere'],C1:['differire']},
 fr:{A1:['être','manger','se lever','s’en aller'],A2:['se souvenir'],B1:['tuer'],C1:['tapisser']}
};
for(const [l,levels] of Object.entries(expected)){
 const app=boot({scripts,read,saved:{studyLanguage:l}}),all=app.read('verbs.map(x=>[x.v,verbLevel(x.v)])'),of=Object.fromEntries(all);
 assert(all.every(([,level])=>['A1','A2','B1','B2','C1'].includes(level)),l);
 for(const [level,verbs] of Object.entries(levels))for(const v of verbs)assert.equal(of[v],level,l+' '+v);
 const everyday=app.read('Object.values(EVERYDAY_VERBS[STUDY_LANG]).flatMap(s=>s.split(" "))');
 assert.equal(new Set(everyday).size,everyday.length,l+' repeats a verb: '+everyday.filter((v,i)=>everyday.indexOf(v)!==i));
 const bases=new Set(app.read('verbs.map(x=>({es:baseVerb,it:ITALIAN.baseVerb,fr:FRENCH.baseVerb})[STUDY_LANG](x.v))'));
 assert.deepEqual(everyday.filter(v=>!of[v]&&!bases.has(v)),[],l+' names a verb that is not in the catalogue');
}
console.log('Verb levels passed.');
