// SPDX-License-Identifier: GPL-3.0-only
// Reference and bilingual verb library.
// Icons follow the stroke weight of the existing navigation and category colour.
const REFERENCE_ICONS={
 regular:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11M15 9v11M3 14.5h18"/>',
 patterns:'<path d="M3 7l4-4 4 4M7 3v9M21 17l-4 4-4-4M17 21v-9M3 16h7M14 8h7"/>',
 affixes:'<path d="M3 5h4M5 3v4M17 5h4M4 13h16M8 13v7M16 13v7M4 20h8M14 20h6"/>',
 grammar:'<path d="M12 3v17M5 6h14M4 6l-3 7h6L4 6zm16 0l-3 7h6l-3-7zM8 20h8"/>',
 constructions:'<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><path d="M13 7h7v4M7 13v7h4"/>',
 pronouns:'<circle cx="9" cy="7" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6M18 13a5 5 0 0 1 3 4v3"/>',
 prepositions:'<circle cx="5" cy="12" r="2"/><circle cx="19" cy="12" r="2"/><path d="M8 12h8M13 9l3 3-3 3"/>',
 connectors:'<path d="M10 13.5l4-4M7 14l-2 2a3.5 3.5 0 0 0 5 5l4-4a3.5 3.5 0 0 0 0-5M17 10l2-2a3.5 3.5 0 0 0-5-5l-4 4a3.5 3.5 0 0 0 0 5"/>'
};
function referenceIcon(id){const path=REFERENCE_ICONS[id];return path?`<span class="ref-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${path}</svg></span>`:''}
function refRow(title,hint,id,topic=null){return `<button class="ref-row" type="button" onclick="openReference('${id}',${topic===null?'null':topic})">${referenceIcon(id)}<span class="ref-row-label"><strong>${H(title)}</strong><small>${H(hint)}</small></span><span class="ref-chevron" aria-hidden="true">›</span></button>`}
function refSearchNorm(s){return searchNorm(String(s)).replace(/[^a-z0-9ñ]+/g,' ').trim()}
function referenceRows(){
 let target=document.getElementById('ref-results');if(!target)return;
 let q=refSearchNorm(refQuery),tokens=q.split(/ +/).filter(Boolean);
 if(!tokens.length){target.innerHTML=REFERENCE_DATA.map(c=>refRow(c[1],c[2],c[0])).join('');return}
 let matches=[];REFERENCE_DATA.forEach(c=>c[3].forEach((t,i)=>{
   // Search displayed text only, never internal IDs.
   let words=c[0]==='regular'?t.flat(3):[t[0],t[1],...t[2].flatMap(ex=>ex.slice(0,2)),t[3]];
   let title=refSearchNorm(t[0]),body=refSearchNorm(c[1]+' '+c[2]+' '+words.join(' '));if(!tokens.every(x=>body.includes(x)))return;
   let score=title===q?100: title.includes(q)?50:tokens.every(x=>title.includes(x))?25:0;
   matches.push({c,t,i,score});
 }));
 matches.sort((a,b)=>b.score-a.score);
 target.innerHTML=matches.map(x=>refRow(x.t[0],x.c[1],x.c[0],x.i)).join('')||'<p class="ref-empty">'+trh('reference.noMatch')+'</p>';
}
function setReferenceQuery(value){refQuery=value;referenceRows()}
function openReference(id,topic=null){if(!Object.hasOwn(refById,id))return;navigateTo({page:'reference',verb:null,refSection:id,refTopic:Number.isInteger(topic)?topic:null,refQuery,scroll:0})}
function openRefTopic(index,element){if(page!=='reference'||!refSection||!element.isConnected)return;if(!element.open){if(refTopic===index)refTopic=null;return}refTopic=index;document.querySelectorAll('.ref-topic[open]').forEach(other=>{if(other!==element)other.open=false})}
function renderReference(){
 if(!refSection){main.innerHTML=`<h1>${trh('nav.reference')}</h1><label class="ref-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg><input id="ref-query" type="search" aria-label="${trh('reference.search')}" placeholder="${trh('search.languages')}" value="${H(refQuery)}" oninput="setReferenceQuery(this.value)"></label><div class="list ref-list" id="ref-results" aria-live="polite"></div>`;referenceRows();return}
 let c=refById[refSection];
 const previous=routeTrail[routeDepth-1]?.page;
 const backLabel=previous==='history'?tr('nav.history'):previous&&previous!=='reference'?tr('common.back'):tr('nav.reference');
 main.innerHTML=`<button class="back" onclick="if(!goBack())nav('reference')">‹ ${backLabel}</button><h1 class="ref-section-title">${referenceIcon(refSection)}<span>${H(c[1])}</span></h1><div class="ref-topics"${cardLang===appLang?'':` lang="${cardLang}"`} data-ref-mode="${regularRefMode}">${c[3].map((t,i)=>{
 const id=refSection==='regular'?t[4]:null;
 const group=refSection==='regular'&&(i===0||c[3][i-1][6]!==t[6])?`<h2 class="ref-group-title">${H(t[6])}</h2>`:'';
 return group+`<details class="panel ref-topic" id="ref-topic-${i}" ${refTopic===i?'open':''} ontoggle="openRefTopic(${i},this)"><summary><span class="ref-topic-label">${id?`<i class="tense-dot" style="background:${TENSE_COLORS[id]}" aria-hidden="true"></i>`:''}${H(t[0])}</span><span class="ref-chevron" aria-hidden="true">›</span></summary><div class="ref-content"><p class="ref-rule">${H(t[1])}</p>${t[3]&&id?`<p class="ref-note">${H(t[3])}</p>`:''}${id?regularTopicTables(id):''}${t[2].map(ex=>`<div class="ref-example"><strong lang="${STUDY_LANG}">${H(ex[0])}</strong><span lang="${cardLang}">${H(ex[1])}</span></div>`).join('')}${t[3]&&!id?`<p class="ref-note">${H(t[3])}</p>`:''}</div></details>`;
 }).join('')}</div>`;
}

// Ignore accents in every supported language, but keep ñ distinct from n.
function searchNorm(s){return s.toLowerCase().trim().normalize('NFD').replace(/n\u0303/g,'ñ').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/’/g,"'")}
function saved(v){return state.settings.savedVerbs.includes(v)}
function saveVerb(v){if(!byVerb[v])return;let on=saved(v);state.settings.savedVerbs=on?state.settings.savedVerbs.filter(x=>x!==v):[...state.settings.savedVerbs,v];save();let b=document.getElementById('saveVerbButton');if(b){b.setAttribute('aria-pressed',String(!on));b.innerHTML=bookmarkIcon(!on)}if(state.settings.deckMode==='saved'){rebuild();if(!card||!pairs.some(p=>p.key===card.key)){card=null;recent=[];next()}}}
function bookmarkIcon(on){return `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="${on?'currentColor':'none'}" d="M6 4h12v16l-6-4-6 4z"/></svg>`}
function familyContents(f){return `<p class="muted">${H(f.note)}</p><div class="family-members">${f.verbs.map(v=>`<button class="family-link" onclick="openVerb('${v}')" lang="${STUDY_LANG}">${H(titleV(v))}</button>`).join('')}</div><button class="small primary family-study" onclick="setDeckMode('family','${f.id}',true)">${trh('family.practice')}</button>`}
function familyList(){return `<details class="panel family-directory"><summary>${trh('family.title')}</summary><p class="muted">${trh('family.hint')}</p>${FAMILIES.map(f=>`<details class="family-group"><summary>${H(f.title)} <span class="muted">${f.verbs.length}</span></summary>${familyContents(f)}</details>`).join('')}</details>`}
function relatedVerbs(v){let found=FAMILIES.filter(f=>f.verbs.includes(baseVerb(v)));return found.length?`<details class="panel family-directory"><summary>${trh('family.related')}</summary>${found.map(f=>`<div class="family-group"><h3>${H(f.title)}</h3>${familyContents(f)}</div>`).join('')}</details>`:''}
function renderList(){main.innerHTML=`<div class="eyebrow">${trh('library.eyebrow')}</div><h1>${trh('library.title')}</h1><p class="muted">${trh('library.summary',{n:verbs.length.toLocaleString(appTag())})}</p><input class="search" id="verbSearch" type="search" placeholder="${trh('search.languages')}" aria-label="${trh('library.search')}" value="${H(query)}" oninput="query=this.value;visible=80;listRows()"><div class="optgrid verb-filters">${[['all',tr('library.all')],['reg',tr('short.regular'),tr('library.regular')],['ir',tr('short.irregular'),tr('library.irregular')],['saved',tr('library.saved')]].map(([v,n,full])=>`<button class="opt" aria-pressed="${listType===v}"${fullLabel(n,full)} onclick="listType='${v}';visible=80;renderList()">${n}</button>`).join('')}</div>${listType==='saved'?`<div class="row saved-actions"><span class="muted">${trh('library.savedCount',{n:state.settings.savedVerbs.length})}</span><button class="small primary" onclick="setDeckMode('saved',null,true)">${trh('library.studySaved')}</button></div>`:familyList()}<div class="row"><span class="muted" id="resultcount"></span><select id="librarySort" aria-label="${trh('library.sort')}" onchange="state.settings.librarySort=this.value;visible=80;save();listRows()"><option value="popularity" ${state.settings.librarySort==='popularity'?'selected':''}>${trh('library.popularity')}</option><option value="alphabetical" ${state.settings.librarySort==='alphabetical'?'selected':''}>${trh('library.alphabetical')}</option></select></div><div class="librarylabels"><span>${trh('library.rank')}</span><span>${trh('library.translation')}</span></div><div class="list" id="verbrows"></div><button id="more" class="primary" style="width:100%;margin-top:12px" onclick="visible+=80;listRows()">${trh('library.more')}</button><p class="footerline">${trh('library.footer')}</p>`;listRows()}
function listRows(){let stats=masteryStats();let found=verbs.filter(x=>(listType==='all'||listType==='saved'&&saved(x.v)||listType==='reg'&&!x.ir||listType==='ir'&&x.ir)&&(searchNorm(titleV(x.v)).includes(searchNorm(query))||searchNorm(x.v).includes(searchNorm(query))||searchNorm(x.search).includes(searchNorm(query))));if(state.settings.librarySort==='alphabetical'){const key=v=>STUDY_LANG==='fr'?v.replace(/^(?:se |s’)(.*)/,'$1 se'):titleV(v);found.sort((a,b)=>key(a.v).localeCompare(key(b.v),STUDY_LANG,{sensitivity:'base'}))};document.getElementById('resultcount').textContent=tr('count.verbs',{n:found.length.toLocaleString(appTag())});document.getElementById('verbrows').innerHTML=found.slice(0,visible).map(x=>`<button class="verbrow" onclick="openVerb('${x.v}')"><span class="rank">${x.rank}</span><span class="verbname"><strong lang="${STUDY_LANG}">${H(titleV(x.v))}</strong><span class="typehint ${x.ir?'ir':''}">${x.ir?tr('library.irregular'):tr('library.regular')}${x.pronominal?{es:' · -se',it:' · -si',fr:' · se'}[STUDY_LANG]:''}${saved(x.v)?' · '+trh('library.saved'):''}</span>${stars(mastery(x.v,stats).stars)}</span><span class="translation">${H(verbMeaning(x.v))}</span></button>`).join('')||'<div style="padding:16px">'+trh('library.noMatch')+'</div>';document.getElementById('more').classList.toggle('hidden',visible>=found.length)}
// A verb page shows the verb itself in each example; elsewhere the fixed example is used.
function grammar(t,v=null){
 const [use,ex,en]=NOTES[t],example=v?exampleFor(v,t):[ex,en];
 return `<div class="grammar"><p>${H(use)}</p>${example?`<p class="example" lang="${STUDY_LANG}">${H(example[0])}<span class="meaning" lang="${cardLang}">${H(example[1])}</span></p>`:`<p class="muted">${trh('detail.noExample')}</p>`}</div>`;
}
function auxLink(v){return `<button class="linkbutton" onclick="openVerb('${v}')" lang="${STUDY_LANG}">${v}</button>`}
// Compound tenses are explained with their auxiliary, and the progressive with estar, stare or être.
function compoundTenses(){
 return STUDY_DATA?STUDY_DATA.compounds.map(([id,name,,base])=>[id,LOCALES[appLang][STUDY_KEYS[STUDY_LANG]].compounds?.[id]||name,base]):T.filter(t=>Object.hasOwn(compounds,t[0])).map(t=>[t[0],t[1],compounds[t[0]]]);
}
function auxGuide(v){
 const guide=(key,html)=>`<details class="panel reference-details"><summary><span class="tense-title"><strong>${trh(key+'.title')}</strong><small>${trh(key+'.hint')}</small></span><span class="ref-chevron" aria-hidden="true">⌄</span></summary><div class="tense-content">${html}</div></details>`;
 let html='';
 if({es:['haber'],it:['avere','essere'],fr:['avoir','être']}[STUDY_LANG].includes(v))html+=guide('perfect',`<p class="muted">${trh('perfect.explain')}</p>${compoundTenses().map(([id,name,base])=>`<div class="auxitem"><h3>${H(name)}</h3><span class="muted">${trh('perfect.formula',{tense:byT[base][1]})}</span>${grammar(id)}</div>`).join('')}`);
 if(v==={es:'estar',it:'stare',fr:'être'}[STUDY_LANG])html+=guide('progressive',`${grammar('prog')}<p class="muted">${trh('progressive.explain')}</p>`);
 return html;
}
// The reflexive partner of a verb, or the other way round: quedar and quedarse, alzare and alzarsi.
function otherForm(v){
 if(STUDY_LANG==='it'){if(v.endsWith('rsi')){const base=ITALIAN.baseVerb(v);return byVerb[base]?base:''}return [v.slice(0,-1)+'si',v.slice(0,-2)+'si'].find(x=>byVerb[x]&&ITALIAN.baseVerb(x)===v)||''}
 if(STUDY_LANG==='fr'){const base=FRENCH.baseVerb(v);return v!==base?byVerb[base]?base:'':[FRENCH.elide('se',v),'s’en '+v].find(x=>byVerb[x])||''}
 const base=baseVerb(v);return PRON_FORMS[base]?v===base?v+'se':base:'';
}
// French shows j’aime, and only il with verbs such as pleuvoir.
function personLabel(v,t,p,f){return STUDY_LANG!=='fr'?p:FRENCH.impersonal(v)?p.split(' / ')[0]:['cmd','neg'].includes(t)?p:FRENCH.subject(p,f).trim()}
// The verb, its meaning and a small mastery line, on one card.
function verbHeader(x){
 const v=x.v,level=mastery(v).stars,other=otherForm(v);
 return `<section class="panel verb-header"><div class="verb-tags"><span class="tag">${verbLevel(v)}</span><span class="tag">#${x.rank}</span><span class="tag ${x.ir?'ir':''}">${x.ir?tr('library.irregular'):tr('library.regular')}</span><button id="saveVerbButton" class="bookmark-button" aria-pressed="${saved(v)}" aria-label="${trh('library.save')}" title="${trh('library.save')}" onclick="saveVerb('${v}')">${bookmarkIcon(saved(v))}</button></div><h1 lang="${STUDY_LANG}">${H(titleV(v))}</h1><p class="detailtranslation" lang="${cardLang}">${H(verbMeaning(v))}</p><div class="verb-mastery">${stars(level)}<span>${starName(level)}</span>${other?`<button class="linkbutton" onclick="openVerb('${other}')">${trh('detail.see',{verb:other})}</button>`:''}</div></section>`;
}
// Infinitive, gerund and participle side by side. Tapping one shows its details below the row.
function nonfiniteForms(v){
 const [have,be]={es:['haber','estar'],it:['avere','essere'],fr:['avoir','être']}[STUDY_LANG];
 const build=`<p class="muted construction">${trh('nonfinite.build',{},{haber:auxLink(have),estar:auxLink(be)})}</p>`;
 const forms=[
  ['inf','infinitive',H(titleV(v)),v==='haber'?`<p class="muted">${trh('detail.haber')}</p>`:''],
  ['ger','gerund',diff(form(v,'ger',2),expected(v,'ger',2)),build],
  ['part','participle',diff(form(v,'part',2),expected(v,'part',2)),build]
 ];
 return `<div class="nonfinite" id="nonfinite" role="group" aria-label="${trh('nonfinite.title')}"><div class="nonfinite-row">${forms.map(([id,key,text])=>`<button id="nonfinite-${id}" aria-expanded="false" aria-controls="nonfinite-info-${id}" onclick="toggleNonfinite('${id}')"><small>${H(tr('nonfinite.'+key).split(' · ')[0])}</small><strong lang="${STUDY_LANG}"${text.includes(' / ')?' class="alternatives"':''}>${text}</strong></button>`).join('')}</div>${forms.map(([id,key,,extra])=>`<div class="panel nonfinite-info" id="nonfinite-info-${id}" hidden><h3>${trh('nonfinite.'+key)}</h3>${grammar(id,v)}${extra}</div>`).join('')}</div>`;
}
function toggleNonfinite(id){
 for(const other of ['inf','ger','part']){
  const info=document.getElementById('nonfinite-info-'+other),open=other===id&&info.hidden;
  info.hidden=!open;document.getElementById('nonfinite-'+other).setAttribute('aria-expanded',String(open));
 }
}
// Forms are never cut off or split: slightly smaller type if needed, then a line for each.
function fitNonfinite(){
 const row=document.querySelector('.nonfinite-row');if(!row)return;
 for(const style of ['','tight','stacked']){row.className='nonfinite-row '+style;if(!(row.scrollWidth>row.clientWidth))return}
}
window.addEventListener('resize',fitNonfinite);
function renderDetail(){let v=selected,x=byVerb[v];if(!x){selected=null;return renderList()}let group='',html='';for(let t of STUDY_T){if(group!==t[3]){if(group)html+='</div>';group=t[3];html+=`<div class="grouphead">${group}</div><div class="tensegrid">`}let k=v+'|'+t[0],history=state.history[k],override=state.settings.overrides[k]||'auto';let rows=PL.map((p,i)=>{let f=form(v,t[0],i);return `<div class="formrow"><span class="pron">${H(personLabel(v,t[0],p,f))}</span><span class="conj" lang="${STUDY_LANG}">${diff(f,expected(v,t[0],i))}</span></div>`}).join('');html+=`<details class="panel reference-details" data-tense="${t[0]}"><summary><span class="tense-dot" style="background:${TENSE_COLORS[t[0]]}"></span><span class="tense-title"><strong>${H(t[1])}</strong><small>${H(t[2])}</small></span><span class="ref-chevron" aria-hidden="true">⌄</span></summary><div class="tense-content">${grammar(t[0],v)}${rows}<div class="row" style="margin-top:11px"><span class="muted">${history?`${history.known} ✓ · ${history.missed} ×`:tr('detail.notReviewed')}</span><select aria-label="${trh('priority.for',{name:t[1]})}" onchange="setOverride('${k}',this.value)">${weightOpts(override)}</select></div></div></details>`}if(group)html+='</div>';main.innerHTML=`<button class="back" onclick="if(!goBack())nav('verbs')">‹ ${trh('common.back')}</button>${verbHeader(x)}${nonfiniteForms(v)}${relatedVerbs(v)}<div class="row reference-toolbar"><button class="linkbutton" onclick="document.querySelectorAll('.reference-details').forEach(e=>e.open=true)">${trh('detail.expand')}</button><button class="linkbutton" onclick="document.querySelectorAll('.reference-details').forEach(e=>e.open=false)">${trh('detail.collapse')}</button></div>${html}${auxGuide(v)}<p class="footerline">${trh('detail.footer')}</p>`;fitNonfinite()}
function weightOpts(val){return [['auto',tr('priority.auto')],['high',tr('priority.high')],['low',tr('priority.low')],['off',tr('priority.off')]].map(([v,l])=>`<option value="${v}" ${v===val?'selected':''}>${l}</option>`).join('')}
function setOverride(k,v){if(!STUDY_IDS.has(k.split('|')[1]))return;if(v==='auto')delete state.settings.overrides[k];else state.settings.overrides[k]=v;save();rebuild();card=null;next()}
function setting(k,v,rerender=true){clearUndo();state.settings[k]=k==='people'?normalizePeople(v):v;save();rebuild();recent=[];card=null;next();if(rerender)renderSettings()}
function toggle(k,v,on){let a=state.settings[k].filter(x=>x!==v);if(on)a.push(v);setting(k,a,false);updateSummary()}
function updateSummary(){let e=document.getElementById('deckSummary');if(e)e.textContent=tr('settings.possible',{n:pairs.filter(p=>weight(p)>0).reduce((a,p)=>a+p.pp.length,0).toLocaleString(appTag())})}
function copyRankData(){let data=STUDY_LANG==='it'?"ConjuLibre "+APP_VERSION+" — Italian study order, CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/\nDerived from FrequencyWords by Hermit Dave (OpenSubtitles 2018), CC BY-SA 4.0: https://github.com/hermitdave/FrequencyWords\nWord forms matched with Morph-it! 0.4.8 by Marco Baroni and Eros Zanchetta, CC BY-SA 2.0 and LGPL.\nrank,infinitive\n"+WORDS.map((v,i)=>(i+1)+','+v).join('\n'):STUDY_LANG==='fr'?"ConjuLibre "+APP_VERSION+" — French study order, CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/\nDerived from FrequencyWords by Hermit Dave (OpenSubtitles 2018), CC BY-SA 4.0: https://github.com/hermitdave/FrequencyWords\nWord forms matched with Lefff 3.4 by Benoît Sagot, LGPL-LR: http://almanach.inria.fr/software_and_resources/custom/Alexina-en.html\nrank,infinitive\n"+WORDS.map((v,i)=>(i+1)+','+v).join('\n'):"ConjuLibre "+APP_VERSION+" — study-frequency ordering\nFrecuencias del español, Karb and Sil (Wordkers), CC BY 4.0 https://creativecommons.org/licenses/by/4.0/\nhttps://datos.wordkers.com/frecuencias/ — corpus attributions: https://datos.wordkers.com/frecuencias/fuentes.json\nThe earlier catalog selection partly derives from RAE CORPES XXI via Conjugar (CC BY-SA 4.0); new ordering independent of prior rank. See https://github.com/vermont42/Conjugar/blob/master/docs/frequencies.txt and https://creativecommons.org/licenses/by-sa/4.0/.\nrank,infinitive\n" +WORDS.map((v,i)=>(i+1)+','+v).join('\n');const panel=document.getElementById('rankData'),el=document.getElementById('rankText');panel.hidden=false;panel.open=true;el.value=data;el.focus();el.select();if(navigator.clipboard?.writeText)navigator.clipboard.writeText(data).catch(()=>{});}
