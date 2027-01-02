// SPDX-License-Identifier: GPL-3.0-only
// Two invented languages expose untranslated text and mixed-up app/card languages:
// every app-language letter becomes ж and every card-language letter becomes ω.
const assert=require('node:assert/strict');
const {scripts,read}=require('../scripts/lib/web-source.cjs');
const {boot,profile,visit}=require('./helpers/screens.cjs');
const ids=require('./fixtures/grammar-ids-v1.1.2.json'),sets=Object.keys(ids);
const inject=`{
 const fake=c=>s=>String(s).replace(/\\{\\/?\\w+\\}|\\p{L}/gu,x=>x[0]==='{'?x:c);
 const every=(o,f)=>typeof o==='string'?f(o):Array.isArray(o)?o.map(x=>every(x,f)):Object.fromEntries(Object.entries(o).map(([k,v])=>[k,every(v,f)]));
 const topics=f=>Object.fromEntries(REFERENCE_DATA.flatMap(([id,,,list])=>list.map(t=>[id+':'+t[4],[f(t[0]),f(t[1]),f(t[3]),t[2].map(e=>f(e[1]))]])));
 const make=c=>{const f=fake(c);return {name:f('Name'),tag:'de-DE',infinitive:'{meaning}',messages:{...every(LOCALES.en.messages,f),'language.xx':f('lang'),'language.yy':f('lang')},
  tenses:Object.fromEntries(T.map(t=>[t[0],f(t[1])])),moods:Object.fromEntries(T.map(t=>[t[3],f(t[3])])),tour:TOUR.map(t=>[f(t[0]),f(t[1]),f('alt')]),vocabulary:{names:Object.fromEntries(VOCABULARY.map(d=>[d.id,f(d.name)])),meanings:Object.fromEntries(VOCABULARY.map(d=>[d.id,Object.fromEntries(d.cards.map(c=>[c[0],f(c[2])]))])),notes:Object.fromEntries(VOCABULARY.map(d=>[d.id,Object.fromEntries(d.cards.filter(c=>c[3]).map(c=>[c[0],f(c[3])]))]))},groups:Object.fromEntries(GRAMMAR_GROUPS.map(g=>[g.id,f(g.name)])),families:Object.fromEntries(FAMILIES.map(x=>[x.id,f(x.title)])),familyNotes:Object.fromEntries(FAMILIES.map(x=>[x.id,f(x.note)])),
  sections:Object.fromEntries(REFERENCE_DATA.map(s=>[s[0],[f(s[1]),f(s[2])]])),topics:topics(f),notes:Object.fromEntries(Object.entries(NOTES).map(([k,n])=>[k,[f(n[0]),f(n[2])]])),regularRules:every(REGULAR_RULES,f),regularExtra:REGULAR_EXTRA.map(t=>[f(t[0]),f(t[1]),f(t[3]),t[2].map(e=>f(e[1]))]),cloze:Object.fromEntries(Object.entries(USAGE_CLOZE).map(([k,v])=>[k,f(v[0])])),
  examples:{nouns:{},phrases:{},sentence:()=>f('Example')},
  glosses:every(GLOSSES,f),pronominal:every(PRON_FORMS,f),patterns:[[f('Pattern'),f('Rule'),[['normalmente',f('normal'),c==='ж'?'xx-1':'yy-1']],'',c==='ж'?'xx-p':'yy-p']]}};
 LOCALES.xx=make('ж');LOCALES.yy=make('ω');
}`;
const start=(app,cards,options={})=>boot({scripts,read,inject,saved:{...profile(ids),settings:{...profile(ids).settings,appLanguage:app,cardLanguage:cards}},...options});
const visible=html=>html.replace(/^#.*$/gm,' ').replace(/<span class="(?:diff|solution-word)">([^<]*)<\/span>/g,'$1').replace(/<pre[\s\S]*?<\/pre>|<textarea[^>]*id="rankText"[\s\S]*?<\/textarea>/g,' ').replace(/<(\w+)[^>]*\blang="es"[^>]*>[\s\S]*?<\/\1>/g,' ').replace(/<\/?\w(?:"[^"]*"|[^">])*>/g,tag=>' '+[...tag.matchAll(/(?:aria-label|aria-valuetext|title|placeholder|alt)="([^"]*)"/g)].map(m=>m[1]).join(' ')+' ').replace(/&\w+;|&#\d+;/g,' ');

// 1. No English left on any screen or in any dialog. English-only words come from the source text itself.
const base=boot({scripts,read});
const spanish=new Set(base.run("[...verbs.map(v=>v.v),...P,...PL,...REGULAR_PEOPLE,...T.map(t=>t[2]),...REGULAR_EXTRA.map(t=>t[4]),...REFERENCE_DATA.flatMap(s=>s[3].flatMap(t=>t[2].map(e=>e[0]))),...Object.values(NOTES).map(n=>n[1]),...Object.values(USAGE_CLOZE).flatMap(v=>[v[1],v[2]])].join(' ')").toLowerCase().match(/\p{L}+/gu));
const allowed=new Set(['conjulibre','english','deutsch','français','italiano','español','han']); // product name, language name, a Spanish form read aloud
for(let d=1;d<8;d++)for(const o of [{weekday:'long'},{month:'long'}])allowed.add(new Date(2026,11,d).toLocaleDateString('de-DE',o).toLowerCase());
const found=new Map();
for(const android of [false,true])for(const [label,html] of visit(()=>start('xx','yy',{android}),sets)){
 for(const word of visible(html).match(/\p{L}{3,}/gu)||[]){const w=word.toLowerCase();if(/^[жω]+$/.test(w)||spanish.has(w)||allowed.has(w))continue;(found.get(w)||found.set(w,new Set()).get(w)).add(label)}
}
assert.equal(found.size,0,'Untranslated text: '+[...found].slice(0,20).map(([w,l])=>w+' ('+[...l][0]+')').join(', '));

// 2. The two choices are independent.
let app=start('xx','yy');
assert.match(app.run("byT.pres[1]"),/^ж+$/);assert.match(app.run("verbMeaning('ser')"),/^ω/);assert.match(app.run("verbMeaning('quedarse')"),/^ω/);
assert.match(app.run("setName('grammar:words')"),/^ж/);assert.match(app.run("refById.grammar[3][0][0]"),/^ω/);assert.match(app.run("refById.grammar[1]"),/^ж/);
assert.match(app.run("NOTES.pres[2]"),/^ω/);assert.equal(app.run("NOTES.pres[1]"),'Trabajo en Madrid.');
assert.match(app.labels[1].lastChild.textContent,/^ж+$/);assert.equal(app.node('root').lang,'xx');

// 3. First launch follows the device; existing English users keep English; old backups keep the current choice.
const langs=a=>[a.run('appLang'),a.run('cardLang')];
assert.deepEqual(langs(boot({scripts,read,inject,languages:['yy-ZZ','en']})),['yy','yy']);
assert.deepEqual(langs(boot({scripts,read,inject,languages:['pt-BR','xx-AA']})),['xx','xx']);
assert.deepEqual(langs(boot({scripts,read,inject,languages:['pt-BR']})),['en','en']);
assert.deepEqual(langs(boot({scripts,read,inject,saved:profile(ids),languages:['yy']})),['en','en']);
assert.deepEqual(langs(start('gone','xx',{languages:['yy']})),['yy','xx']);

// 4. The last tour screen names the languages in use; Settings changes them at once.
const last=a=>{a.run('startTour();advanceTour();advanceTour();advanceTour()');return a.node('tour').innerHTML};
app=boot({scripts,read,inject,languages:['en']});assert(!app.node('tour').innerHTML.includes('tourLanguage'));
assert(last(app).includes('Your app and card language is English. You can change this in Settings.'));
app.run("finishTour();page='settings';setLanguage('cardLanguage','yy')");assert.deepEqual(langs(app),['en','yy']);
assert.match(last(app),/Your app language is English and your card language is /);
app.run("finishTour();setLanguage('appLanguage','xx')");assert.deepEqual(langs(app),['xx','yy']);assert.match(app.node('main').innerHTML,/<h1>ж/);
assert.deepEqual(langs(boot({scripts,read,inject,saved:JSON.parse(app.memory['conjulibre-es-v1'])})),['xx','yy']);
// With one language there is nothing to choose.
app=boot({scripts:scripts.filter(name=>!/^locales\/(?!en\/)/.test(name)),read});assert(!last(app).includes('tourLanguage'));app.run('finishTour()');app.run("page='settings';render()");assert(!app.node('main').innerHTML.includes('languageSettings'));
app=start('en','en');app.run("page='settings';render()");assert(app.node('main').innerHTML.includes('languageSettings'));assert(!/\bbeta\b/i.test(app.node('main').innerHTML));
// Each info button explains its own language; a second tap closes it.
{
 const hint=app.node('languageHint'),tap=id=>app.run(`toggleLanguageHint('${id}')`);hint.hidden=true;
 tap('appLanguage');assert.equal(hint.hidden,false);const about=hint.textContent;assert(about);
 tap('cardLanguage');assert.equal(hint.hidden,false);assert.notEqual(hint.textContent,about);
 tap('cardLanguage');assert.equal(hint.hidden,true);
}

// 5. Switching back and forth restores English exactly and never loses progress or the current card.
const saved=profile(ids);saved.study.topics={'grammar:words':['patterns:j1e6h5','affixes:'+ids['grammar:words'].find(i=>i.startsWith('affixes:')).split(':')[1]]};
const content="[T,TOUR,NOTES,REFERENCE_DATA,REGULAR_RULES,REGULAR_EXTRA,USAGE_CLOZE,GRAMMAR_GROUPS,FAMILIES,BUILTIN_CARDS,VOCAB_CARDS,verbs]";
app=boot({scripts,read,inject,saved});
const before=app.read(content),progress=app.read('state.study');
app.run("chooseStudySet('grammar:connectors')");const cardId=app.run('genericCard.id');
app.run("setLanguage('cardLanguage','yy');setLanguage('appLanguage','xx')");
assert.equal(app.run('genericCard.id'),cardId);assert.match(app.run('genericCard.front'),/ω/);
assert.deepEqual(app.read("BUILTIN_CARDS['grammar:words'].filter(c=>c.section==='patterns').map(c=>c.id)"),['patterns:yy-p:yy-1']);
app.run("chooseStudySet('grammar:words');genericCard=setCards('grammar:words')[0];genericRevealed=true;rateGeneric(true)");
app.run("grammarConfig='grammar:words';toggleGrammarTopic('patterns:yy-p',true);setAllTopics(true)");
const stored=JSON.parse(app.memory['conjulibre-es-v1']);
assert(stored.study.topics['grammar:words'].includes('patterns:j1e6h5'),'Topic choice for another language was dropped');
const again=boot({scripts,read,inject,saved:stored});again.run("setLanguage('cardLanguage','en');setLanguage('appLanguage','en')");
assert.deepEqual(again.read(content),before);
for(const id of ['grammar:connectors','grammar:usage'])assert.deepEqual(again.read('state.study.progress')[id],progress.progress[id]);
for(const [id,h] of Object.entries(progress.progress['grammar:words'].cards))if(id.startsWith('patterns:'))assert.deepEqual(again.read("state.study.progress['grammar:words'].cards")[id],h);
assert.deepEqual(again.read('state.history'),app.read('state.history'));

// Choosing topics in one language includes the other language's word patterns until they are switched off.
app=start('en','yy');app.run("state.study.topics['grammar:words']=['patterns:j1e6h5']");
assert.deepEqual(app.read("[...new Set(setCards('grammar:words').map(c=>c.topicId))]"),['patterns:yy-p']);
app.run("grammarConfig='grammar:words';toggleGrammarTopic('patterns:yy-p',false)");assert.deepEqual(app.read("state.study.topics['grammar:words']"),[]);
app.run("setLanguage('cardLanguage','en')");assert.equal(app.run("setCards('grammar:words').length"),0);

// 6. Partial translations fall back to English, including the infinitive style.
app=boot({scripts,read,inject:"LOCALES.zz={name:'Zz',tag:'de-DE',infinitive:'{meaning}',messages:{'goal.title':'Ziel','set.decks':{one:'{n} A',other:'{n} B'}},glosses:{ser:'sein'}}",saved:{...profile(ids),settings:{...profile(ids).settings,appLanguage:'zz',cardLanguage:'zz'}}});
assert.equal(app.run("verbMeaning('ser')"),'sein');assert.equal(app.run("verbMeaning('ir')"),'to go');assert.equal(app.run("tr('goal.title')"),'Ziel');assert.equal(app.run("tr('nav.history')"),'History');
assert.equal(app.run("tr('set.decks',{n:1})"),'1 A');assert.equal(app.run("tr('set.decks',{n:'1.000'})"),'1.000 B');
assert.equal(app.run("trh('detail.see',{verb:'<b>'})").includes('<b>'),false);

// 7. Search ignores accents in each language but keeps ñ distinct.
for(const [a,b] of [['être','etre'],['français','francais'],['für','fur'],['größer','grosser'],['città','citta'],['perché','perche'],['cœur','coeur'],['Está','esta'],['pingüino','pinguino']])assert.equal(base.run(`searchNorm('${a}')`),b);
assert.equal(base.run("searchNorm('año')"),'año');assert.equal(base.run("refSearchNorm('für être')"),'fur etre');

// 8. Catalogue: every used key exists, no stray markup, and translations keep the same placeholders.
const source=scripts.filter(s=>s.startsWith('js/')).map(read).join('\n'),messages=base.read('LOCALES.en.messages');
const forms=m=>typeof m==='string'?[m]:Object.values(m),tokens=m=>[...new Set(forms(m).join(' ').match(/\{\/?\w+\}/g)||[])].sort();
for(const [,key] of source.matchAll(/\btrh?\('([^']+)'[,)]/g))assert(Object.hasOwn(messages,key),'Missing message: '+key);
for(const [key,m] of Object.entries(messages)){assert(!/[<>]/.test(forms(m).join()),'Markup in message: '+key);if(!/^(confirm|error)\./.test(key))assert(!forms(m).join().includes('"'),'Use typographic quotes: '+key)}
for(const id of base.read('LANGUAGES')){
 const l=base.read('LOCALES['+JSON.stringify(id)+']');
 for(const [key,m] of Object.entries(l.messages)){assert(Object.hasOwn(messages,key),id+': unknown message '+key);assert.deepEqual(tokens(m),tokens(messages[key]),id+': placeholders in '+key)}
 for(const key of ['language.'+id])assert(Object.hasOwn(messages,key),'Missing '+key);
}

// 9. Every shipped translation is complete and well formed, with permanent IDs of its own.
const original=base.read('ENGLISH'),same=(a,b,what)=>assert.deepEqual(Object.keys(a).sort(),[...b].sort(),what);
const usedIds=new Set(original.REFERENCE_DATA.flatMap(s=>s[3].flatMap(t=>[t[4],...t[2].map(e=>e[2]).filter(Boolean)])));
for(const id of base.read('LANGUAGES').filter(id=>id!=='en')){
 const l=base.read('LOCALES.'+id),keepsName=/^theme\.[\w-]+$/;
 assert.deepEqual(Object.keys(messages).filter(k=>!(k in l.messages)&&!keepsName.test(k)),[],id+': missing messages');
 for(const [key,m] of Object.entries(l.messages)){assert(!/[<>]/.test(forms(m).join())&&forms(m).every(x=>x.trim()),id+': '+key);if(!/^(confirm|error)\./.test(key))assert(!forms(m).join().includes('"'),id+': quotes in '+key)}
 same(l.vocabulary.names,base.read('VOCABULARY.map(d=>d.id)'),id+' vocabulary names');
 same(l.tenses,original.T.map(t=>t[0]),id+' tenses');same(l.families,original.FAMILIES.map(f=>f.id),id+' families');same(l.groups,original.GRAMMAR_GROUPS.map(g=>g.id),id+' groups');same(l.sections,original.REFERENCE_DATA.map(s=>s[0]),id+' sections');assert.equal(l.tour.length,original.TOUR.length);
 // Spanish is never a card language while Spanish is studied; its card content for Italian is checked in study-language.cjs.
 if(id==='es')continue;
 same(l.glosses,base.read('WORDS'),id+' glosses');same(l.pronominal,base.read('Object.keys(PRON_FORMS)'),id+' pronominal');
 for(const g of [...Object.values(l.glosses),...Object.values(l.pronominal).flat()])assert(g.trim()===g&&g&&!/;\S|;$| \/ \S+;|\|/.test(g),id+': '+g);
 same(l.notes,Object.keys(original.NOTES),id+' notes');same(l.regularRules,Object.keys(original.REGULAR_RULES),id+' rules');same(l.cloze,Object.keys(original.USAGE_CLOZE),id+' prompts');
 same(l.familyNotes,original.FAMILIES.map(f=>f.id),id+' family notes');
 const topics=original.REFERENCE_DATA.filter(s=>s[0]!=='patterns').flatMap(s=>s[3].map(t=>[s[0]+':'+t[4],t]));
 same(l.topics,topics.map(t=>t[0]),id+' topics');
 for(const [key,t] of topics){assert.equal(l.topics[key][3].length,t[2].length,id+': examples in '+key);assert(l.topics[key][1]&&(!t[3]||l.topics[key][2]),id+': '+key)}
 for(const t of l.patterns)for(const own of [t[4],...t[2].map(e=>e[2])]){assert.match(own,new RegExp('^'+id+'-[0-9-]+$'));assert(!usedIds.has(own),'Reused ID '+own);usedIds.add(own)}
}
const german=boot({scripts,read,languages:['de']});german.run("finishTour();page='verbs';render()");
assert.equal(german.labels[4].lastChild.textContent,'Einstell.');assert(german.node('main').innerHTML.includes('aria-label="Unregelmäßig"'));
const native=boot({scripts,read,languages:['de-AT'],android:true});
assert.deepEqual(langs(native),['de','de']);assert.equal(native.run("verbMeaning('ser')"),'sein (Wesen/Identität)');assert.equal(JSON.parse(native.run("window.sent")).copied,'CSV kopiert');
const french=boot({scripts,read,languages:['fr-CA']});assert.deepEqual(langs(french),['fr','fr']);assert.equal(french.run("verbMeaning('tener')"),'avoir\u00a0; posséder');assert(french.run("byVerb.tener.search.includes('; posséder')"));
const italian=boot({scripts,read,languages:['it-CH']});assert.deepEqual(langs(italian),['it','it']);assert.equal(italian.run("verbMeaning('salir')"),'uscire; partire');assert(italian.read('REFERENCE_DATA.find(s=>s[0]==="patterns")[3].map(t=>t[4])').every(x=>x.startsWith('it-')));
// Studying Spanish with the app in Spanish: meanings stay in another language, English unless chosen.
const spanishApp=boot({scripts,read,languages:['es-ES']});assert.deepEqual(langs(spanishApp),['es','en']);assert.equal(spanishApp.run("verbMeaning('ser')"),base.run("verbMeaning('ser')"));
assert.deepEqual(langs(boot({scripts,read,languages:['es-MX'],saved:{...profile(ids),settings:{...profile(ids).settings,appLanguage:'es',cardLanguage:'fr'}}})),['es','fr']);
spanishApp.run("finishTour();page='settings';render()");assert(!/<select id="cardLanguage"[\s\S]*?<option value="es"/.test(spanishApp.node('main').innerHTML));
console.log('PASS: no untranslated text on any screen, independent app/card languages, device defaults, tour language note, progress kept across switches, English fallback, accent-insensitive search and complete message catalogue.');
