// SPDX-License-Identifier: GPL-3.0-only
// Reference examples: "they" always goes with a Spanish plural, fill-in cards match their topic
// in every language, and verb families only list verbs that follow the family's pattern.
const assert=require('node:assert/strict');
const {scripts,read}=require('../scripts/lib/web-source.cjs');
const {boot}=require('./helpers/screens.cjs');
const app=boot({scripts,read}),english=app.read('ENGLISH');
const topics=english.REFERENCE_DATA.filter(s=>s[0]!=='regular').flatMap(s=>s[3].map(t=>[s[0]+':'+t[4],t]));

// 1. English "they" must not translate a Spanish singular, which reads as a mistake to a learner.
const plural=text=>(text.match(/\p{L}+/gu)||[]).some(word=>/n$/.test(word)&&!/^(en|con|sin|según|también|aún|aun|bien|quien|tan|un)$/i.test(word));
const pairs=[...topics.flatMap(([id,t])=>t[2].map(e=>[id,e[0],e[1]])),...Object.entries(english.NOTES).map(([id,n])=>[id,n[1],n[2]]),...Object.entries(english.USAGE_CLOZE).map(([id,c])=>[id,c[2],c[0]])];
assert(!plural('Me la mandó.')&&plural('Me la mandaron.'));
for(const [id,es,en] of pairs)if(/\bthey\b/i.test(en))assert(plural(es),`${id}: "${en}" needs a plural verb, not "${es}"`);

// 2. A fill-in card uses an example from its own topic, with the same meaning in every language.
const byId=Object.fromEntries(topics);
for(const [id,[prompt,blank,answer]] of Object.entries(english.USAGE_CLOZE)){
 const index=byId[id][2].findIndex(e=>e[0]===answer);
 assert(index>=0,`${id}: "${answer}" is not one of the examples`);
 assert.equal(prompt,byId[id][2][index][1],id+': English prompt');
 assert(blank.includes('___'),id+': no gap');
 for(const lang of app.read('LANGUAGES').filter(l=>!['en','es'].includes(l))){
  const l=app.read('LOCALES.'+lang);assert.equal(l.cloze[id],l.topics[id][3][index],`${id}: ${lang} prompt`);
 }
}

// 3. Verb families.
const form=(v,t,i=0)=>app.run(`raw('${v}','${t}',${i})`);
const shows={
 tener:v=>/teng/.test(form(v,'pres'))&&/tuv/.test(form(v,'pret'))&&/tendr/.test(form(v,'fut')),
 venir:v=>/vengo$/.test(form(v,'pres'))&&/vine$/.test(form(v,'pret'))&&/vendré$/.test(form(v,'fut')),
 poner:v=>/pongo$/.test(form(v,'pres'))&&/puse$/.test(form(v,'pret'))&&/pondré$/.test(form(v,'fut'))&&/puesto$/.test(form(v,'part')),
 hacer:v=>/[hf]ago$/.test(form(v,'pres'))&&/[hf]ice$/.test(form(v,'pret'))&&/[hf]echo$/.test(form(v,'part')),
 decir:v=>/digo$/.test(form(v,'pres'))&&/dije$/.test(form(v,'pret'))&&/diré$/.test(form(v,'fut').split(' / ').at(-1))&&/dicho$/.test(form(v,'part')),
 traer:v=>/traigo$/.test(form(v,'pres'))&&/traje$/.test(form(v,'pret'))&&/trayendo$/.test(form(v,'ger')),
 volver:v=>/ue/.test(form(v,'pres'))&&/uelto$/.test(form(v,'part')),
 escribir:v=>/crito$/.test(form(v,'part')),
 cubrir:v=>/ierto$/.test(form(v,'part')),
 ducir:v=>/duzco$/.test(form(v,'pres'))&&/duje$/.test(form(v,'pret'))&&/dujeron$/.test(form(v,'pret',5)),
 'e-ie':v=>/ie/.test(form(v,'pres'))&&!/ie/.test(form(v,'pres',3)),
 'o-ue':v=>/ue/.test(form(v,'pres'))&&!/ue/.test(form(v,'pres',3)),
 'e-i':v=>/ir$/.test(v)&&/[^i]i[^i]*[oe]$/.test(form(v,'pres',2))&&/i/.test(form(v,'ger').replace(/[iy]?endo$/,'')),
 car:v=>/car$/.test(v)&&/qué$/.test(form(v,'pret'))&&/que$/.test(form(v,'sub')),
 gar:v=>/gar$/.test(v)&&/gué$/.test(form(v,'pret'))&&/gue$/.test(form(v,'sub')),
 zar:v=>/zar$/.test(v)&&/cé$/.test(form(v,'pret'))&&/ce$/.test(form(v,'sub')),
 uir:v=>/uir$/.test(v)&&/uyo$/.test(form(v,'pres'))&&/uyó$/.test(form(v,'pret',2))&&/uyendo$/.test(form(v,'ger'))
};
for(const f of app.read('FAMILIES')){
 assert(shows[f.id],'No pattern check for family '+f.id);
 for(const v of f.verbs)assert(shows[f.id](v),`${v} does not follow the ${f.id} pattern`);
}
console.log(`Reference OK: ${pairs.length} examples, ${Object.keys(english.USAGE_CLOZE).length} fill-in cards and ${Object.keys(shows).length} verb families.`);
