// SPDX-License-Identifier: GPL-3.0-only
// Italian conjugation rules. Everything stays inside ITALIAN so that no Spanish study data is affected.
const ITALIAN=(()=>{
// A slash inside a word separates two accepted forms.
const A=s=>s.split(' ').map(x=>x.replace('/',' / '));
const PEOPLE=['io','tu','lui / lei','noi','voi','loro'];
// Simple forms only. The passato prossimo and other compounds also need each verb's auxiliary.
const TENSES=['pres','impf','rem','fut','cond','sub','subimpf','cmd','neg'];
const variants=(f,change)=>f.split(' / ').map(change).join(' / ');
const VOWEL=/^[aeiouàèéìòù]/;

// Shared endings, added to a stem that already includes any theme vowel.
const IMPF=A('vo vi va vamo vate vano'),SUBIMPF=A('ssi ssi sse ssimo ste ssero');
const FUT=A('ò ai à emo ete anno'),COND=A('ei esti ebbe emmo este ebbero');
const REG={
 are:{pres:A('o i a iamo ate ano'),rem:A('ai asti ò ammo aste arono'),sub:A('i i i iamo iate ino'),theme:'a',part:'ato',ger:'ando'},
 ere:{pres:A('o i e iamo ete ono'),rem:A('ei esti é emmo este erono'),sub:A('a a a iamo iate ano'),theme:'e',part:'uto',ger:'endo'},
 ire:{pres:A('o i e iamo ite ono'),rem:A('ii isti ì immo iste irono'),sub:A('a a a iamo iate ano'),theme:'i',part:'ito',ger:'endo'}
};

// Whole-verb exceptions. `old` is the longer stem behind verbs such as dire and porre; `strong` is
// the stem of the io, lui/lei and loro forms of the passato remoto.
const EXACT={
 essere:{pres:A('sono sei è siamo siete sono'),impf:A('ero eri era eravamo eravate erano'),rem:A('fui fosti fu fummo foste furono'),future:'sar',sub:A('sia sia sia siamo siate siano'),subimpf:A('fossi fossi fosse fossimo foste fossero'),tu:'sii',voi:'siate',part:'stato'},
 avere:{pres:A('ho hai ha abbiamo avete hanno'),strong:'ebb',future:'avr',sub:A('abbia abbia abbia abbiamo abbiate abbiano'),tu:'abbi',voi:'abbiate'},
 andare:{pres:A('vado vai va andiamo andate vanno'),future:'andr',sub:A('vada vada vada andiamo andiate vadano'),tu:"va' / vai"},
 dare:{pres:A('do dai dà diamo date danno'),rem:A('diedi/detti desti diede/dette demmo deste diedero/dettero'),future:'dar',sub:A('dia dia dia diamo diate diano'),subimpf:A('dessi dessi desse dessimo deste dessero'),tu:"da' / dai"},
 stare:{pres:A('sto stai sta stiamo state stanno'),rem:A('stetti stesti stette stemmo steste stettero'),future:'star',sub:A('stia stia stia stiamo stiate stiano'),subimpf:A('stessi stessi stesse stessimo steste stessero'),tu:"sta' / stai"},
 fare:{old:'face',pres:A('faccio fai fa facciamo fate fanno'),strong:'fec',future:'far',sub:A('faccia faccia faccia facciamo facciate facciano'),tu:"fa' / fai",part:'fatto'},
 dire:{old:'dice',pres:A('dico dici dice diciamo dite dicono'),strong:'diss',future:'dir',sub:A('dica dica dica diciamo diciate dicano'),tu:"di'",part:'detto'},
 porre:{old:'pone',pres:A('pongo poni pone poniamo ponete pongono'),strong:'pos',future:'porr',sub:A('ponga ponga ponga poniamo poniate pongano'),part:'posto'},
 trarre:{old:'trae',pres:A('traggo trai trae traiamo traete traggono'),strong:'trass',future:'trarr',sub:A('tragga tragga tragga traiamo traiate traggano'),part:'tratto'},
 durre:{old:'duce',pres:A('duco duci duce duciamo ducete ducono'),strong:'duss',future:'durr',sub:A('duca duca duca duciamo duciate ducano'),part:'dotto'},
 bere:{old:'beve',pres:A('bevo bevi beve beviamo bevete bevono'),strong:'bevv',future:'berr',sub:A('beva beva beva beviamo beviate bevano'),part:'bevuto'},
 dovere:{pres:A('devo devi deve dobbiamo dovete devono'),rem:A('dovetti/dovei dovesti dovette/dové dovemmo doveste dovettero/doverono'),future:'dovr',sub:A('debba debba debba dobbiamo dobbiate debbano'),noCommand:true},
 potere:{pres:A('posso puoi può possiamo potete possono'),rem:A('potei potesti poté potemmo poteste poterono'),future:'potr',sub:A('possa possa possa possiamo possiate possano'),noCommand:true},
 volere:{pres:A('voglio vuoi vuole vogliamo volete vogliono'),strong:'voll',future:'vorr',sub:A('voglia voglia voglia vogliamo vogliate vogliano'),voi:'vogliate'},
 sapere:{pres:A('so sai sa sappiamo sapete sanno'),strong:'sepp',future:'sapr',sub:A('sappia sappia sappia sappiamo sappiate sappiano'),tu:'sappi',voi:'sappiate'},
 vedere:{strong:'vid',future:'vedr',part:'visto / veduto'},
 tenere:{pres:A('tengo tieni tiene teniamo tenete tengono'),strong:'tenn',future:'terr',sub:A('tenga tenga tenga teniamo teniate tengano')},
 venire:{pres:A('vengo vieni viene veniamo venite vengono'),strong:'venn',future:'verr',sub:A('venga venga venga veniamo veniate vengano'),part:'venuto'},
 rimanere:{pres:A('rimango rimani rimane rimaniamo rimanete rimangono'),strong:'rimas',future:'rimarr',sub:A('rimanga rimanga rimanga rimaniamo rimaniate rimangano'),part:'rimasto'},
 permanere:{pres:A('permango permani permane permaniamo permanete permangono'),strong:'permas',future:'permarr',sub:A('permanga permanga permanga permaniamo permaniate permangano'),part:'permaso'},
 valere:{pres:A('valgo vali vale valiamo valete valgono'),strong:'vals',future:'varr',sub:A('valga valga valga valiamo valiate valgano'),part:'valso'},
 dolere:{pres:A('dolgo duoli duole doliamo dolete dolgono'),strong:'dols',future:'dorr',sub:A('dolga dolga dolga doliamo doliate dolgano')},
 sedere:{pres:A('siedo siedi siede sediamo sedete siedono'),sub:A('sieda sieda sieda sediamo sediate siedano')},
 parere:{pres:A('paio pari pare paiamo parete paiono'),strong:'parv',future:'parr',sub:A('paia paia paia paiamo paiate paiano'),part:'parso',noCommand:true},
 morire:{pres:A('muoio muori muore moriamo morite muoiono'),sub:A('muoia muoia muoia moriamo moriate muoiano'),part:'morto'},
 salire:{pres:A('salgo sali sale saliamo salite salgono'),sub:A('salga salga salga saliamo saliate salgano')},
 udire:{pres:A('odo odi ode udiamo udite odono'),sub:A('oda oda oda udiamo udiate odano')},
 uscire:{pres:A('esco esci esce usciamo uscite escono'),sub:A('esca esca esca usciamo usciate escano')},
 empire:{ger:'empiendo',pres:A('empio empi empie empiamo empite empiono'),sub:A('empia empia empia empiamo empiate empiano')},
 compiere:{pres:A('compio compi compie compiamo compite compiono'),rem:A('compii compisti compì compimmo compiste compirono'),sub:A('compia compia compia compiamo compiate compiano'),voi:'compite',part:'compiuto',ger:'compiendo'},
 seppellire:{part:'sepolto / seppellito'},
 adempiere:{pres:A('adempio adempi adempie adempiamo adempite adempiono'),rem:A('adempii adempisti adempì adempimmo adempiste adempirono'),sub:A('adempia adempia adempia adempiamo adempiate adempiano'),voi:'adempite',part:'adempiuto',ger:'adempiendo'},
 cuocere:{pres:A('cuocio cuoci cuoce cuociamo cuocete cuociono'),strong:'coss',sub:A('cuocia cuocia cuocia cuociamo cuociate cuociano'),part:'cotto'},
 nuocere:{pres:A('nuoccio nuoci nuoce nuociamo nuocete nuocciono'),strong:'nocqu',sub:A('nuoccia nuoccia nuoccia nuociamo nuociate nuocciano'),part:'nuociuto'},
 spegnere:{pres:A('spengo spegni spegne spegniamo spegnete spengono'),strong:'spens',sub:A('spenga spenga spenga spegniamo spegniate spengano'),part:'spento'},
 apparire:{pres:A('appaio appari appare appariamo apparite appaiono'),strong:'apparv',sub:A('appaia appaia appaia appariamo appariate appaiano'),part:'apparso'},
 comparire:{pres:A('compaio compari compare compariamo comparite compaiono'),strong:'comparv',sub:A('compaia compaia compaia compariamo compariate compaiano'),part:'comparso'},
 scomparire:{pres:A('scompaio scompari scompare scompariamo scomparite scompaiono'),strong:'scomparv',sub:A('scompaia scompaia scompaia scompariamo scompariate scompaiano'),part:'scomparso'},
 cadere:{strong:'cadd',future:'cadr'},vivere:{strong:'viss',future:'vivr',part:'vissuto'},godere:{future:'godr'}
};
// Verbs built on the ones above: a prefix plus the base, where only the base changes.
const DERIVED={
 avere:A('riavere'),
 fare:A('rifare soddisfare disfare assuefare contraffare sopraffare strafare liquefare stupefare'),
 dire:A('ridire disdire contraddire predire benedire maledire indire interdire'),
 vedere:A('rivedere prevedere provvedere intravedere avvedere ravvedere travedere stravedere sprovvedere'),
 sapere:A('risapere'),volere:A('rivolere'),dare:A('ridare'),stare:A('ristare'),
 tenere:A('ottenere mantenere contenere sostenere ritenere trattenere appartenere astenere detenere intrattenere attenere rattenere'),
 venire:A('avvenire divenire intervenire pervenire prevenire provenire rinvenire svenire convenire sconvenire sopravvenire sovvenire contravvenire riconvenire addivenire rivenire'),
 valere:A('prevalere equivalere avvalere rivalere invalere'),dolere:A('condolere'),sedere:A('possedere soprassedere'),
 morire:A('premorire'),salire:A('risalire assalire trasalire'),udire:A('riudire'),uscire:A('riuscire fuoriuscire'),empire:A('riempire'),
 cuocere:A('scuocere ricuocere stracuocere'),apparire:A('riapparire'),comparire:A('ricomparire'),
 cadere:A('accadere decadere ricadere scadere'),vivere:A('convivere sopravvivere rivivere')
};
const DERIVED_BASE={};for(const [base,list] of Object.entries(DERIVED))for(const v of list)DERIVED_BASE[v]=base;
// Regular futures and other details that differ from the base verb.
const OVERRIDE={
 prevedere:{future:'prevedr'},provvedere:{future:'provveder',part:'provvisto / provveduto'},sprovvedere:{future:'sprovveder'},
 convivere:{future:'convivr'},benedire:{tu:'benedici'},maledire:{tu:'maledici'},contraddire:{tu:'contraddici'},predire:{tu:'predici'},disdire:{tu:'disdici'},indire:{tu:'indici'},interdire:{tu:'interdici'},
 riavere:{pres:A('riho/riò rihai/riài riha/rià riabbiamo riavete rihanno/riànno')},
 soddisfare:{pres:A('soddisfo/soddisfaccio soddisfi/soddisfai soddisfa soddisfacciamo soddisfate soddisfano/soddisfanno'),sub:A('soddisfi/soddisfaccia soddisfi/soddisfaccia soddisfi/soddisfaccia soddisfacciamo soddisfacciate soddisfino/soddisfacciano'),tu:'soddisfa'}
};
// Passato remoto stem and past participle of -ere verbs, by ending. The longest match wins.
const STRONG={
 endere:'es eso',vendere:'',fendere:'',difendere:'difes difeso',offendere:'offes offeso',splendere:'',pendere:'',dipendere:'dipes dipeso',sospendere:'sospes sospeso',appendere:'appes appeso',spendere:'spes speso',propendere:'propes propeso',
 idere:'is iso',stridere:'',scindere:'sciss scisso',udere:'us uso',adere:'as aso',ledere:'les leso',edere:'',chiedere:'chies chiesto',succedere:'success successo',concedere:'concess concesso',
 rodere:'ros roso',plodere:'plos ploso',fondere:'fus fuso',spondere:'spos sposto',scondere:'scos scosto',tundere:'tus tuso',perdere:'pers perso',mordere:'mors morso',ardere:'ars arso',espandere:'- espanso',
 leggere:'less letto',reggere:'ress retto',teggere:'tess tetto',figgere:'fiss fisso',sconfiggere:'sconfiss sconfitto',trafiggere:'trafiss trafitto',friggere:'friss fritto',fliggere:'fliss flitto',struggere:'struss strutto',
 ngere:'ns nto',stringere:'strins stretto',restringere:'restrins ristretto',rgere:'rs rto',mergere:'mers merso',spargere:'spars sparso',spergere:'spers sperso',tergere:'ters terso',vergere:'- -',ergere:'ers erto',volgere:'vols volto',fulgere:'fuls fulso',indulgere:'induls indulto',
 dirigere:'diress diretto',erigere:'eress eretto',ligere:'less letto',esigere:'- esatto',transigere:'- transatto',redigere:'redass redatto',
 ncere:'ns nto',torcere:'tors torto',acere:'acqu aciuto',oscere:'obb osciuto',crescere:'crebb cresciuto',nascere:'nacqu nato',
 sumere:'suns sunto',consumere:'',primere:'press presso',redimere:'redens redento',mettere:'mis messo',flettere:'- flesso',riflettere:'- riflettuto / riflesso',nettere:'- nesso',correre:'cors corso',
 scrivere:'scriss scritto',scuotere:'scoss scosso',percuotere:'percoss percosso',muovere:'moss mosso',solvere:'sols solto',volvere:'- voluto',piovere:'piovv piovuto',discutere:'discuss discusso',incutere:'incuss incusso',
 sistere:'- sistito',rompere:'rupp rotto',pellere:'puls pulso',eccellere:'eccels eccelso',nguere:'ns nto',ogliere:'ols olto',scegliere:'scels scelto',svellere:'svels svelto'
};
const STRONG_KEYS=Object.keys(STRONG).sort((a,b)=>b.length-a.length);
// -ire verbs without -isc-. Verbs with both patterns list the more usual one first.
const PLAIN_IRE=new Set(A('sentire risentire acconsentire consentire dissentire presentire assentire dormire riaddormire partire ripartire dipartire aprire riaprire coprire scoprire ricoprire riscoprire offrire soffrire servire seguire inseguire proseguire eseguire conseguire perseguire susseguire vestire rivestire investire travestire svestire reinvestire fuggire sfuggire rifuggire bollire ribollire sobbollire cucire ricucire scucire pentire avvertire preavvertire convertire riconvertire divertire invertire pervertire sovvertire'));
const BOTH_IRE=new Set(A('mentire smentire nutrire inghiottire assorbire applaudire tossire aborrire'));
const ISC_FIRST=new Set(A('smentire assorbire aborrire'));
// -iare verbs whose i is stressed in the io form keep it before another i.
const STRESSED_I=new Set(A('inviare rinviare avviare riavviare sviare deviare traviare spiare sciare espiare obliare striare fuorviare'));
// Final accents appear only on longer words: fa but rifà, do but ridò.
const accentLast=s=>s.replace(/[aeo]$/,c=>({a:'à',e:'è',o:'ò'})[c]);

function group(v){return v.endsWith('are')?'are':v.endsWith('ire')?'ire':'ere'}
function info(v){
 if(EXACT[v])return {e:EXACT[v],prefix:''};
 const base=DERIVED_BASE[v]||(v.endsWith('porre')?'porre':v.endsWith('trarre')?'trarre':v.endsWith('durre')?'durre':null);
 if(!base)return {e:{},prefix:''};
 return {e:{...EXACT[base]},own:OVERRIDE[v]||{},base,prefix:v.slice(0,-base.length)};
}
function strongEre(v){
 const key=v.endsWith('ere')&&STRONG_KEYS.find(k=>v.endsWith(k));if(!key||!STRONG[key])return {};
 const [stem,...rest]=STRONG[key].split(' '),part=rest.join(' '),p=v.slice(0,-key.length);
 return {strong:stem==='-'?null:p+stem,part:!part||part==='-'?null:variants(part,x=>p+x)};
}
// Keep the sound of the stem before an ending.
function join(v,s,end){
 if(v.endsWith('are')){
  if(/[cg]$/.test(s)&&/^[ei]/.test(end))return s+'h'+end;
  if(/(?:[cg]|sc)i$/.test(s)&&/^e/.test(end)&&!STRESSED_I.has(v))return s.slice(0,-1)+end;
  if(s.endsWith('i')&&/^i/.test(end)&&!(STRESSED_I.has(v)&&!/^ia/.test(end)))return s.slice(0,-1)+end;
 }
 return s+end;
}
function regular(v,t,i){
 const g=group(v),r=REG[g],s=v.slice(0,-3);
 if(v.endsWith('rre'))return regular(info(v).prefix+info(v).e.old+'re',t,i);
 if(t==='part')return s+(g==='ere'&&/(?:[^s]c|sc)$/.test(s)?'i':'')+r.part;
 if(t==='ger')return s+r.ger;
 if(t==='impf')return s+r.theme+IMPF[i];
 if(t==='subimpf')return s+r.theme+SUBIMPF[i];
 if(t==='fut'||t==='cond')return join(v,s,(g==='ire'?'ir':'er')+(t==='fut'?FUT:COND)[i]);
 if(t==='cmd')return i===0?'':i===1?(g==='are'?s+'a':regular(v,'pres',1)):i===3||i===4?regular(v,'pres',i):regular(v,'sub',i);
 if(t==='neg')return i===0?'':'non '+(i===1?v:regular(v,'cmd',i));
 return join(v,s,r[t][i]);
}
function ire(v,t,i){
 const s=v.slice(0,-3),plain=regular(v,t,i);
 if(![0,1,2,5].includes(i))return plain;
 // cucire keeps its soft c: cucio, cuciono.
 const kept=/cucire$/.test(v)&&VOWEL.test(REG.ire[t][i])&&/^[oa]/.test(REG.ire[t][i])?s+'i'+REG.ire[t][i]:plain;
 if(PLAIN_IRE.has(v))return kept;
 const isc=s+'isc'+REG.ire[t][i];
 return BOTH_IRE.has(v)?(ISC_FIRST.has(v)?isc+' / '+kept:kept+' / '+isc):isc;
}
function ere(v,t,i){
 const s=v.slice(0,-3),end=REG.ere[t][i],hard=/^[oa]/.test(end),soft=t==='sub'?i===3||i===4:i===3;
 if(v.endsWith('gliere'))return hard?s.slice(0,-3)+'lg'+end:s.endsWith('gli')&&/^i/.test(end)?s.slice(0,-1)+end:s+end;
 if(/(?:piacere|giacere|tacere)$/.test(v)){if(hard)return s+'ci'+end;if(soft)return s+(v.endsWith('tacere')?'':'c')+end}
 return s+end;
}
function simple(v,t,i=0){
 const {e:base,own={},prefix,base:from}=info(v),e={...base,...own},g=group(v),s=v.slice(0,-3);
 const has=k=>Object.hasOwn(own,k)?'own':Object.hasOwn(base,k)?'base':null;
 const get=(k,value)=>variants(value,x=>(has(k)==='own'?'':prefix)+x);
 if(t==='neg')return i===0||e.noCommand?'':i===1?'non '+v:'non '+simple(v,'cmd',i);
 if(t==='cmd'){
  if(i===0||e.noCommand)return '';
  if(i===1){
   if(e.tu)return has('tu')==='base'&&from?(from==='fare'?prefix+'fai':from==='dare'||from==='stare'?prefix+base.tu.split(' / ')[1]:get('tu',e.tu)):e.tu;
   return g==='are'?s+'a':simple(v,'pres',1);
  }
  if(i===4)return e.voi?get('voi',e.voi):simple(v,'pres',4);
  return i===3?simple(v,'pres',3):simple(v,'sub',i);
 }
 if(e.old){
  const full=prefix+e.old;
  if(t==='impf')return full+IMPF[i];if(t==='subimpf')return full+SUBIMPF[i];if(t==='ger')return full.slice(0,-1)+'endo';
  if(t==='rem'&&[1,3,4].includes(i))return full+A('- sti - mmo ste -')[i];
 }
 if(t==='fut'||t==='cond')return e.future?get('future',e.future)+(t==='fut'?FUT:COND)[i]:regular(v,t,i);
 if(e[t]){
  let f=Array.isArray(e[t])?e[t][i]:e[t];
  if(has(t)==='base'&&prefix&&t==='pres'&&['fare','dare','stare','sapere'].includes(from)&&(i===0&&['do','sto','so'].includes(f)||i===2&&['fa','sta','sa'].includes(f)))f=accentLast(f);
  return get(t,f);
 }
 if(t==='rem'||t==='part'){
  const strong=e.strong?prefix+e.strong:strongEre(v).strong;
  if(t==='part'){const p=strongEre(v).part;return !Object.keys(base).length&&p?p:/(?:aprire|coprire)$/.test(v)?s.slice(0,-1)+'erto':/(?:offrire|soffrire)$/.test(v)?s.slice(0,-1)+'erto':regular(v,'part')}
  if([0,2,5].includes(i)){
   if(strong)return strong+A('i - e - - ero')[i];
   const f=regular(v,'rem',i);
   if(g==='ere'&&(!/tere$/.test(v)||/sistere$/.test(v)))return f+' / '+s+A('etti - ette - - ettero')[i];
   return f;
  }
  return regular(v,'rem',i);
 }
 if(t==='pres'||t==='sub')return g==='ire'?ire(v,t,i):g==='ere'?ere(v,t,i):regular(v,t,i);
 return regular(v,t,i);
}
// Auxiliary of the passato prossimo: a avere, e essere, b avere or essere, B essere or avere.
let AUX={};
const setAuxiliaries=x=>{AUX=x};
const reflexive=v=>v.endsWith('rsi');
// opporsi comes from opporre and distrarsi from distrarre, but mostrarsi from mostrare.
const FROM_RRE=/(?:porsi|dursi|^(?:trarsi|attrarsi|astrarsi|distrarsi|ritrarsi|sottrarsi))$/;
const baseVerb=v=>!reflexive(v)?v:v.slice(0,-2)+(FROM_RRE.test(v)?'re':'e');
// Verbs used only in some persons, and verbs without a natural command.
const ONLY={piovere:[2],nevicare:[2],tuonare:[2,5],succedere:[2,5],accadere:[2,5],avvenire:[2,5],occorrere:[2,5],spettare:[2,5],ammontare:[2,5],trapelare:[2,5],avverarsi:[2,5]};
const NO_COMMAND=new Set(A('potere dovere volere parere piacere sembrare costare valere esistere appartenere dipendere bastare durare significare succedere piovere capitare nascere nevicare tuonare accadere avvenire occorrere spettare ammontare trapelare avverarsi consistere risultare dispiacere derivare provenire importare scadere fluire sbocciare'));
const CLITIC=A('mi ti si ci vi si');
function perfect(v,i,participle){
 const aux=reflexive(v)?'e':AUX[v]||'a',plural=i>2,part=participle.split(' / ')[0].slice(0,-1);
 const agreed=part+(plural?'i':'o')+(ONLY[v]?.length===1?'':plural?'/e':'/a');
 const have=simple('avere','pres',i)+' '+part+'o',be=(reflexive(v)?CLITIC[i]+' ':'')+simple('essere','pres',i)+' '+agreed;
 return {a:have,e:be,b:have+' / '+be,B:be+' / '+have}[aux];
}
function reflect(v,t,i,f){
 if(!reflexive(v)||!f||t==='part'||t==='pp')return f;
 if(t==='ger')return f+'si';
 if(t==='neg'&&i===1)return 'non '+v.slice(0,-2)+'ti';
 // The short commands double the t: fa' + ti gives fatti.
 if(t==='cmd'&&i===1&&/'/.test(f))return f.split(' / ').find(x=>x.endsWith("'")).slice(0,-1)+'tti';
 const no=t==='neg'?'non ':'';
 return variants(no?f.slice(4):f,x=>no+((t==='cmd'||t==='neg')&&[1,3,4].includes(i)?x+CLITIC[i]:CLITIC[i]+' '+x));
}
const offered=(v,t,i)=>['ger','part'].includes(t)||(!ONLY[v]||ONLY[v].includes(i))&&!(NO_COMMAND.has(v)&&['cmd','neg'].includes(t));
function form(v,t,i=0){
 if(!offered(v,t,i))return '';
 const base=baseVerb(v);
 return t==='pp'?perfect(v,i,simple(base,'part')):reflect(v,t,i,simple(base,t,i));
}
// The regular pattern, used to highlight what differs.
function expected(v,t,i=0){
 if(!offered(v,t,i))return '';
 const f=form(v,t,i),base=baseVerb(v),r=t==='pp'?perfect(v,i,regular(base,'part')):reflect(v,t,i,regular(base,t,i));
 return f.split(' / ').includes(r)?f:r;
}
// Verbs with -isc- follow a regular pattern of their own.
const isIrregular=v=>[...TENSES,'ger','part'].some(t=>PEOPLE.some((_,i)=>{
 const f=form(v,t,i),base=baseVerb(v);
 return f!==expected(v,t,i)&&!(group(base)==='ire'&&(t==='cmd'||t==='neg'||t==='pres'||t==='sub')&&simple(base,'pres',0).split(' / ').some(x=>x.endsWith(base.slice(0,-3)+'isco')));
}));
return {PEOPLE,TENSES,form,regular,expected,isIrregular,baseVerb,setAuxiliaries};
})();
