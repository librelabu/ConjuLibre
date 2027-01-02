// SPDX-License-Identifier: GPL-3.0-only
// Regular conjugation tables and reference lookup.
// Build the regular-pattern reference from the same conjugation model used by practice.
const REGULAR_MODELS={es:['hablar','comer','vivir'],it:['parlare','credere','dormire','finire'],fr:['parler','finir','vendre']}[STUDY_LANG];
const REGULAR_PEOPLE={es:['yo','tú','él / ella / ud.','nosotros','vosotros','ellos / ellas / uds.'],it:['io','tu','lui / lei','noi','voi','loro'],fr:['je','tu','il / elle / on','nous','vous','ils / elles']}[STUDY_LANG];
function regularTopics(){
 return [...STUDY_T.map(([id,name,spanish,mood])=>[name,NOTES[id][0],[[NOTES[id][1],NOTES[id][2]]],REGULAR_RULES[id]||REGULAR_RULES.default,id,spanish,mood]),
  ...REGULAR_EXTRA.map(([title,rule,examples,note,spanish])=>[title,rule,examples,note,null,spanish,tr('regular.other')])];
}
const REGULAR_TOPICS=regularTopics();
REFERENCE_DATA.unshift(['regular',tr('regular.title'),tr('regular.hint'),REGULAR_TOPICS]);
const refById=Object.fromEntries(REFERENCE_DATA.map(c=>[c[0],c]));
let regularRefMode='endings';
function regularReferenceForm(v,id,i,mode){
 const form=({es:regular,it:ITALIAN.form,fr:FRENCH.form}[STUDY_LANG])(v,id,i);
 if(!form)return '—';
 if(mode==='examples')return form;
 if(STUDY_LANG==='it')return form.split(' / ').map(f=>f.replace(/^non /,'').replace(new RegExp('(^| )'+v.slice(0,-3)),'$1-')).join(' / ');
 if(STUDY_LANG==='fr')return form.replace(/^ne (.*) pas$/,'$1').replace(new RegExp('(^| )'+v.slice(0,-2)),'$1-');
 const bare=id==='neg'?form.slice(3):form;
 const base=id==='fut'||id==='cond'?v:v.slice(0,-2);
 return '-'+bare.slice(base.length);
}
function regularTable(id,mode){
 return `<table class="regular-table regular-${mode}" aria-label="${mode==='endings'?tr('regular.endingsLabel'):tr('regular.examplesLabel')}"><thead><tr><th scope="col">${trh('regular.person')}</th>${REGULAR_MODELS.map(v=>`<th scope="col">${mode==='endings'?(STUDY_LANG==='it'?v==='finire'?'-ire + isc':'-'+v.slice(-3):'-'+v.slice(-2)):v}</th>`).join('')}</tr></thead><tbody>${REGULAR_PEOPLE.map((person,i)=>`<tr><th scope="row">${H(person)}</th>${REGULAR_MODELS.map(v=>`<td lang="${STUDY_LANG}">${H(regularReferenceForm(v,id,i,mode))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function setRegularRefMode(mode){
 if(!['endings','examples'].includes(mode))return;
 regularRefMode=mode;
 const topics=document.querySelector('.ref-topics');
 if(topics)topics.dataset.refMode=mode;
 document.querySelectorAll('.regular-mode button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.mode===mode)));
}
function regularTopicTables(id){
 return `<div class="regular-mode" role="group" aria-label="${trh('regular.display')}">${['endings','examples'].map(mode=>`<button type="button" data-mode="${mode}" aria-pressed="${regularRefMode===mode}" onclick="setRegularRefMode('${mode}')">${mode==='endings'?tr('regular.endings'):tr('regular.examples')}</button>`).join('')}</div>${regularTable(id,'endings')}${regularTable(id,'examples')}`;
}
function openTenseReference(id){
 const topic=REGULAR_TOPICS.findIndex(t=>t[4]===id);
 if(topic>=0)openReference('regular',topic);
}
