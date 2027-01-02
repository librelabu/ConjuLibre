// SPDX-License-Identifier: GPL-3.0-only
// French conjugation rules. Everything stays inside FRENCH so that no other study data is affected.
const FRENCH=(()=>{
const A=s=>s.split(' ');
const PEOPLE=['je','tu','il / elle / on','nous','vous','ils / elles'];
const variants=(f,change)=>f.split(' / ').map(change).join(' / ');
// Verbs and forms that begin with an aspirated h keep je, me, te, se and ne whole.
const ASPIRATED=/^h(?:ât|a(?:ch|ï|i[sntr]|let|ndic|nt|pp|rc|rnach|sard|t|uss)|e(?:nn|urt)|i(?:ss|érarch)|o(?:ch|nn(?!o)|qu)|u(?:[eéèrl]|an|it|ai|[aâ]))/;
const vowel=w=>/^(?:[aeiouàâéèêëîïôöùûüœæ]|y(?![aeo])|h)/i.test(w)&&!ASPIRATED.test(w);
const elide=(word,next)=>vowel(next)?word.slice(0,-1)+'’'+next:word+' '+next;

const IMPF=A('ais ais ait ions iez aient'),FUT=A('ai as a ons ez ont'),SUB=A('e es e ions iez ent');
const PAST={a:A('ai as a âmes âtes èrent'),i:A('is is it îmes îtes irent'),u:A('us us ut ûmes ûtes urent'),n:A('ins ins int înmes întes inrent')};
const PRES={er:A('e es e ons ez ent'),ir:A('is is it issons issez issent'),re:A('s s t ons ez ent')};
// c and g keep their soft sound before a and o: nous commençons, nous mangeons.
const join=(s,end)=>/^[aoâ]/.test(end)?s.replace(/c$/,'ç').replace(/g$/,'ge')+end:s+end;

// Irregular verbs by ending; the longest match wins. Each row has the six present forms, the future stem,
// the passé simple (stem, hyphen, type) and the participle. Everything else follows from these.
const ROWS={
 tenir:'tiens tiens tient tenons tenez tiennent tiendr t-n tenu',venir:'viens viens vient venons venez viennent viendr v-n venu',
 quérir:'quiers quiers quiert quérons quérez quièrent querr qu-i quis',courir:'cours cours court courons courez courent courr cour-u couru',
 mourir:'meurs meurs meurt mourons mourez meurent mourr mour-u mort',
 ouvrir:'ouvre ouvres ouvre ouvrons ouvrez ouvrent ouvrir ouvr-i ouvert',couvrir:'couvre couvres couvre couvrons couvrez couvrent couvrir couvr-i couvert',
 offrir:'offre offres offre offrons offrez offrent offrir offr-i offert',souffrir:'souffre souffres souffre souffrons souffrez souffrent souffrir souffr-i souffert',
 cueillir:'cueille cueilles cueille cueillons cueillez cueillent cueiller cueill-i cueilli',assaillir:'assaille assailles assaille assaillons assaillez assaillent assaillir assaill-i assailli',
 dormir:'dors dors dort dormons dormez dorment dormir dorm-i dormi',partir:'pars pars part partons partez partent partir part-i parti',
 sortir:'sors sors sort sortons sortez sortent sortir sort-i sorti',sentir:'sens sens sent sentons sentez sentent sentir sent-i senti',
 mentir:'mens mens ment mentons mentez mentent mentir ment-i menti',repentir:'repens repens repent repentons repentez repentent repentir repent-i repenti',
 servir:'sers sers sert servons servez servent servir serv-i servi',fuir:'fuis fuis fuit fuyons fuyez fuient fuir fu-i fui',
 bouillir:'bous bous bout bouillons bouillez bouillent bouillir bouill-i bouilli',vêtir:'vêts vêts vêt vêtons vêtez vêtent vêtir vêt-i vêtu',
 cevoir:'çois çois çoit cevons cevez çoivent cevr ç-u çu',voir:'vois vois voit voyons voyez voient verr v-i vu',prévoir:'prévois prévois prévoit prévoyons prévoyez prévoient prévoir prév-i prévu',
 pourvoir:'pourvois pourvois pourvoit pourvoyons pourvoyez pourvoient pourvoir pourv-u pourvu',
 devoir:'dois dois doit devons devez doivent devr d-u dû',pouvoir:'peux peux peut pouvons pouvez peuvent pourr p-u pu',
 savoir:'sais sais sait savons savez savent saur s-u su',vouloir:'veux veux veut voulons voulez veulent voudr voul-u voulu',
 valoir:'vaux vaux vaut valons valez valent vaudr val-u valu',falloir:'- - faut - - - faudr fall-u fallu',pleuvoir:'- - pleut - - - pleuvr pl-u plu',
 mouvoir:'meus meus meut mouvons mouvez meuvent mouvr m-u mû',asseoir:'assieds assieds assied asseyons asseyez asseyent assiér ass-i assis',
 prendre:'prends prends prend prenons prenez prennent prendr pr-i pris',mettre:'mets mets met mettons mettez mettent mettr m-i mis',battre:'bats bats bat battons battez battent battr batt-i battu',
 vaincre:'vaincs vaincs vainc vainquons vainquez vainquent vaincr vainqu-i vaincu',suivre:'suis suis suit suivons suivez suivent suivr suiv-i suivi',vivre:'vis vis vit vivons vivez vivent vivr véc-u vécu',
 crire:'cris cris crit crivons crivez crivent crir criv-i crit',lire:'lis lis lit lisons lisez lisent lir l-u lu',rire:'ris ris rit rions riez rient rir r-i ri',frire:'fris fris frit faisons+frire faites+frire font+frire frir - frit',
 dire:'dis dis dit disons disez disent dir d-i dit',suffire:'suffis suffis suffit suffisons suffisez suffisent suffir suff-i suffi',
 uire:'uis uis uit uisons uisez uisent uir uis-i uit',nuire:'nuis nuis nuit nuisons nuisez nuisent nuir nuis-i nui',
 faire:'fais fais fait faisons faites font fer f-i fait',plaire:'plais plais plaît plaisons plaisez plaisent plair pl-u plu',taire:'tais tais tait taisons taisez taisent tair t-u tu',
 traire:'trais trais trait trayons trayez traient trair - trait',
 naître:'nais nais naît naissons naissez naissent naîtr naqu-i né',aître:'ais ais aît aissons aissez aissent aîtr -u u',
 croître:'croîs croîs croît croissons croissez croissent croîtr cr-û crû',accroître:'accrois accrois accroît accroissons accroissez accroissent accroîtr accr-u accru',
 indre:'ins ins int ignons ignez ignent indr ign-i int',croire:'crois crois croit croyons croyez croient croir cr-u cru',boire:'bois bois boit buvons buvez boivent boir b-u bu',
 coudre:'couds couds coud cousons cousez cousent coudr cous-i cousu',moudre:'mouds mouds moud moulons moulez moulent moudr moul-u moulu',
 résoudre:'résous résous résout résolvons résolvez résolvent résoudr résol-u résolu',dissoudre:'dissous dissous dissout dissolvons dissolvez dissolvent dissoudr dissol-u dissous',
 clure:'clus clus clut cluons cluez cluent clur cl-u clu',inclure:'inclus inclus inclut incluons incluez incluent inclur incl-u inclus',
 rompre:'romps romps rompt rompons rompez rompent rompr romp-i rompu',haïr:'hais hais hait haïssons haïssez haïssent haïr ha-ï haï'
};
// Endings that only look like one of the rows above.
const REGULAR_IR=/(?:^assortir|^répartir|asservir|^assouvir|^ralentir|^retentir|^investir|^travestir|^nantir|^garantir|^amortir|^avertir|^convertir|^divertir|^pervertir|^subvertir|^invertir|^impartir|^mûrir|^nourrir|^pourrir|^fleurir|^maudire|^invêtir)$/;
const KEYS=Object.keys(ROWS).sort((a,b)=>b.length-a.length);
const PREFIX={rire:/^(?:sou)?$/,taire:/^$/,lire:/^(?:re|é|réé)?$/,voir:/^(?:re|entre)?$/,traire:/^(?:|ex|dis|abs|sous|re)$/,dire:/^(?:re|inter|contre|pré|mé|dé)?$/,haïr:/^$/,naître:/^(?:re)?$/,frire:/^$/,sentir:/^(?:|con|res|pres|as)$/,mentir:/^(?:dé)?$/,partir:/^(?:re|dé)?$/,sortir:/^(?:res)?$/,servir:/^(?:des|res)?$/,tenir:/./,dormir:/./};
const fits=(v,key)=>{
 if(!v.endsWith(key)||REGULAR_IR.test(v))return false;
 const p=v.slice(0,-key.length),rule=PREFIX[key];
 return !rule||rule.source==='.'||rule.test(p);
};
// Whole-verb exceptions to the forms that follow from a row.
const EXACT={
 être:{pres:A('suis es est sommes êtes sont'),impf:'ét',fut:'ser',past:['f','u'],part:'été',ger:'étant',sub:A('sois sois soit soyons soyez soient'),cmd:A('sois soyons soyez')},
 avoir:{pres:A('ai as a avons avez ont'),impf:'av',fut:'aur',past:['e','u'],part:'eu',ger:'ayant',sub:A('aie aies ait ayons ayez aient'),cmd:A('aie ayons ayez')},
 aller:{pres:A('vais vas va allons allez vont'),fut:'ir',sub:A('aille ailles aille allions alliez aillent'),cmd:A('va allons allez')}
};
const EXTRA={
 faire:{sub:A('fasse fasses fasse fassions fassiez fassent')},savoir:{sub:A('sache saches sache sachions sachiez sachent'),ger:'sachant',cmd:A('sache sachons sachez')},
 pouvoir:{sub:A('puisse puisses puisse puissions puissiez puissent')},vouloir:{sub:A('veuille veuilles veuille voulions vouliez veuillent'),cmd:['veuille / veux','veuillons / voulons','veuillez / voulez']},
 valoir:{sub:A('vaille vailles vaille valions valiez vaillent')},falloir:{impf:'fall',sub:A('- - faille - - -'),ger:'-'},pleuvoir:{impf:'pleuv',sub:A('- - pleuve - - -'),ger:'pleuvant'}
};
// -eler and -eter: most common verbs take è; these double the consonant.
const DOUBLED=/(?:^app|^rapp|^ép|^renouv|^ensorc|^fic|^étinc|^amonc|^morc|^niv|^jum|^att|^dét|^ruiss|^gromm|^cr(?:aqu|én)|^ressem|^déniv|^chanc|^dent|^mus|^dém?us)el$|(?:^j|^proj|^rej|^interj|^feuill|^étiqu|^déchiqu|^décach|^empaqu|^cach|^paqu|^hoqu|^vol|^caqu|^cliqu|^coqu|^brev|^pellet?|^parqu|^tach|^mouch|^épouss)et$/;

const cache={};
function group(v){return v.endsWith('er')?'er':v.endsWith('ir')||v==='maudire'?'ir':v.endsWith('ïr')?'ir':'re'}
function stem(v){return v.endsWith('oir')?v.slice(0,-3):v.slice(0,-2)}
// The regular pattern of parler, finir and vendre.
function regular(v,t,i=0){
 const g=group(v),s=v==='maudire'?'maud':stem(v);
 const pres=j=>g==='re'&&j===2&&/[dt]$/.test(s)?s:join(s,PRES[g][j]),long=g==='ir'?s+'iss':s;
 if(t==='pres')return pres(i);
 if(t==='impf')return join(long,IMPF[i]);
 if(t==='fut'||t==='cond')return s+{er:'er',ir:'ir',re:'r'}[g]+(t==='fut'?FUT:IMPF)[i];
 if(t==='sub')return long+SUB[i];
 if(t==='rem')return join(s,PAST[g==='er'?'a':'i'][i]);
 if(t==='part')return s+{er:'é',ir:'i',re:'u'}[g];
 if(t==='ger')return join(long,'ant');
 if(t==='cmd')return i===1?pres(1).replace(/es$/,'e'):pres(i);
 return '';
}
// All simple forms of a verb, before any pronoun.
function table(v){
 if(cache[v])return cache[v];
 const own=EXACT[v]||{},key=!EXACT[v]&&v!=='maudire'&&KEYS.find(k=>fits(v,k));
 const make=(t,n=6)=>Array.from({length:n},(_,i)=>regular(v,t,i));
 let f={pres:make('pres'),impf:make('impf'),rem:make('rem'),fut:make('fut'),cond:make('cond'),sub:make('sub'),part:regular(v,'part'),ger:regular(v,'ger')};
 const past=(s,type)=>type==='û'?A('ûs ûs ût ûmes ûtes ûrent').map(e=>s+e):type==='ï'?A('ïs ïs ït ïmes ïtes ïrent').map(e=>s+e):type?PAST[type].map(e=>s+e):Array(6).fill('');
 if(key){
  const p=v.slice(0,-key.length),x=ROWS[key].split(' '),put=w=>w==='-'?'':p+w.replace('+',' '),extra=EXTRA[key]||{};
  const pres=x.slice(0,6).map(put),[,future,simple,part]=[0,...x.slice(6)],nous=extra.impf?p+extra.impf:pres[3].replace(/ons$/,''),ils=pres[5].replace(/ent$/,'');
  const split=simple==='-'?['','']:simple.split('-');
  f={pres,impf:IMPF.map(e=>nous+e),fut:FUT.map(e=>p+future+e),cond:IMPF.map(e=>p+future+e),rem:past(p+split[0],split[1]),part:p+part,
   sub:extra.sub?extra.sub.map(put):SUB.map((e,i)=>(i===3||i===4?nous:ils)+e),ger:extra.ger==='-'?'':p+(extra.ger||nous.slice(p.length)+'ant')};
  if(extra.cmd)f.cmd=extra.cmd.map(c=>variants(c,put));
  // dites and redites, but interdisez and contredisez.
  if(key==='dire'&&(p===''||p==='re'))f.pres[4]=p+'dites';
  if(key==='mouvoir'&&p)f.part=p+'mu';
  if(key==='frire'){f.impf=A('faisais faisais faisait faisions faisiez faisaient').map(y=>y+' frire');f.sub=A('fasse fasses fasse fassions fassiez fassent').map(y=>y+' frire');f.ger='faisant frire'}
 }else if(EXACT[v]){
  f.pres=own.pres;if(own.impf)f.impf=IMPF.map(e=>own.impf+e);f.fut=FUT.map(e=>own.fut+e);f.cond=IMPF.map(e=>own.fut+e);f.sub=own.sub;f.cmd=own.cmd;
  if(own.past)f.rem=past(...own.past);if(own.part)f.part=own.part;if(own.ger)f.ger=own.ger;
 }else if(v==='maudire')f.part='maudit';
 else if(group(v)==='er'){
  // The vowel or consonant before a silent e changes: j’achète, j’appelle, j’espère, j’emploie.
  const s=stem(v),silent=(change,future=true)=>{
   for(const t of ['pres','sub'])[0,1,2,5].forEach(i=>{const end=(t==='pres'?PRES.er:SUB)[i];f[t][i]=change(s).split(' / ').map(x=>x+end).join(' / ')});
   if(future){f.fut=FUT.map(e=>change(s).split(' / ').map(x=>x+'er'+e).join(' / '));f.cond=IMPF.map(e=>change(s).split(' / ').map(x=>x+'er'+e).join(' / '))}
  };
  if(DOUBLED.test(s))silent(x=>x+x.at(-1));
  else if(/e(?:[bcdghjklmnprstvz]|vr)$/.test(s))silent(x=>x.replace(/e([^e]+)$/,'è$1'));
  else if(/é(?:[bcdfghjklmnprstvyz]|[bcdfgptv][rl]|gu|qu|gn|ch)$/.test(s))silent(x=>x.replace(/é([^é]+)$/,'è$1'),false);
  else if(/ay$/.test(s))silent(x=>x.slice(0,-1)+'i / '+x);
  else if(/[ou]y$/.test(s)){silent(x=>x.slice(0,-1)+'i');if(/envoy$/.test(s)){const e=s.slice(0,-2)+'err';f.fut=FUT.map(x=>e+x);f.cond=IMPF.map(x=>e+x)}}
 }
 if(!f.cmd)f.cmd=[1,3,4].map(i=>i===1?f.pres[1].split(' / ').map(x=>x.replace(/es$/,'e')).join(' / '):f.pres[i]);
 return cache[v]=f;
}
function simple(v,t,i=0){
 const f=table(v);
 if(t==='part'||t==='ger')return f[t];
 if(t==='cmd')return i===1?f.cmd[0]:i===3?f.cmd[1]:i===4?f.cmd[2]:'';
 return f[t]?.[i]||'';
}

// Auxiliary of the compound tenses: a avoir, e être, B être or avoir.
let AUX={};
const setAuxiliaries=x=>{AUX=x};
const AWAY='s’en aller',reflexive=v=>/^(?:se |s’)/.test(v),baseVerb=v=>v===AWAY?'aller':v.replace(/^(?:se |s’)/,'');
// Here the pronoun means "to oneself", so the participle does not agree: elles se sont dit.
const UNCHANGED=new Set(['se dire','se demander','se permettre','s’imaginer','se figurer','se rappeler','s’approprier','se procurer','s’offrir','se parler','se partager']);
const ONLY=new Set(['falloir','pleuvoir','neiger','grêler','tonner']);
const NO_COMMAND=new Set('pouvoir devoir falloir valoir pleuvoir neiger grêler tonner exister appartenir suffire coûter concerner signifier consister dépendre durer sembler paraître provenir résulter survenir déplaire convenir coïncider concorder équivaloir subsister nécessiter émaner naître décéder frire traire'.split(' ').concat(['se produire','s’avérer','se situer','s’écouler','se dérouler','se refléter']));
const CLITIC=['me','te','se','nous','vous','se'];
const withClitic=(i,f,v)=>{const c=CLITIC[i];return v===AWAY?(c.endsWith('e')?c.slice(0,-1)+'’en ':c+' en ')+f:c.endsWith('e')?elide(c,f):c+' '+f};
// I may be a woman, and so may all of us: allé(e), allé(e)s, allé(e)(s); mis(e), mis(es).
const agreed=(part,i)=>part+(i<2?'(e)':i===2?'(e)':i===4?'(e)(s)':/s$/.test(part)?'(es)':'(e)s');
function compound(v,t,i,part){
 const tense=t==='pp'?'pres':'impf';
 if(reflexive(v)){const be=withClitic(i,simple('être',tense,i),v);return be+' '+(UNCHANGED.has(v)?part:agreed(part,i))}
 const aux=AUX[v]||'a',have=simple('avoir',tense,i)+' '+part,be=simple('être',tense,i)+' '+agreed(part,i);
 return {a:have,e:be,B:be+' / '+have}[aux];
}
function dress(v,t,i,f){
 if(!f)return '';
 if(t==='part')return f;
 if(t==='ger')return reflexive(v)?withClitic(2,f,v):f;
 if(t==='cmd')return !reflexive(v)?f:v===AWAY?['','va-t’en','','allons-nous-en','allez-vous-en'][i]:variants(f,x=>x+['','-toi','','-nous','-vous'][i]);
 if(t==='neg')return variants(f,x=>elide('ne',reflexive(v)?withClitic(i,x,v):x)+' pas');
 return reflexive(v)?variants(f,x=>withClitic(i,x,v)):f;
}
const offered=(v,t,i)=>['ger','part'].includes(t)||(!ONLY.has(v)||i===2)&&!(['cmd','neg'].includes(t)&&(![1,3,4].includes(i)||NO_COMMAND.has(v)));
function form(v,t,i=0){
 if(!offered(v,t,i))return '';
 const base=baseVerb(v);
 if(t==='pp'||t==='pqp')return compound(v,t,i,simple(base,'part'));
 return dress(v,t,i,simple(base,t==='neg'?'cmd':t,i));
}
// The regular pattern, used to highlight what differs.
function expected(v,t,i=0){
 const f=form(v,t,i);if(!f)return '';
 const base=baseVerb(v),r=t==='pp'||t==='pqp'?compound(v,t,i,regular(base,'part')):dress(v,t,i,regular(base,t==='neg'?'cmd':t,i));
 return f.split(' / ').includes(r)?f:r;
}
const TENSES=['pres','impf','rem','fut','cond','sub','cmd'];
const isIrregular=v=>{const b=baseVerb(v);return ['ger','part'].some(t=>simple(b,t)!==regular(b,t))||TENSES.some(t=>PEOPLE.some((_,i)=>{const f=simple(b,t,i);return f&&!f.split(' / ').includes(regular(b,t,i))}))};
// il is the only subject of weather verbs and falloir.
const impersonal=v=>ONLY.has(v);
// je becomes j’ before a vowel sound.
const subject=(pronoun,f)=>f&&/^je\b/.test(pronoun)&&vowel(f)?pronoun.replace(/^je/,'j’'):pronoun;
// The participle on a card, for the person shown: il est allé, elle est allée, ils sont allés, elles sont allées.
const agreement=(text,person)=>{
 const end={il:['','','s',''],on:['','','s',''],elle:['e','','s',''],ils:['','s','s',''],elles:['e','es','s','es']}[person];
 return end?text.replace(/\(e\)(?!s|\()/g,end[0]).replace(/\(es\)/g,end[3]).replace(/\(e\)s/g,person==='elles'?'es':'s'):text;
};
return {AWAY,agreed:agreement,PEOPLE,TENSES,form,regular,expected,isIrregular,baseVerb,reflexive,setAuxiliaries,impersonal,subject,elide,vowel};
})();
