// SPDX-License-Identifier: GPL-3.0-only
// Example sentences for each Italian verb page. See data/verb-examples-it.js for the sentence endings.
// Nouns shared with Spanish come from its lists; locales/<id>/italian-examples.js adds the rest and the verb phrases.
if(STUDY_LANG==='it'){
 const FRAMES={
  pres:'Oggi {}.',pp:'Ieri {}.',impf:'Mentre {}, è squillato il telefono.',rem:'Quel giorno {}.',fut:'Domani {}.',cond:'In quella situazione, {}.',
  sub:'È possibile che {}.',subimpf:'Se {}, te lo direi.',cmd:'{}.',neg:'{}.',inf:'{}.',ger:'{}.',part:'{}.'
 };
 const noun=id=>ITALIAN_EXAMPLE_NOUNS[id]??LOCALES.it.examples.nouns[id]??'';
 const FEMININE=/^(?:la |l’(?:acqua|azienda|energia|economia|aquila|ape|umidità|etichetta|aspirapolvere)$)/;
 // "andato/a": I am masculine in the examples, a thing follows its own gender.
 // With both auxiliaries and no direct object, the example takes the second one: "sono passato per la piazza".
 const SECOND=new Set('passare guarire trascorrere maturare penetrare sbarcare degenerare traboccare atterrare decollare rabbrividire procedere circolare sfilare colare'.split(' '));
 const agree=(f,subject)=>f.replace(/o\/a$/,FEMININE.test(subject)?'a':'o');
 EXAMPLE_STUDY.sentence=(v,t,spec)=>{
  const reflexive=v.endsWith('rsi'),thing=!!spec.subject,subject=thing&&spec.subject!=='_'?noun(spec.subject):'';
  const person=t==='cmd'||t==='neg'?1:thing?2:0,object=noun(spec.noun),me=spec.liking?'mi ':'';
  const place=spec.preposition==='c'?'con':spec.preposition;
  const filled=place.includes('_')?place.replace('_',object):(place?place+' ':'')+object;
  const end=filled?LOCALES.it.examples.contract(' '+filled.trim()):'';
  // With two auxiliaries, a direct object takes avere: "ho cambiato la ruota", "è cambiato il prezzo".
  const direct=!!object&&!place&&/^(?:il |lo |la |l’|i |gli |le )/.test(object);
  const past=()=>{const both=form(v,'pp',person).split(' / ');return agree(direct&&both.find(f=>/^h/.test(f))||SECOND.has(v)&&both[1]||both[0],subject)};
  const f=t==='inf'?v:t==='part'||t==='pp'?past():form(v,t,person).split(' / ')[0];
  if(!f)return '';
  const own=thing?'si':'mi',attach=x=>spec.liking?x.replace(/r?e$/,m=>m==='re'?'r':'')+'mi':reflexive?x.slice(0,-2)+own:x;
  // "Il cane abbaia", but "mi piace il film".
  const say=verb=>spec.liking?me+verb+' '+subject:(subject?subject+' ':'')+verb+end;
  let text;
  if(t==='inf')text=spec.liking?`può ${attach(v)} ${subject}`:thing?say('può '+attach(v)):`${spec.unwanted?'non ':''}voglio ${attach(v)}${end}`;
  else if(t==='ger'){
   if(spec.steady)text=spec.liking?`mi ${form(v,'pres',2)} ancora ${subject}`:say(form(v,'pres',person).split(' / ')[0]+' ancora');
   else{const ger=form(ITALIAN.baseVerb(v),'ger');text=say((reflexive?own+' ':'')+(thing?'sta ':'sto ')+ger)}
  }
  else text=say(t==='sub'&&!thing?'io '+f:f);
  return upperFirst((t==='impf'&&spec.steady?'Prima {}.':FRAMES[t]).replace('{}',()=>text)).replace(/'/g,'’');
 };
 Object.assign(EXAMPLE_STUDY,{
  lines:ITALIAN_EXAMPLES,own:{},tenses:{pp:'pret',subimpf:'subra'},
  gloss:(v,language)=>LOCALES[language].italian.glosses[v]||'',
  translations:language=>{const l=LOCALES[language];return l.italian.examples||=Object.assign({},l.examples,{nouns:{...l.examples.nouns,...l.italian.exampleNouns},phrases:l.italian.examplePhrases,own:{}})}
 });
}
