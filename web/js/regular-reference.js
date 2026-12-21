// SPDX-License-Identifier: GPL-3.0-only
// Regular conjugation tables and reference lookup.
// Build the regular-pattern reference from the same conjugation model used by practice.
const REGULAR_MODELS=['hablar','comer','vivir'];
const REGULAR_PEOPLE=['yo','tú','él / ella / ud.','nosotros','vosotros','ellos / ellas / uds.'];
const REGULAR_TOPICS=STUDY_T.map(([id,name,spanish,mood])=>[name,NOTES[id][0],[[NOTES[id][1],NOTES[id][2]]],REGULAR_RULES[id]||'Remove -ar, -er or -ir and add the ending.',id,spanish,mood]);
REGULAR_TOPICS.push(
 ['Gerunds and participles','Regular -ar verbs form gerunds with -ando and participles with -ado. Regular -er and -ir verbs use -iendo and -ido.',[['hablando / comiendo / viviendo','speaking / eating / living'],['hablado / comido / vivido','spoken / eaten / lived']],'Participles after haber do not change with gender or number. Some verbs have irregular non-finite forms.',null,'Gerundio y participio','Other forms'],
 ['Compound and progressive forms','Conjugate haber + the past participle for perfect tenses, or estar + the gerund for actions in progress.',[['He hablado.','I have spoken.'],['Estoy comiendo.','I am eating.']],'See haber and estar in the verb library for their conjugations. These compound forms are not part of the flashcard set.',null,'Tiempos compuestos y progresivos','Other forms']
);
REFERENCE_DATA.unshift(['regular','Regular conjugations','Endings and model verbs for every practice tense',REGULAR_TOPICS]);
const refById=Object.fromEntries(REFERENCE_DATA.map(c=>[c[0],c]));
let regularRefMode='endings';
function regularReferenceForm(v,id,i,mode){
 const form=regular(v,id,i);
 if(!form)return '—';
 if(mode==='examples')return form;
 const bare=id==='neg'?form.slice(3):form;
 const base=id==='fut'||id==='cond'?v:v.slice(0,-2);
 return '-'+bare.slice(base.length);
}
function regularTable(id,mode){
 return `<table class="regular-table regular-${mode}" aria-label="${mode==='endings'?'Regular endings':'Regular examples'}"><thead><tr><th scope="col">Person</th>${REGULAR_MODELS.map(v=>`<th scope="col">${mode==='endings'?'-'+v.slice(-2):v}</th>`).join('')}</tr></thead><tbody>${REGULAR_PEOPLE.map((person,i)=>`<tr><th scope="row">${H(person)}</th>${REGULAR_MODELS.map(v=>`<td lang="es">${H(regularReferenceForm(v,id,i,mode))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function setRegularRefMode(mode){
 if(!['endings','examples'].includes(mode))return;
 regularRefMode=mode;
 const topics=document.querySelector('.ref-topics');
 if(topics)topics.dataset.refMode=mode;
 document.querySelectorAll('.regular-mode button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.mode===mode)));
}
function regularTopicTables(id){
 return `<div class="regular-mode" role="group" aria-label="Conjugation display">${['endings','examples'].map(mode=>`<button type="button" data-mode="${mode}" aria-pressed="${regularRefMode===mode}" onclick="setRegularRefMode('${mode}')">${mode==='endings'?'Endings':'Examples'}</button>`).join('')}</div>${regularTable(id,'endings')}${regularTable(id,'examples')}`;
}
function openTenseReference(id){
 const topic=REGULAR_TOPICS.findIndex(t=>t[4]===id);
 if(topic>=0)openReference('regular',topic);
}
