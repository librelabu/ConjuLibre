// SPDX-License-Identifier: GPL-3.0-only
// Example sentences for each verb page. The studied form always comes from the conjugation model.
// See data/verb-examples.js for how each verb gets its sentence ending.
// Each studied language supplies its own sentence endings, nouns and sentence builder; verb-examples-it.js replaces
// these with Italian. `tenses` names the tense to translate with, where the languages in locales/ use another ID.
const EXAMPLE_STUDY={
 lines:VERB_EXAMPLES,own:OWN_EXAMPLES,sentence:(v,t,spec)=>spanishExample(v,t,spec),tenses:{},
 translations:language=>LOCALES[language].examples,gloss:(v,language)=>spanishGloss(v,language)
};
const EXAMPLE_FRAMES={
 pres:'Hoy {}.',pret:'Ayer {}.',impf:'Mientras {}, sonó el teléfono.',fut:'Mañana {}.',cond:'En esa situación, {}.',
 sub:'Es posible que {}.',subra:'Si {}, te lo diría.',subse:'Nadie esperaba que {}.',subf:'Si {}, se aplicará esta norma.',cmd:'{}.',neg:'{}.',inf:'{}.',ger:'{}.',part:'{}.'
};
const upperFirst=s=>s.charAt(0).toUpperCase()+s.slice(1);
const verbExample={};
function exampleSpec(v){
 const line=EXAMPLE_STUDY.lines[v];if(!line)return null;
 if(verbExample[v])return verbExample[v];
 let [text,flags='']=line.split('/'),subject=null;
 if(text.startsWith('T:')){const at=text.indexOf('+');subject=at<0?text.slice(2):text.slice(2,at);text=at<0?'':text.slice(at+1)}
 const colon=text.indexOf(':'),preposition=colon<0?'':text.slice(0,colon),noun=colon<0?text:text.slice(colon+1);
 return verbExample[v]={subject,preposition,noun:noun==='-'?'':noun,steady:flags.includes('s'),unwanted:flags.includes('x'),noCommand:!!subject||flags.includes('n'),liking:flags.includes('me')};
}
function exampleNoun(id){return (EXAMPLE_NOUNS[id]||'').replace('*','')}
function spanishExample(v,t,spec){
 const base=baseVerb(v),pronominal=isPronominal(v),subject=spec.subject&&spec.subject!=='_'?exampleNoun(spec.subject):'';
 const person=spec.subject||t==='subf'?2:t==='cmd'||t==='neg'?1:0;
 const noun=exampleNoun(spec.noun),personal=!spec.preposition&&(EXAMPLE_NOUNS[spec.noun]||'').endsWith('*');
 const preposition=spec.preposition==='c'?'con':personal?'a':spec.preposition;
 const end=noun?' '+(preposition?preposition+' ':'')+noun:'',ending=end.replace(/ a el /,' al ').replace(/ de el /,' del ');
 let f=t==='inf'?base:form(v,t,person).split(' / ')[0];
 if(!f)return '';
 const me=spec.liking?'me ':'';
 // With a thing as the subject: "ladra el perro", but "el perro muerde el mueble".
 const clause=verb=>subject?ending?subject+' '+me+verb+ending:me+verb+' '+subject:me+verb+ending;
 let text;
 if(t==='inf')text=spec.subject?`${subject&&!me?subject+' ':''}${me}puede ${f}${ending}${me?' '+subject:''}`:`${spec.unwanted?'no ':''}quiero ${f}${pronominal?'me':''}${ending}`;
 else if(t==='ger'){if(pronominal)f=f.replace(/se$/,'me');const be=spec.steady?(spec.subject?'sigue':'sigo'):spec.subject?'está':'estoy';text=subject&&!me?`${subject} ${be} ${f}${ending}`:`${me}${be} ${f}${me?' '+subject:ending}`}
 else if(t==='part'){const has=(pronominal?'me ':'')+me+(spec.subject?'ha ':'he ');text=subject&&!me?`${subject} ${has}${f}${ending}`:`${has}${f}${me?' '+subject:ending}`}
 else if(t==='subf'&&!spec.subject)text='alguien '+f+ending;
 else text=clause(f);
 const frame=t==='impf'&&spec.steady?'Antes {}.':EXAMPLE_FRAMES[t];
 return upperFirst(frame.replace('{}',()=>text));
}
function spanishGloss(v,language){
 const base=baseVerb(v),g=language==='en'?{glosses:GLOSSES,pronominal:PRON_FORMS}:LOCALES[language];
 return (v!==base&&PRONOMINAL_VARIANTS.has(base)?g.pronominal?.[base]?.[1]:g.glosses?.[base])||'';
}
// The first sense of a verb is its default translation; a language can choose a better one for the example.
// A phrase ending in ! is complete as it stands and takes no noun: "se tromper de chemin!".
function examplePhrase(v,language){
 return EXAMPLE_STUDY.translations(language).phrases[v]||EXAMPLE_STUDY.gloss(v,language).split(';')[0].replace(/ ?\([^)]*\)/g,'').trim();
}
// Returns [studied language, translation], or null where the verb is not normally used in that form.
function exampleFor(v,t){
 const language=LOCALES[cardLang].examples&&cardLang!==STUDY_LANG?cardLang:'en',examples=EXAMPLE_STUDY.translations(language);
 const own=EXAMPLE_STUDY.own[v];
 if(own)return own[t]?[own[t],examples.own?.[v]?.[t]||EXAMPLE_STUDY.translations('en').own[v][t]]:null;
 const spec=exampleSpec(v);
 if(!spec||spec.noCommand&&(t==='cmd'||t==='neg'))return null;
 const studied=EXAMPLE_STUDY.sentence(v,t,spec);if(!studied)return null;
 const noun=id=>(examples.nouns[id]??''),object=noun(spec.noun);
 const thing=spec.subject&&(spec.subject==='_'?'_':noun(spec.subject));
 // "Me gusta la película": the thing liked becomes the object, except in Italian and Spanish ("mi piacere", "me gustar").
 const chosen=examplePhrase(v,language),whole=chosen.endsWith('!'),phrase=whole?chosen.slice(0,-1):chosen,swap=spec.liking&&!/^m[ie] /.test(phrase);
 const companion=!whole&&spec.preposition==='con'?object:'';
 return [studied,upperFirst(examples.sentence(EXAMPLE_STUDY.tenses[t]||t,{phrase,object:whole?'':swap?(/dolor|have a|avoir mal|avere mal|haben$/.test(phrase)?'':thing):companion?'':object,companion,subject:swap?null:thing,steady:spec.steady,unwanted:spec.unwanted&&!spec.liking,liking:spec.liking}))];
}
