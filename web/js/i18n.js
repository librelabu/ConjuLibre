// SPDX-License-Identifier: GPL-3.0-only
// App language (interface) and card language (meanings, grammar cards, explanations).
// Study keys, Spanish forms and saved progress never depend on either choice.
const LANGUAGES=Object.keys(LOCALES);
let appLang='en',cardLang='en';
// English originals; other languages are layered on top, so anything untranslated stays English.
const ENGLISH=JSON.parse(JSON.stringify({T,NOTES,REFERENCE_DATA,REGULAR_RULES,REGULAR_EXTRA,GRAMMAR_GROUPS,USAGE_CLOZE,TOUR,FAMILIES,VOCABULARY:VOCABULARY.map(d=>d.name)}));
function appTag(){return LOCALES[appLang].tag}
function message(key,vars){
 const own=Object.hasOwn(LOCALES[appLang].messages,key),m=LOCALES[own?appLang:'en'].messages[key];
 if(m===undefined)return key;
 if(typeof m==='string')return m;
 // Counts may already be formatted, such as 1,000 or 1.000.
 const n=Number(String(vars?.n??0).replace(/\D/g,''));
 return m[new Intl.PluralRules(LOCALES[own?appLang:'en'].tag).select(n)]??m.other;
}
function messageValue(name,vars){
 if(vars&&Object.hasOwn(vars,name))return String(vars[name]);
 return name==='language'?message('language.'+cardLang):'{'+name+'}';
}
// Plain text, for dialogs and values that are escaped later.
function tr(key,vars){return message(key,vars).replace(/\{(\w+)\}/g,(_,name)=>messageValue(name,vars))}
// Escaped text for HTML. Entries in html are trusted markup: an opening tag for {x}…{/x}, or a fragment.
function trh(key,vars,html={}){
 return H(message(key,vars)).replace(/\{(\/?)(\w+)\}/g,(_,close,name)=>close?'</'+/^<(\w+)/.exec(html[name])[1]+'>':Object.hasOwn(html,name)?html[name]:H(messageValue(name,vars)));
}
// Abbreviated button text keeps the full word for screen readers.
function fullLabel(shown,full){return full&&full!==shown?` aria-label="${H(full)}"`:''}
function validLanguage(id){return id==='system'||Object.hasOwn(LOCALES,id)}
function systemLanguage(){
 const wanted=navigator.languages?.length?navigator.languages:[navigator.language||'en'];
 return wanted.map(x=>String(x).toLowerCase().split('-')[0]).find(x=>Object.hasOwn(LOCALES,x))||'en';
}
function resolveLanguage(id){return id!=='system'&&Object.hasOwn(LOCALES,id)?id:systemLanguage()}
// Meanings cannot be in the studied language itself: fall back to the app language, then English.
function resolveCardLanguage(){
 return [state.settings.cardLanguage,state.settings.appLanguage].map(resolveLanguage).find(l=>l!==STUDY_LANG)||'en';
}

// Verb meanings. Each language decides how to write an infinitive.
function verbSense(id){
 const base=baseVerb(id),pick=(l,g)=>g.pronominal?.[base]?.[id===base?0:1]||(id===base||!PRONOMINAL_VARIANTS.has(base)?g.glosses?.[base]:undefined);
 const own=cardLang==='en'?undefined:pick(cardLang,LOCALES[cardLang]);
 const gloss=own||pick('en',{glosses:GLOSSES,pronominal:PRON_FORMS})||'',pattern=(own?LOCALES[cardLang]:LOCALES.en).infinitive;
 const separator=own&&LOCALES[cardLang].separator||'; ',write=g=>pattern.replace('{meaning}',()=>g);
 return {meaning:write(gloss.split('; ').join(separator)),search:gloss.split('; ').map(write).join('; ')};
}
function verbMeaning(v){return byVerb[v]?.meaning||verbSense(v).meaning}

function localizeContent(){
 const app=LOCALES[appLang],cards=LOCALES[cardLang];
 T.forEach((t,i)=>{const source=ENGLISH.T[i];t[1]=app.tenses?.[t[0]]||source[1];t[3]=app.moods?.[source[3]]||source[3]});
 TOUR.forEach((_,i)=>{TOUR[i]=app.tour?.[i]||ENGLISH.TOUR[i]});
 GRAMMAR_GROUPS.forEach((g,i)=>{g.name=app.groups?.[g.id]||ENGLISH.GRAMMAR_GROUPS[i].name});
 VOCABULARY.forEach((d,i)=>{d.name=app.vocabulary?.names?.[d.id]||ENGLISH.VOCABULARY[i]});
 FAMILIES.forEach((f,i)=>{const source=ENGLISH.FAMILIES[i];f.title=app.families?.[f.id]||source.title;f.note=cards.familyNotes?.[f.id]||source.note});
 for(const [id,[use,example,meaning]] of Object.entries(ENGLISH.NOTES)){const own=cards.notes?.[id];NOTES[id]=[own?.[0]||use,example,own?.[1]||meaning]}
 for(const [id,rule] of Object.entries(ENGLISH.REGULAR_RULES))REGULAR_RULES[id]=cards.regularRules?.[id]||rule;
 for(const [id,[prompt,gap,answer]] of Object.entries(ENGLISH.USAGE_CLOZE))USAGE_CLOZE[id]=[cards.cloze?.[id]||prompt,gap,answer];
 // Topic translations are [title, rule, note, example meanings]; meanings follow the English example order.
 const topic=(source,own)=>{const [title,rule,examples,note,...rest]=source;return own?[own[0]||title,own[1]||rule,examples.map((ex,i)=>[ex[0],own[3]?.[i]||ex[1],...ex.slice(2)]),own[2]??note,...rest]:source};
 REGULAR_EXTRA.forEach((_,i)=>{REGULAR_EXTRA[i]=topic(ENGLISH.REGULAR_EXTRA[i],cards.regularExtra?.[i])});
 for(const [id,title,hint,topics] of ENGLISH.REFERENCE_DATA){
  const section=refById[id];
  section[1]=app.sections?.[id]?.[0]||title;
  section[2]=id==='patterns'?tr('reference.patternsHint'):app.sections?.[id]?.[1]||hint;
  // Word patterns compare Spanish with the card language, so a language supplies its own topics.
  section[3]=id==='patterns'&&cards.patterns||topics.map(t=>topic(t,cards.topics?.[id+':'+t[4]]));
 }
 REGULAR_TOPICS.splice(0,REGULAR_TOPICS.length,...regularTopics());
 refById.regular[1]=tr('regular.title');refById.regular[2]=tr('regular.hint');
 for(const [id,g] of Object.entries(GRAMMAR_BY_ID))BUILTIN_CARDS[id]=grammarCards(g);
 for(const [id,d] of Object.entries(VOCAB_BY_ID))VOCAB_CARDS[id]=vocabularyCards(d);
 if(genericCard)genericCard=allSetCards(activeSet).find(c=>c.id===genericCard.id)||null;
 for(const x of verbs)Object.assign(x,verbSense(x.v));
}
function applyLanguages(){
 const app=resolveLanguage(state.settings.appLanguage),cards=resolveCardLanguage();
 document.querySelector('.region').textContent={es:'ES · España',it:'IT · Italia',fr:'FR · France'}[STUDY_LANG];
 if(app===appLang&&cards===cardLang){document.title=tr('app.title');return}
 appLang=app;cardLang=cards;localizeContent();
 sendNativeMessages();
 if(typeof renderUpdateNotice==='function')renderUpdateNotice();
 document.documentElement.lang=app;document.title=tr('app.title');
 document.querySelector('.nav')?.setAttribute('aria-label',tr('nav.label'));
 document.querySelectorAll('.nav button').forEach(b=>{const full=tr('nav.'+b.dataset.page);if(b.lastChild)b.lastChild.textContent=b.dataset.page==='settings'?tr('short.settings'):full;b.setAttribute('aria-label',full)});
}
// The Android wrapper shows a few messages itself; it falls back to English without these.
function sendNativeMessages(){
 const texts=Object.fromEntries(Object.keys(LOCALES.en.messages).filter(k=>k.startsWith('native.')).map(k=>[k.slice(7),tr(k)]));
 window.ConjuLibreFiles?.setMessages?.(JSON.stringify({...texts,importSize:tr('error.size')}));
}
function setLanguage(setting,value){
 if(!['appLanguage','cardLanguage'].includes(setting)||!validLanguage(value))return;
 clearUndo();stopPronunciation();
 const previous=state.settings[setting];state.settings[setting]=value;
 if(!save()){state.settings[setting]=previous;alert(tr('error.preference'))}
 applyLanguages();render();
 document.getElementById(setting)?.focus?.({preventScroll:true});
}
function studyLanguageFieldHTML(){
 const name=id=>tr('language.'+id)+(id==='es'?'':' (Beta)');
 return languageFieldHTML('studyLanguage','study',upperFirst(name(STUDY_LANG)),'setStudyLanguage(this.value)',STUDY_LANGUAGES.map(id=>`<option value="${id}" ${id===STUDY_LANG?'selected':''}>${H(upperFirst(name(id)))}</option>`).join(''));
}
// Each button shows the language in use. The real select lies invisibly on top, so a tap opens the device's own list.
function languageFieldHTML(id,name,shown,change,options){
 return `<div class="language-field"><div class="language-label"><label for="${id}">${trh('language.'+name+'Short')}</label><button class="info-button" id="${id}-info" aria-expanded="false" aria-controls="languageHint" aria-label="${trh('language.info',{name:tr('language.'+name)})}" onclick="toggleLanguageHint('${id}')"><span aria-hidden="true">i</span></button></div><div class="language-button"><span aria-hidden="true">${H(shown)}</span><select id="${id}" aria-label="${trh('language.'+name)}" onchange="${change}">${options}</select></div></div>`;
}
function languageFieldsHTML(){
 return [['appLanguage','app',appLang,systemLanguage()],['cardLanguage','cards',cardLang,systemLanguage()===STUDY_LANG?'en':systemLanguage()]].map(([id,name,used,system])=>{
  const choices=['system',...LANGUAGES.filter(l=>id==='appLanguage'||l!==STUDY_LANG)],chosen=choices.includes(state.settings[id])?state.settings[id]:used;
  return languageFieldHTML(id,name,LOCALES[used].name,`setLanguage('${id}',this.value)`,choices.map(l=>`<option value="${l}" ${chosen===l?'selected':''}>${l==='system'?trh('language.system',{name:LOCALES[system].name}):H(LOCALES[l].name+(LOCALES[l].beta?' (Beta)':''))}</option>`).join(''));
 }).join('');
}
function toggleLanguageHint(id){
 const hint=document.getElementById('languageHint'),open=hint.hidden||hint.dataset.about!==id;
 hint.dataset.about=id;hint.hidden=!open;hint.textContent=open?tr({studyLanguage:'language.studyHint',appLanguage:'language.appHint',cardLanguage:'language.cardsHint'}[id]):'';
 for(const other of ['studyLanguage','appLanguage','cardLanguage'])document.getElementById(other+'-info').setAttribute('aria-expanded',String(open&&other===id));
}
function languagePanelHTML(){return LANGUAGES.length>1?`<section class="panel" id="languageSettings"><h2>${trh('language.title')}</h2><div class="language-fields">${studyLanguageFieldHTML()}${languageFieldsHTML()}</div><p class="muted" id="languageHint" role="status" hidden></p>${LOCALES[appLang].beta||LOCALES[cardLang].beta?`<p class="muted">${trh('language.beta',{},{repo:'<a href="https://github.com/librelabu/ConjuLibre/issues">'})}</p>`:''}</section>`:''}
// Closing line of the tour: which languages are in use and where to change them.
function languageNoteHTML(){
 if(LANGUAGES.length<2)return '';
 const app=tr('language.'+appLang),cards=tr('language.'+cardLang);
 return `<p id="tourLanguage">${app===cards?trh('language.noteSame',{name:app}):trh('language.noteDifferent',{app,cards})}</p>`;
}
