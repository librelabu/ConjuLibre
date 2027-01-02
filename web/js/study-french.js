// SPDX-License-Identifier: GPL-3.0-only
// Use the French conjugation rules and pronouns when French is studied. Loaded after all sets of rules.
if(STUDY_LANG==='fr'){
 const fill=(list,items)=>list.splice(0,list.length,...items);
 // Pronoun positions are stored with progress and settings: never reorder them.
 fill(P,['je','tu','il','elle','on','nous','vous','ils','elles']);fill(PI,[0,1,2,2,2,3,4,5,5]);
 fill(PL,FRENCH.PEOPLE);
 fill(STUDY_PEOPLE,P.map((_,i)=>i));STUDY_PEOPLE_IDS.clear();STUDY_PEOPLE.forEach(i=>STUDY_PEOPLE_IDS.add(i));
 normalizePeople=people=>Array.isArray(people)?[...new Set(people.filter(i=>STUDY_PEOPLE_IDS.has(i)))]:[...STUDY_PEOPLE];
 FRENCH.setAuxiliaries(Object.fromEntries(FRENCH_DATA.verbs.map(([v,aux])=>[v,aux||'a'])));
 form=FRENCH.form;expected=FRENCH.expected;isIrreg=FRENCH.isIrregular;
}
