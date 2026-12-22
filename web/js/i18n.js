// SPDX-License-Identifier: GPL-3.0-only
// App language (interface) and card language (meanings, grammar cards, explanations).
// Study keys, Spanish forms and saved progress never depend on either choice.
const LANGUAGES=Object.keys(LOCALES);
let appLang='en',cardLang='en';
// English originals; other languages are layered on top, so anything untranslated stays English.
const ENGLISH=JSON.parse(JSON.stringify({T,NOTES,REFERENCE_DATA,REGULAR_RULES,REGULAR_EXTRA,GRAMMAR_GROUPS,USAGE_CLOZE,TOUR,FAMILIES}));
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
 if(genericCard)genericCard=allSetCards(activeSet).find(c=>c.id===genericCard.id)||null;
 for(const x of verbs)Object.assign(x,verbSense(x.v));
}
function applyLanguages(){
 const app=resolveLanguage(state.settings.appLanguage),cards=resolveLanguage(state.settings.cardLanguage);
 if(app===appLang&&cards===cardLang)return;
 appLang=app;cardLang=cards;localizeContent();
 sendNativeMessages();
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
function languageFieldsHTML(){
 const system=LOCALES[systemLanguage()].name;
 return [['appLanguage','language.app','language.appHint'],['cardLanguage','language.cards','language.cardsHint']].map(([id,label,hint])=>`<label class="launch-choice" for="${id}"><span>${trh(label)}</span><select id="${id}" aria-describedby="${id}-hint" onchange="setLanguage('${id}',this.value)">${['system',...LANGUAGES].map(l=>`<option value="${l}" ${state.settings[id]===l?'selected':''}>${l==='system'?trh('language.system',{name:system}):H(LOCALES[l].name+(LOCALES[l].beta?' (Beta)':''))}</option>`).join('')}</select></label><p class="muted" id="${id}-hint">${trh(hint)}</p>`).join('');
}
function languagePanelHTML(){return LANGUAGES.length>1?`<section class="panel" id="languageSettings"><h2>${trh('language.title')}</h2>${languageFieldsHTML()}<p class="muted">${trh('language.spanish')}${LOCALES[appLang].beta||LOCALES[cardLang].beta?' '+trh('language.beta',{},{repo:'<a href="https://github.com/librelabu/ConjuLibre/issues">'}):''}</p></section>`:''}
// Closing line of the tour: which languages are in use and where to change them.
function languageNoteHTML(){
 if(LANGUAGES.length<2)return '';
 const app=tr('language.'+appLang),cards=tr('language.'+cardLang);
 return `<p id="tourLanguage">${app===cards?trh('language.noteSame',{name:app}):trh('language.noteDifferent',{app,cards})}</p>`;
}
