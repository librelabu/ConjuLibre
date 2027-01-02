// SPDX-License-Identifier: GPL-3.0-only
// Example sentences for each French verb page. See data/verb-examples-fr.js for the sentence endings.
// Nouns shared with Spanish and Italian come from their lists; locales/<id>/french-examples.js adds the rest and the verb phrases.
if(STUDY_LANG==='fr'){
 const FRAMES={
  pres:'Aujourd’hui, {}.',pp:'Hier, {}.',impf:'Pendant que {}, le téléphone a sonné.',pqp:'Tu savais que {}.',rem:'Ce jour-là, {}.',fut:'Demain, {}.',
  cond:'Dans cette situation, {}.',sub:'Il est possible que {}.',cmd:'{}.',neg:'{}.',inf:'{}.',ger:'{}.',part:'{}.'
 };
 const noun=id=>FRENCH_EXAMPLE_NOUNS[id]??LOCALES.fr.examples.nouns[id]??LOCALES.fr.italian.exampleNouns[id]??'';
 const FEMININE=/^(?:la |ma |l’(?:eau|entreprise|économie|énergie|humidité|équipe|étiquette|aventure|œuvre|abeille|encre|herbe|image|histoire|idée|erreur|odeur|étoile|occasion|équation|affection)$)/,PLURAL=/^(?:les|mes) /;
 const contract=s=>s.replace(/(^| )de le /g,'$1du ').replace(/(^| )de les /g,'$1des ').replace(/(^| )à le /g,'$1au ').replace(/(^| )à les /g,'$1aux ').replace(/(^| )de (?=(?:des|du|de la|de l’)\b)/g,'$1').replace(/(^| )de (?=[aeiouéèêh])/g,(m,a,at,text)=>FRENCH.vowel(text.slice(at+m.length))?a+'d’':m);
 // I am masculine in the examples; a thing follows its own gender. Reflexive "mis(e)" and "allé(e)s" are written out.
 const agree=(text,subject)=>FRENCH.agreed(text,PLURAL.test(subject)?/ordures|fleurs|pièces/.test(subject)?'elles':'ils':FEMININE.test(subject)?'elle':'il');
 // The object stands between "se laver" and its place, but short adverbs go before a participle: j’ai beaucoup appris.
 const SHORT=new Set(['beaucoup','bien','mal']);
 EXAMPLE_STUDY.sentence=(v,t,spec)=>{
  const reflexive=FRENCH.reflexive(v),rain=FRENCH.impersonal(v),thing=!!spec.subject&&!rain,subject=rain?'il':thing&&spec.subject!=='_'?noun(spec.subject):'';
  const third=thing||rain,person=t==='cmd'||t==='neg'?1:third?PLURAL.test(subject)?5:2:0;
  const base=FRENCH.baseVerb(v),object=noun(spec.noun),me=spec.liking;
  const place=spec.preposition==='con'||spec.preposition==='c'?'avec':spec.preposition;
  const filled=place.includes('_')?place.replace('_',object):(place?place+' ':'')+object;
  const adverb=SHORT.has(filled.trim())?' '+filled.trim():'',end=!adverb&&filled.trim()?contract(' '+filled.trim()):'';
  // With two auxiliaries, a direct object takes avoir: "j’ai monté l’escalier", but "je suis monté".
  // No article survives a negative command: ne bois pas de vin.
  const negated=f=>f.replace(/^ (?:du |de la |des |un |une |de l’)/,m=>m===' de l’'?' d’':' de ').replace(/^ de (?=[aeiouéèêh])/,(m,at,text)=>FRENCH.vowel(text.slice(m.length))?' d’':m);
  const direct=!!object&&!place&&/^(?:le |la |l’|les |un |une |des |du |mon |ma |mes )/.test(object);
  const past=tense=>{
   const both=form(v,tense,person).split(' / '),f=agree(direct&&both[1]||both[0],subject);
   return adverb?f.replace(/ (?=[^ ]+$)/,()=>adverb+' '):f+end;
  };
  const simple=tense=>{const f=form(v,tense,person).split(' / ')[0];return f&&f+adverb+(tense==='neg'&&!place?negated(end):end)};
  // "il me plaît": the person who feels it is me.
  const liked=f=>FRENCH.elide('me',f);
  const say=f=>{const verb=me?liked(f):f;return subject?subject+' '+verb:FRENCH.subject('je',verb)+(/^j’/.test(FRENCH.subject('je',verb))?'':' ')+verb};
  let text;
  if(t==='inf'){
   const verb=(reflexive&&!third?v===FRENCH.AWAY?'m’en aller':FRENCH.elide('me',base):me?liked(v):v)+adverb+(spec.unwanted&&!third&&!place?negated(end):end);
   text=third?`${subject||'cela'} ${PLURAL.test(subject)?'peuvent':'peut'} ${verb}`:`${spec.unwanted?'je ne veux pas':'je veux'} ${verb}`;
   if(adverb)text=text.replace(/ ([^ ]+) (bien|mal)$/,' $2 $1');
  }else if(t==='ger'){
   const ger=form(base,'ger')||FRENCH.form(base,'ger');if(rain||!ger||spec.subject==='_')return '';
   const own=reflexive?v===FRENCH.AWAY?(third?'s’en ':'m’en ')+ger:FRENCH.elide(third?'se':'me',ger):me?liked(ger):ger;
   text=`en ${own}${adverb}${end}, ${subject?subject+(PLURAL.test(subject)?' ont':' a'):'j’ai'} surpris tout le monde`;
  }else if(['pp','pqp','part'].includes(t)){const f=past(t==='part'?'pp':t);if(!f)return '';text=say(f)}
  else{const f=simple(t);if(!f)return '';text=t==='cmd'||t==='neg'?f.replace(/chez moi$/,'chez toi').replace(/ m(?=(?:on|a|es) )/g,' t'):say(f)}
  const frame=(t==='impf'&&spec.steady?'Avant, {}.':FRAMES[t]).replace('{}',()=>text);
  return upperFirst(frame).replace(/que (?=(?:il|elle|un|une)\b)/,'qu’').replace(/'/g,'’');
 };
 Object.assign(EXAMPLE_STUDY,{
  lines:FRENCH_EXAMPLES,own:{},tenses:{pp:'pret',ger:'by'},
  gloss:(v,language)=>LOCALES[language].french.glosses[v]||'',
  translations:language=>{const l=LOCALES[language];return l.french.examples||=Object.assign({},l.examples,{nouns:{...l.examples.nouns,...(language==='it'?ITALIAN_EXAMPLE_NOUNS:l.italian.exampleNouns),...l.french.exampleNouns},phrases:l.french.examplePhrases,own:{}})}
 });
}
