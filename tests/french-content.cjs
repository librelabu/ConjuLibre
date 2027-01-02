// SPDX-License-Identifier: GPL-3.0-only
// French example sentences and grammar cards: complete in every card language, with permanent IDs.
const assert=require('node:assert/strict');
const {scripts,read}=require('../scripts/lib/web-source.cjs');
const {boot,profile}=require('./helpers/screens.cjs');
const KEY='conjulibre-es-v1';
// A complete profile, as the app stores it before a switch to French.
const saved={...JSON.parse(boot({scripts,read,saved:profile()}).memory[KEY]),studyLanguage:'fr'};
const app=boot({scripts,read,saved}),languages=['en','de','es','it'];

// 1. Every verb has a spec, its nouns exist in every language, and no list has entries without a verb.
const verbs=app.read('WORDS'),specs=app.read('FRENCH_EXAMPLES'),tenses=[...app.read('STUDY_T.map(t=>t[0])'),'inf','ger','part'];
assert.deepEqual(Object.keys(specs).sort(),[...verbs].sort());
for(const id of languages){
 const missing=app.read(`(l=>verbs.flatMap(({v})=>{const s=exampleSpec(v);return [s.noun,s.subject].filter(n=>n&&n!=='_'&&l.nouns[n]===undefined)}))(EXAMPLE_STUDY.translations('${id}'))`);
 assert.deepEqual(missing,[],id);
 assert.deepEqual(app.read(`Object.keys(LOCALES.${id}.french.examplePhrases)`).filter(v=>!specs[v]),[],id);
}

// 2. Every sentence contains the conjugated verb, and no placeholder or repeated word is left over.
for(const id of languages){
 const all=app.read(`(cardLang='${id}',verbs.flatMap(({v})=>${JSON.stringify(tenses)}.map(t=>[v,t,exampleFor(v,t),t==='inf'?v:(t==='ger'?['ger','pres']:[t]).flatMap(x=>[0,1,2,5].map(i=>form(v,x,i))).join(' / ')])))`),missing=[];
 for(const [v,t,example,forms] of all){
  if(!example){missing.push([v,t]);continue}
  const where=[id,v,t,...example].join(' | '),text=example[0].toLowerCase();
  // The pronoun moves and participles agree, so compare the last word without its ending.
  const core=f=>f.trim().split(' ').at(-1).replace(/^.*[’']/,'').replace(/(?:\(.*\)|e|s|es)$/,'');
  assert(forms.toLowerCase().split(' / ').some(f=>f.trim()&&text.includes(core(f))),where);
  for(const s of example){assert.match(s,/^[\p{Lu}].*\.$/u,where);assert.doesNotMatch(s,/undefined|\bnull\b|NaN|[()_{}*|~:\d]| {2}| [.,]|(?:^| )(?!(?:had|nous|vous|sie|ihr) )(\p{L}+) \1(?=[ .,])/u,where)}
 }
 // Only forms French itself lacks are missing, and weather verbs have no gerund sentence.
 assert.deepEqual(missing.filter(([v,t])=>!['cmd','neg'].includes(t)&&app.read(`form(${JSON.stringify(v)},'${t}',0)||form(${JSON.stringify(v)},'${t}',2)`)).map(x=>x.join(' ')),['pleuvoir ger','neiger ger','grêler ger','tonner ger'],id);
}

// 3. Known sentences: auxiliaries, agreement, contractions, reflexive verbs and verbs like plaire.
const known={'ouvrir pres':'Aujourd’hui, j’ouvre la fenêtre.','aller pp':'Hier, je suis allé au marché.','rencontrer neg':'Ne rencontre pas ton ami.','se souvenir impf':'Avant, je me souvenais du nom.','passer pp':'Hier, je suis passé par la place.','naître pp':'Hier, le bébé est né.','sortir neg':'Ne sors pas de chez toi.','plaire pp':'Hier, le film a plu au public.','travailler impf':'Pendant que je travaillais à la maison, le téléphone a sonné.','aboyer inf':'Le chien peut aboyer.','falloir pres':'Aujourd’hui, il faut de la patience.','acheter pqp':'Tu savais que j’avais acheté le livre.','se lever cmd':'Lève-toi tôt.','hâter pres':'Aujourd’hui, je hâte la décision.','se hâter neg':'Ne te hâte pas.','convenir pp':'Hier, la date a convenu au client.','sommer pp':'Hier, le juge a sommé le témoin de répondre.','fracturer pp':'Hier, j’ai fracturé la serrure.'};
assert.equal(app.read("form('repasser','pp',0)").split(' / ').length,2);
for(const [key,text] of Object.entries(known)){const at=key.lastIndexOf(' '),v=key.slice(0,at),t=key.slice(at+1);assert.equal(app.read(`(cardLang='en',exampleFor('${v}','${t}'))`)?.[0],text,key)}
for(const [l,key,text] of [['de','neiger pres','Heute schneit es.'],['de','rencontrer neg','Triff deinen Freund nicht.'],['de','se tirer pp','Gestern bin ich sofort abgehauen.'],['es','moudre pres','Hoy muelo el trigo.'],['es','se fier pp','Ayer me fie de mi amigo.'],['it','refaire pp','Ieri ho rifatto il lavoro.'],['it','tousser pres','Oggi tosso molto.'],['es','neiger pres','Hoy nieva.'],['it','neiger pres','Oggi nevica.'],['de','devenir pp','Gestern bin ich der Meister geworden.'],['de','parer pp','Gestern habe ich den Schlag abgewehrt.'],['de','divulguer pp','Gestern habe ich das Geheimnis preisgegeben.'],['de','adhérer pp','Gestern bin ich der Gruppe beigetreten.'],['it','devenir pp','Ieri sono diventato il campione.'],['it','se volatiliser pp','Ieri il denaro si è volatilizzato.'],['it','réprimer pp','Ieri ho represso la protesta.'],['es','combler pp','Ayer el regalo hizo feliz al cliente.'],['es','mettre pp','Ayer me puse el abrigo.']]){const at=key.lastIndexOf(' '),v=key.slice(0,at),t=key.slice(at+1);assert.equal(app.read(`(cardLang='${l}',exampleFor('${v}','${t}'))`)?.[1],text,key)}
app.run("cardLang='en';finishTour();openVerb('ouvrir')");assert.match(app.node('main').innerHTML,/Aujourd’hui, j’ouvre la fenêtre\./);

// 4. Grammar: the same sets and sections as Spanish, and IDs that never change once released.
const spanish=boot({scripts,read}),shape="[GRAMMAR_GROUPS.map(g=>[g.id,g.sections]),REFERENCE_DATA.map(s=>s[0])]";
assert.deepEqual(app.read(shape),spanish.read(shape));
assert(app.read("Object.values(BUILTIN_CARDS).flat().length")>=spanish.read("Object.values(BUILTIN_CARDS).flat().length"));
const released=require('./fixtures/french-grammar-ids.json');
const open=l=>{const s=structuredClone(saved);s.settings={...s.settings,appLanguage:l,cardLanguage:l};return boot({scripts,read,saved:s})};
const english=app.read('ENGLISH'),topics=english.REFERENCE_DATA.filter(s=>s[0]!=='regular').flatMap(s=>s[3].map(t=>[s[0]+':'+t[4],t])),byId=Object.fromEntries(topics);
assert.equal(Object.keys(byId).length,topics.length,'Duplicate grammar topic ID');
for(const l of languages){
 const own=open(l),cards=own.read('Object.values(BUILTIN_CARDS).flat()'),ids=cards.map(c=>c.id);
 assert.equal(own.run('cardLang'),l);assert.equal(new Set(ids).size,ids.length,'Duplicate card ID in '+l);
 for(const id of ids)assert.match(id,/^[a-z]+:[a-z0-9-]{1,40}:[a-z0-9-]{1,40}$/);
 for(const id of released[l])assert(ids.includes(id),`Released French card ID is missing: ${l} ${id}`);
 assert.deepEqual(ids.filter(id=>!released[l].includes(id)),[],'Add new card IDs to fixtures/french-grammar-ids.json');
 for(const c of cards)for(const text of [c.front,c.back,c.topic])assert(text&&!/undefined/.test(text),l+' '+c.id);
 if(l==='en')continue;
 const data=own.read(`LOCALES.${l}.french`);
 assert.deepEqual(Object.keys(data.topics).sort(),Object.keys(byId).filter(id=>!id.startsWith('patterns:')).sort(),l);
 for(const [id,[,rule,note,meanings]] of Object.entries(data.topics)){
  assert(rule,id);assert.equal(!!note,!!byId[id][3],l+' note '+id);
  assert.equal(meanings.length,byId[id][2].length,l+' '+id);
 }
}

// 5. Every usage topic has a fill-in card whose gap fits the answer.
for(const [id,t] of topics)if(!/^(?:patterns|affixes|connectors):/.test(id)){
 const [prompt,gap,answer]=english.USAGE_CLOZE[id],[start,end]=gap.split('___');
 assert(t[2].some(e=>e[0]===answer&&e[1]===prompt),id);
 assert(/→ ___$/.test(gap)||answer.startsWith(start)&&answer.endsWith(end)&&answer.length>start.length+end.length,id+': '+gap);
}
assert.equal(Object.keys(english.USAGE_CLOZE).length,topics.filter(([id])=>!/^(?:patterns|affixes|connectors):/.test(id)).length);

// 6. Practice works, its progress is stored with French only, and a backup brings it back.
const before=JSON.parse(app.memory[KEY]||JSON.stringify(saved));
app.run("chooseStudySet('grammar:usage')");
assert.match(app.node('main').innerHTML,/generic-gap[^>]*lang="fr"/);
app.run('flipGeneric();rateGeneric(true)');
const stored=JSON.parse(app.memory[KEY]),progress=stored.french.study.progress['grammar:usage'];
assert.equal(Object.keys(progress.cards).length,1);assert.deepEqual(stored.study.progress,before.study.progress);
(async()=>{
 const fresh=boot({scripts,read,saved});fresh.run('confirm=()=>true');
 await fresh.run(`importProgress({text:async()=>${JSON.stringify(JSON.stringify({format:KEY,state:stored}))}})`);
 assert.deepEqual(JSON.parse(fresh.memory[KEY]).french.study.progress,stored.french.study.progress);
 // 7. The other compound tenses and the progressive are explained with their auxiliaries.
 for(const v of ['avoir','être']){app.run(`openVerb('${v}')`);for(const [id,,name] of app.read('FRENCH_DATA.compounds'))assert(app.node('main').innerHTML.includes(app.read(`NOTES.${id}[1]`)),v+' '+name)}
 for(const l of ['de','es','it','fr'])assert.deepEqual(app.read(`Object.keys(LOCALES.${l}.french.compounds)`),app.read('FRENCH_DATA.compounds.map(t=>t[0])'),l);
 console.log(`PASS: French examples for ${verbs.length} verbs in ${languages.length} languages, ${topics.length} grammar topics, ${released.en.length} cards with permanent IDs, stored and restored progress.`);
})().catch(e=>{console.error(e);process.exit(1)});
