// SPDX-License-Identifier: GPL-3.0-only
// Spanish translations of the example sentences on each verb page, used while another language is studied.
// Forms come from the app's own Spanish conjugation rules; * marks people and animals, which take the personal "a".
LOCALES.es.examples={
 nouns:EXAMPLE_NOUNS,phrases:{},
 sentence(tense,{phrase,object,companion,subject,steady,unwanted,liking}){
  const pleasing=/^me /.test(phrase);if(pleasing)phrase=phrase.slice(3);
  let [v,...more]=phrase.split(' ');
  const reflexive=/[aeií]rse$/.test(v);if(reflexive)v=v.slice(0,-2);
  const plain=s=>s.replace('*',''),contract=s=>s.replace(/ a el /g,' al ').replace(/ de el /g,' del ');
  // Volver a dormirse: vuelvo a dormirme.
  const own=subject?'se':tense==='cmd'||tense==='neg'?'te':'me',rest=more.join(' ').replace(/^(a \S+[aeií]r)se$/,(_,v)=>v+own),person=!!object&&(!rest||/^(?:a \S+r|de vuelta)$/.test(rest))&&object.endsWith('*')&&!reflexive;
  const words=rest.includes('_')?rest.replace('_',()=>(object.endsWith('*')?'a ':'')+plain(object)):[rest,person?'a':'',plain(object)].filter(Boolean).join(' ');
  const tail=contract([' ',words,companion?' con '+plain(companion):''].join('').replace(/ {2}/g,' ').trimEnd()).replace(/ con (?=con )/,' ');
  const third=!!subject,S=subject&&subject!=='_'?plain(subject):'',who=third?2:tense==='cmd'||tense==='neg'?1:0;
  const pronoun=pleasing?'me':reflexive?third?'se':'me':'';
  const make=(t,i=who)=>{const f=raw(v,t,i).split(' / ')[0];return reflexive?withPronoun(v,t,i,f):pleasing?'me '+f:f};
  // "El perro ladra", but "me gusta la película".
  const say=verb=>pleasing?verb+' '+S:(S?S+' ':'')+verb+tail;
  const attached=pronoun?v+pronoun:v;
  const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
  switch(tense){
   case 'pres':return `Hoy ${say(make('pres'))}.`;
   case 'pret':return `Ayer ${say(make('pret'))}.`;
   case 'rem':return `Aquel día ${say(make('pret'))}.`;
   case 'impf':return steady?`Antes ${say(make('impf'))}.`:`Mientras ${say(make('impf'))}, sonó el teléfono.`;
   case 'fut':return `Mañana ${say(make('fut'))}.`;
   case 'cond':return `En esa situación, ${say(make('cond'))}.`;
   case 'sub':return `Es posible que ${say(make('sub'))}.`;
   case 'subra':return `Si ${say(make('subra'))}, te lo diría.`;
   case 'cmd':case 'neg':return cap(say(make(tense))).replace(/ mi /g,' tu ')+'.';
   case 'inf':return cap(third?say('puede '+attached):`${unwanted?'no ':''}quiero ${attached}${tail}`)+'.';
   case 'ger':{
    const ger=raw(v,'ger',who),be=steady?(third?'sigue':'sigo'):third?'está':'estoy';
    return cap(say((pronoun?pronoun+' ':'')+be+' '+ger))+'.';
   }
   // For French: the plus-que-parfait, and en + present participle.
   case 'pqp':return `Sabías que ${say((pronoun?pronoun+' ':'')+'había '+raw(v,'part',who).split(' / ')[0])}.`;
   case 'by':{const ger=raw(v,'ger',who);return cap((pronoun?ger.replace(/([ae])ndo$/,(_,a)=>(a==='a'?'á':'é')+'ndo')+pronoun:ger)+tail)+`, ${S?S+' ':''}${third?'sorprendió':'sorprendí'} a todos.`}
   case 'part':return cap(say((pronoun?pronoun+' ':'')+(third?'ha ':'he ')+raw(v,'part',who).split(' / ')[0]))+'.';
  }
 }
};
