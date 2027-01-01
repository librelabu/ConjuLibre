// SPDX-License-Identifier: GPL-3.0-only
// Use the Italian conjugation rules and pronouns when Italian is studied. Loaded after both sets of rules.
if(STUDY_LANG==='it'){
 const fill=(list,items)=>list.splice(0,list.length,...items);
 // Pronoun positions are stored with progress and settings: never reorder them.
 fill(P,['io','tu','lui','lei','Lei (formale)','noi','voi','loro']);fill(PI,[0,1,2,2,2,3,4,5]);
 fill(PL,['io','tu','lui / lei / Lei','noi','voi','loro']);
 fill(STUDY_PEOPLE,P.map((_,i)=>i));STUDY_PEOPLE_IDS.clear();STUDY_PEOPLE.forEach(i=>STUDY_PEOPLE_IDS.add(i));
 normalizePeople=people=>Array.isArray(people)?[...new Set(people.filter(i=>STUDY_PEOPLE_IDS.has(i)))]:[...STUDY_PEOPLE];
 ITALIAN.setAuxiliaries(Object.fromEntries(ITALIAN_DATA.verbs.map(([v,aux])=>[v,aux||'a'])));
 form=ITALIAN.form;expected=ITALIAN.expected;isIrreg=ITALIAN.isIrregular;regular=ITALIAN.form;raw=ITALIAN.form;
}
