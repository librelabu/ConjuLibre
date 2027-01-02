// SPDX-License-Identifier: GPL-3.0-only
// The studied language: Spanish, or Italian or French when chosen in Settings. Changing it reloads the app.
// Loaded before i18n.js, which copies the content in use, so the other languages’ content is put in place here.
const STUDY_LANGUAGES=['es','it','fr'];
// Where each language keeps its texts in LOCALES and its progress in stored data and backups.
const STUDY_KEYS={it:'italian',fr:'french'};
const STUDY_LANG=(()=>{try{const id=JSON.parse(localStorage.getItem('conjulibre-es-v1'))?.studyLanguage;return STUDY_LANGUAGES.includes(id)?id:'es'}catch(e){return 'es'}})();
const STUDY_TAG={es:'es-ES',it:'it-IT',fr:'fr-FR'}[STUDY_LANG];
// What a backup may contain for each language, whichever one is in use.
const STUDY_CONTENT={
 es:{verbs:new Set([...WORDS,...[...PRONOMINAL_VARIANTS].map(v=>v+'se')]),tenses:new Set(T.map(t=>t[0])),people:12,limits:[50,100,200,300,500,1000,1500,2000]},
 it:{verbs:new Set(ITALIAN_DATA.verbs.map(v=>v[0])),tenses:new Set(ITALIAN_DATA.tenses.map(t=>t[0])),people:8,limits:[50,100,200,300,500,1000,1500,2000]},
 fr:{verbs:new Set(FRENCH_DATA.verbs.map(v=>v[0])),tenses:new Set(FRENCH_DATA.tenses.map(t=>t[0])),people:9,limits:[50,100,200,300,500,1000,1500,2000]}
};
// The studied language’s own data, or null for Spanish, which is what the files hold to begin with.
const STUDY_DATA={it:ITALIAN_DATA,fr:FRENCH_DATA}[STUDY_LANG]||null;
if(STUDY_DATA){
 const fill=(list,items)=>list.splice(0,list.length,...items);
 const swap=(object,entries)=>{for(const k of Object.keys(object))delete object[k];Object.assign(object,entries)};
 const key=STUDY_KEYS[STUDY_LANG],en=LOCALES.en[key];
 fill(WORDS,STUDY_DATA.verbs.map(v=>v[0]));PRONOMINAL_VARIANTS.clear();
 fill(T,STUDY_DATA.tenses);
 swap(GLOSSES,en.glosses);swap(PRON_FORMS,{});
 swap(NOTES,Object.fromEntries(Object.entries(en.notes).map(([id,[use,meaning]])=>[id,[use,STUDY_DATA.examples[id],meaning]])));
 swap(REGULAR_RULES,en.regularRules);
 // Grammar sets and sections are the ones Spanish has, with topics of their own.
 fill(REGULAR_EXTRA,en.regularExtra);fill(VOCABULARY,en.vocabulary);
 const hints=STUDY_DATA.sectionHints;
 fill(REFERENCE_DATA,en.reference.map(([id,title,hint,topics])=>[id,title,hints[id]||hint,topics]));
 // A fill-in card takes its prompt and answer from one of the topic's examples.
 const topicAt=Object.fromEntries(REFERENCE_DATA.flatMap(([id,,,topics])=>topics.map(t=>[id+':'+t[4],t])));
 swap(USAGE_CLOZE,Object.fromEntries(Object.entries(en.cloze).map(([id,[gap,n]])=>{const [answer,prompt]=topicAt[id][2][n];return [id,[prompt,gap,answer]]})));
 fill(FAMILIES,Object.entries(STUDY_DATA.families).map(([id,verbs])=>({id,title:en.families[id],note:en.familyNotes[id],verbs})));
 swap(familyById,Object.fromEntries(FAMILIES.map(f=>[f.id,f])));
 for(const locale of Object.values(LOCALES)){
  const own=locale[key];if(!own)continue;
  Object.assign(locale.messages,own.messages);
  const sections=locale.sections&&Object.fromEntries(Object.entries(locale.sections).map(([id,[title,hint]])=>[id,[title,hints[id]||hint]]));
  const cloze=own.topics&&Object.fromEntries(Object.entries(en.cloze).map(([id,[,n]])=>[id,own.topics[id][3][n]]));
  Object.assign(locale,{sections,cloze,glosses:own.glosses,pronominal:{},notes:own.notes,regularRules:own.regularRules,regularExtra:own.regularExtra,patterns:own.patterns,topics:own.topics,vocabulary:own.vocabulary,families:own.families,familyNotes:own.familyNotes,tenses:own.tenses,moods:own.moods||locale.moods});
 }
}
// Progress, decks and practice settings belong to one studied language; everything else is shared.
// Stored data and backups always keep Spanish at the top level, where every version of the app expects it,
// Italian under `italian` and French under `french`. While another language is studied, the Spanish part waits here
// untouched, and the third language stays in the state as it was stored.
const STUDY_PARTS=['history','total','correct','daily','activity','study'];
const PRACTICE_SETTINGS=['deckMode','reviewTenses','familyId','savedVerbs','verbForm','verbPrompt','limit','type','tenses','people','overrides'];
let waitingSpanish=null;
const pickKeys=(object,keys)=>Object.fromEntries(keys.filter(k=>object&&Object.hasOwn(object,k)).map(k=>[k,object[k]]));
const omitKeys=(object,keys)=>Object.fromEntries(Object.entries(object||{}).filter(([k])=>!keys.includes(k)));
function studySlice(data){return {...pickKeys(data,STUDY_PARTS),settings:pickKeys(data.settings,PRACTICE_SETTINGS)}}
// Turn stored data into the state in use.
function openStudy(stored){
 if(STUDY_LANG==='es')return stored;
 waitingSpanish=studySlice(stored);
 const key=STUDY_KEYS[STUDY_LANG],own=stored[key]||{};
 return {...omitKeys(stored,[...STUDY_PARTS,key]),history:{},total:0,correct:0,daily:{date:'',count:0},...pickKeys(own,STUDY_PARTS),
  settings:{...omitKeys(stored.settings,PRACTICE_SETTINGS),...pickKeys(own.settings,PRACTICE_SETTINGS)}};
}
// Turn the state in use into the form that is stored and exported.
function packStudy(data){
 if(STUDY_LANG==='es'||!waitingSpanish)return data;
 return {...omitKeys(data,STUDY_PARTS),...pickKeys(waitingSpanish,STUDY_PARTS),settings:{...omitKeys(data.settings,PRACTICE_SETTINGS),...waitingSpanish.settings},[STUDY_KEYS[STUDY_LANG]]:studySlice(data)};
}
function setStudyLanguage(id){
 if(!STUDY_LANGUAGES.includes(id)||id===STUDY_LANG)return;
 clearUndo();stopPronunciation();syncDay();
 const previous=state.studyLanguage;state.studyLanguage=id;
 if(!save()){state.studyLanguage=previous;alert(tr('error.preference'));if(page==='settings')renderSettings();return}
 persistCurrentRoute();location.reload();
}
