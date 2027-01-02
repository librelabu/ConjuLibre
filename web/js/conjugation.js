// SPDX-License-Identifier: GPL-3.0-only
// European Spanish conjugation rules and stable pronoun/tense IDs.
const P=['yo','tú','él','ella','usted','nosotros','nosotras','vosotros','vosotras','ellos','ellas','ustedes'];
const PI=[0,1,2,2,2,3,3,4,4,5,5,5];
// Keep legacy pronoun IDs stable for imported and saved preferences. Study each plural form once.
const STUDY_PEOPLE=P.map((_,i)=>i).filter(i=>i!==6&&i!==8);
const STUDY_PEOPLE_IDS=new Set(STUDY_PEOPLE);
function normalizePeople(people){return Array.isArray(people)?[...new Set(people.map(i=>i===6?5:i===8?7:i).filter(i=>STUDY_PEOPLE_IDS.has(i)))]:[...STUDY_PEOPLE]}
const PL=['yo','tú','él / ella / usted','nosotros/as','vosotros/as','ellos / ellas / ustedes'];
const set=s=>new Set(s.split(' '));
const EIE=set('pensar empezar recordar perder comenzar entender sentar cerrar defender preferir advertir pretender atender negar acordar despertar adquirir recomendar extender tender encender invertir confesar apretar encerrar mentir herir asentir temblar enterrar sembrar regir divertir descender arrepentir hervir asentar quebrar alentar transferir verter acertar reventar revertir ingerir calentar sustentar gobernar atravesar manifestar concentrar desplegar concretar renovar nevar acrecentar adherir diferir');
// Correct lexical sets; exceptions to broad-looking families are explicit.
for(const v of ['recordar','acordar','adquirir','regir','concentrar','concretar','renovar','pretender'])EIE.delete(v);
const OUE=set('poder encontrar contar volver mostrar morir mover recordar acordar sonar costar probar comprobar promover devolver soltar colgar soñar volar apostar reforzar envolver doler acostar oler renovar rodar forzar llover morder esforzar colar poblar cocer remover volcar disolver revolver rogar conmover avergonzar demostrar aprobar resolver almorzar sobrevolar trocar tronar revolcar');
const EI=set('pedir seguir conseguir servir repetir elegir medir despedir vestir perseguir competir rendir concebir corregir regir proseguir impedir reír sonreír freír');
const IRRED=set('sentir preferir advertir convertir referir requerir sugerir invertir mentir herir asentir divertir arrepentir hervir transferir revertir ingerir adherir diferir');
for(const v of IRRED)EIE.add(v);
const ACCI=set('enviar confiar ampliar variar guiar desviar criar aliviar enfriar desafiar vaciar malcriar aliar expiar desconfiar');
const ACCU=set('actuar situar efectuar evaluar continuar interactuar acentuar');
const PRON=set('atrever arrepentir quejar percatar apoderar');
// Curated, attested pronominal keys are stored in data/verbs.js.
const isPronominal=v=>PRON.has(v)||PRONOMINAL_VARIANTS.has(v.endsWith('se')?v.slice(0,-2):'');
const baseVerb=v=>v.endsWith('se')&&isPronominal(v)?v.slice(0,-2):v;
const A=(s)=>s.split(' ');
const exact={
ser:{pres:A('soy eres es somos sois son'),pret:A('fui fuiste fue fuimos fuisteis fueron'),impf:A('era eras era éramos erais eran'),sub:A('sea seas sea seamos seáis sean'),cmd:A('- sé - - - -')},
ir:{pres:A('voy vas va vamos vais van'),pret:A('fui fuiste fue fuimos fuisteis fueron'),impf:A('iba ibas iba íbamos ibais iban'),sub:A('vaya vayas vaya vayamos vayáis vayan'),cmd:A('- ve - vamos id -'),ger:'yendo'},
estar:{pres:A('estoy estás está estamos estáis están'),sub:A('esté estés esté estemos estéis estén'),strong:'estuv'},
haber:{pres:A('he has ha hemos habéis han'),sub:A('haya hayas haya hayamos hayáis hayan'),strong:'hub',future:'habr'},
dar:{pres:A('doy das da damos dais dan'),pret:A('di diste dio dimos disteis dieron'),sub:A('dé des dé demos deis den')},
ver:{pres:A('veo ves ve vemos veis ven'),pret:A('vi viste vio vimos visteis vieron'),impf:A('veía veías veía veíamos veíais veían'),sub:A('vea veas vea veamos veáis vean'),part:'visto'},
saber:{pres:A('sé sabes sabe sabemos sabéis saben'),sub:A('sepa sepas sepa sepamos sepáis sepan'),strong:'sup',future:'sabr'},
caber:{pres:A('quepo cabes cabe cabemos cabéis caben'),sub:A('quepa quepas quepa quepamos quepáis quepan'),strong:'cup',future:'cabr'},
querer:{strong:'quis',future:'querr'},poder:{strong:'pud',future:'podr',ger:'pudiendo'},
tener:{pres:A('tengo tienes tiene tenemos tenéis tienen'),sub:A('tenga tengas tenga tengamos tengáis tengan'),strong:'tuv',future:'tendr',cmd:A('- ten - - - -')},
venir:{pres:A('vengo vienes viene venimos venís vienen'),sub:A('venga vengas venga vengamos vengáis vengan'),strong:'vin',future:'vendr',cmd:A('- ven - - - -'),ger:'viniendo'},
poner:{pres:A('pongo pones pone ponemos ponéis ponen'),sub:A('ponga pongas ponga pongamos pongáis pongan'),strong:'pus',future:'pondr',cmd:A('- pon - - - -'),part:'puesto'},
hacer:{pres:A('hago haces hace hacemos hacéis hacen'),sub:A('haga hagas haga hagamos hagáis hagan'),strong:'hic',pret:A('hice hiciste hizo hicimos hicisteis hicieron'),future:'har',cmd:A('- haz - - - -'),part:'hecho'},
decir:{pres:A('digo dices dice decimos decís dicen'),sub:A('diga digas diga digamos digáis digan'),strong:'dij',future:'dir',cmd:A('- di - - - -'),part:'dicho',ger:'diciendo'},
salir:{pres:A('salgo sales sale salimos salís salen'),sub:A('salga salgas salga salgamos salgáis salgan'),future:'saldr',cmd:A('- sal - - - -')},
valer:{pres:A('valgo vales vale valemos valéis valen'),sub:A('valga valgas valga valgamos valgáis valgan'),future:'valdr'},
traer:{pres:A('traigo traes trae traemos traéis traen'),sub:A('traiga traigas traiga traigamos traigáis traigan'),strong:'traj',ger:'trayendo'},
andar:{strong:'anduv'},oír:{pres:A('oigo oyes oye oímos oís oyen'),pret:A('oí oíste oyó oímos oísteis oyeron'),sub:A('oiga oigas oiga oigamos oigáis oigan'),ger:'oyendo',part:'oído'},
oler:{pres:A('huelo hueles huele olemos oléis huelen'),sub:A('huela huelas huela olamos oláis huelan')},
jugar:{pres:A('juego juegas juega jugamos jugáis juegan'),sub:A('juegue juegues juegue juguemos juguéis jueguen')},
reír:{pres:A('río ríes ríe reímos reís ríen'),pret:A('reí reíste rio reímos reísteis rieron'),sub:A('ría rías ría riamos riáis rían'),ger:'riendo',part:'reído'},
freír:{pres:A('frío fríes fríe freímos freís fríen'),pret:A('freí freíste frio freímos freísteis frieron'),sub:A('fría frías fría friamos friáis frían'),ger:'friendo',part:'frito / freído'},
abrir:{part:'abierto'},escribir:{part:'escrito'},cubrir:{part:'cubierto'},romper:{part:'roto'},morir:{part:'muerto'},volver:{part:'vuelto'},resolver:{part:'resuelto'},disolver:{part:'disuelto'},imprimir:{part:'impreso / imprimido'},proveer:{part:'provisto / proveído'},satisfacer:{pres:A('satisfago satisfaces satisface satisfacemos satisfacéis satisfacen'),sub:A('satisfaga satisfagas satisfaga satisfagamos satisfagáis satisfagan'),pret:A('satisfice satisficiste satisfizo satisficimos satisficisteis satisficieron'),future:'satisfar',part:'satisfecho',cmd:A('- satisfaz - - - -')},
predecir:{future:'predecir',part:'predicho'},prever:{part:'previsto'},suscribir:{part:'suscrito'},inscribir:{part:'inscrito'},describir:{part:'descrito'},descubrir:{part:'descubierto'},reabrir:{part:'reabierto'},bendecir:{future:'bendecir',part:'bendecido',cmd:A('- bendice - - - -')},maldecir:{future:'maldecir',part:'maldecido',cmd:A('- maldice - - - -')},adquirir:{pres:A('adquiero adquieres adquiere adquirimos adquirís adquieren'),sub:A('adquiera adquieras adquiera adquiramos adquiráis adquieran')},
};
const inherited=['tener','venir','poner','hacer','decir','salir','valer','traer','caer','oír','ver','reír','volver','escribir','cubrir'];
const regEnd={pres:[A('o as a amos áis an'),A('o es e emos éis en'),A('o es e imos ís en')],pret:[A('é aste ó amos asteis aron'),A('í iste ió imos isteis ieron'),A('í iste ió imos isteis ieron')],impf:[A('aba abas aba ábamos abais aban'),A('ía ías ía íamos íais ían'),A('ía ías ía íamos íais ían')],sub:[A('e es e emos éis en'),A('a as a amos áis an'),A('a as a amos áis an')]};
const futEnds=A('é ás á emos éis án'),condEnds=A('ía ías ía íamos íais ían');
const compounds={perf:'pres',plup:'impf',ant:'pret',futp:'fut',condp:'cond',subp:'sub',subpra:'subra',subpse:'subse',subfp:'subf'};
const STUDY_T=T.filter(t=>!Object.hasOwn(compounds,t[0]));const STUDY_IDS=new Set(STUDY_T.map(t=>t[0]));const GOALS=[25,50,75,100];
const stemChange=(s,from,to)=>{let i=s.lastIndexOf(from);return i<0?s:s.slice(0,i)+to+s.slice(i+from.length)};
function acuteLast(s){return s.replace(/([aeiou])([^aeiou]*)$/,(_,v,z)=>'áéíóú'['aeiou'.indexOf(v)]+z)}
function noAccent(s){return s.normalize('NFD').replace(/\u0301/g,'').normalize('NFC')}
function info(v){let e=exact[v]||{},base=inherited.find(b=>v!==b&&v.endsWith(b)&& (b!=='ver'||v==='prever'));return {e,base,prefix:base?v.slice(0,-base.length):''}}
function regular(v,t,i){let k=['ar','er','ir'].indexOf(noAccent(v.slice(-2))),s=v.slice(0,-2);if(regEnd[t])return s+regEnd[t][k][i];if(t==='fut'||t==='cond')return v+(t==='fut'?futEnds:condEnds)[i];if(t==='part')return s+(k===0?'ado':'ido');if(t==='ger')return s+(k===0?'ando':'iendo');if(t==='subra'||t==='subse'||t==='subf'){let root=s+(k===0?'a':'ie'),end=t==='subra'?A('ra ras ra ramos rais ran'):t==='subse'?A('se ses se semos seis sen'):A('re res re remos reis ren');return (i===3?acuteLast(root):root)+end[i]}if(t==='cmd')return i===0?'':i===1?regular(v,'pres',2):i===4?v.slice(0,-1)+'d':regular(v,'sub',i);if(t==='neg')return i===0?'':'no '+regular(v,'sub',i);if(compounds[t])return raw('haber',compounds[t],i)+' '+regular(v,'part',0);return ''}
function raw(v,t,i){let k=['ar','er','ir'].indexOf(noAccent(v.slice(-2))),s=v.slice(0,-2),{e,base,prefix}=info(v);if(k<0)return '';if(compounds[t])return raw('haber',compounds[t],i)+' '+raw(v,'part',0);if(t==='cmd'){if(i===0)return '';if(e.cmd&&e.cmd[i]!=='-')return e.cmd[i];if(i===1&&base&&exact[base]?.cmd){let form=exact[base].cmd[1];if(form!=='-'){let x=prefix+form;return ['tener','venir','poner','salir'].includes(base)?acuteLast(x):x}}return i===1?raw(v,'pres',2):i===4?v.slice(0,-1)+'d':raw(v,'sub',i)}if(t==='neg')return i===0?'':'no '+raw(v,'sub',i);if(t==='subra'||t==='subse'||t==='subf'){let root=raw(v,'pret',5).slice(0,-3);let end=t==='subra'?A('ra ras ra ramos rais ran'):t==='subse'?A('se ses se semos seis sen'):A('re res re remos reis ren');return (i===3?acuteLast(root):root)+end[i]}
if(e[t])return Array.isArray(e[t])?e[t][i]:e[t];if(base){let be=exact[base];if(be?.[t]){let f=raw(base,t,i);if(t==='pret'&&base==='ver'&&[0,2].includes(i))f=i===0?'ví':'vió';// prefixed monosyllables usually retain written stress only when needed
if(t==='pres'&&base==='ver'&&i===0)f='veo';return f.split(' / ').map(x=>prefix+x).join(' / ')}if(t==='fut'||t==='cond'){if(e.future)return e.future+(t==='fut'?futEnds:condEnds)[i];if(be?.future)return prefix+be.future+(t==='fut'?futEnds:condEnds)[i]}if(t==='pret'&&be?.strong)return prefix+raw(base,t,i);}
if(t==='fut'||t==='cond')return (e.future||v)+(t==='fut'?futEnds:condEnds)[i];
let ei=EI.has(v),ie=EIE.has(v),ue=OUE.has(v),red=IRRED.has(v)||ei;let vowel=v.match(/[aeo]ír$/);let yverb=v.endsWith('uir')&&!v.endsWith('guir');let zc=/(?:[aeiou]cer|[aeiou]cir)$/.test(v)&&!['hacer','cocer','mecer','vencer','ejercer','esparcir'].includes(v);let gToJ=/(ger|gir)$/.test(v);let guToG=v.endsWith('guir');
if(t==='part'){if(v.endsWith('scribir'))return v.slice(0,-5)+'rito';if(v==='absolver')return 'absuelto';return s+(k===0?'ado':/[aeo]$/.test(s)?'ído':'ido')}
if(t==='ger'){if(red)s=stemChange(s,'e','i');if(['dormir','morir'].includes(v))s=stemChange(s,'o','u');if(v.endsWith('ñir')||v.endsWith('ñer')||v.endsWith('llir'))return s+'endo';return s+(k===0?'ando':(/[aeou]$/.test(s)&&!v.endsWith('guir'))?'yendo':'iendo')}
if(t==='impf')return regular(v,t,i);
if(t==='pret'){let strong=e.strong||(v.endsWith('ducir')?s.slice(0,-1)+'j':null);if(strong)return strong+A('e iste o imos isteis ieron')[i].replace(/^i(?=eron)/,strong.endsWith('j')?'':'i');let en=regEnd.pret[k][i];if(k===0&&i===0){if(s.endsWith('c'))s=s.slice(0,-1)+'qu';else if(s.endsWith('g'))s+='u';else if(s.endsWith('z'))s=s.slice(0,-1)+'c';else if(s.endsWith('gu'))s=s.slice(0,-1)+'ü';}if(k!==0&&[2,5].includes(i)){if(red)s=stemChange(s,'e','i');if(['dormir','morir'].includes(v))s=stemChange(s,'o','u');if(/[aeou]$/.test(s)&&!v.endsWith('guir'))en=i===2?'yó':'yeron';if(/[ñ]$/.test(s)||s.endsWith('ll'))en=en.replace(/^i/,'');}if(k!==0&&/[aeo]$/.test(s)&&[1,3,4].includes(i))en=en.replace(/^i/,'í');return s+en}
if(t==='pres'||t==='sub'){let stressed=[0,1,2,5].includes(i);if(stressed){if(ie)s=stemChange(s,'e','ie');if(ue)s=stemChange(s,'o','ue');if(ei)s=stemChange(s,'e','i');if(ACCI.has(v))s=stemChange(s,'i','í');if(ACCU.has(v))s=stemChange(s,'u','ú');}else if(t==='sub'){if(red)s=stemChange(s,'e','i');if(['dormir','morir'].includes(v))s=stemChange(s,'o','u')}
if(yverb&&(t==='sub'||stressed))s+='y';if(t==='sub'||i===0){if(zc)s=s.slice(0,-1)+'zc';else if(gToJ)s=s.slice(0,-1)+'j';else if(guToG)s=s.slice(0,-1);else if(s.endsWith('c')&&k!==0)s=s.slice(0,-1)+'z';}
if(t==='sub'&&k===0){if(s.endsWith('c'))s=s.slice(0,-1)+'qu';else if(s.endsWith('g'))s+='u';else if(s.endsWith('z'))s=s.slice(0,-1)+'c';else if(s.endsWith('gu'))s=s.slice(0,-1)+'ü';}return s+regEnd[t][k][i]}
return regular(v,t,i)}
// Mark the stressed nucleus of a penultimate syllable before adding an enclitic.
// Treat common diphthongs as one nucleus and ignore silent u in que/gui.
function stressPenult(s){
 if(/[áéíóú]/.test(s))return s;
 let nuclei=[];for(let i=0;i<s.length;i++){
  const c=s[i];if(!/[aeiouü]/.test(c)||c==='u'&&/[qg]/.test(s[i-1]||'')&&/[ei]/.test(s[i+1]||''))continue;
  const last=nuclei.at(-1),strong=/[aeo]/.test(c);
  if(last&&last.end===i-1&&!(last.strong&&strong)){
   last.end=i;if(strong||!last.strong)last.mark=i;last.strong||=strong;
  }else nuclei.push({end:i,mark:i,strong});
 }
 if(nuclei.length<2)return s;
 let i=nuclei[nuclei.length-2].mark;return s.slice(0,i)+('áéíóú'['aeiou'.indexOf(s[i])]||s[i])+s.slice(i+1);
}
function reflex(v,t,i,f){return isPronominal(v)&&f?withPronoun(baseVerb(v),t,i,f):f}
function withPronoun(base,t,i,f){
 const p=A('me te se nos os se')[i];
 return f.split(' / ').map(word=>{
  if(t==='neg')return 'no '+p+' '+word.slice(3);
  if(t==='cmd'){
   if(base==='ir'&&i===1&&word==='ve')return 'vete';
   if(base==='ir'&&i===3&&word==='vayamos')return 'vámonos';
   if(base==='ir'&&i===4&&word==='id')return 'idos';
   if(i===3)return stressPenult(word.slice(0,-1))+p;
   if(i===4)return (base.endsWith('ir')?word.slice(0,-2)+'í':word.slice(0,-1))+p;
   // Stressed on its last syllable, the verb loses its accent: impón → imponte, detén → detente.
   if(i===1&&/[áéíóú]n$/.test(word))return word.replace(/[áéíóú](?=n$)/,c=>'aeiou'['áéíóú'.indexOf(c)])+p;
   return stressPenult(word)+p;
  }
  if(t==='ger')return stressPenult(word)+'se';
  if(t==='part')return word;
  return p+' '+word;
 }).join(' / ');
}
function form(v,t,i){if(v==='llover'&&i!==2&&!['part','ger'].includes(t))return '';if(v==='soler'&&!['pres','impf','sub','subra','subse','perf','plup','subp','subpra','subpse','part','ger'].includes(t))return '';if(v==='haber'&&['cmd','neg'].includes(t))return '';return reflex(v,t,i,raw(baseVerb(v),t,i))}
function expected(v,t,i){return reflex(v,t,i,regular(baseVerb(v),t,i))}
function isIrreg(v){return ['part','ger',...T.map(x=>x[0])].some(t=>[0,1,2,3,4,5].some(i=>form(v,t,i)&&form(v,t,i)!==expected(v,t,i)))}
for(const v of ['manifestar','gobernar','atravesar']) EIE.add(v);
for(const v of ['merendar','fregar','recalentar','remendar','tropezar','desenterrar','regar','segar','desmembrar','repensar','encomendar','desconcertar','cegar','desmentir','consentir','disentir','inferir','digerir','interferir','cernir','discernir','serrar','aserrar','reconvertir']) EIE.add(v);
for(const v of ['tostar','torcer','retorcer','demoler','consolar','discordar','concordar','reprobar','recostar','desenvolver','amolar','renovar','absolver']) OUE.add(v);
for(const v of ['teñir','desteñir','desvestir','revestir','embestir','reñir','gemir','estreñir','reelegir','derretir']) EI.add(v);
for(const v of ['desmentir','consentir','disentir','inferir','digerir','interferir','reconvertir']) IRRED.add(v);
for(const v of ['fotografiar','radiografiar','ecografiar','radiar','inventariar','caligrafiar','espiar','desafiar','extraviar','aviar','enfriar','confiar','criar','vaciar','reenviar']) ACCI.add(v);
for(const v of ['consensuar','acentuar','licuar','fluctuar','perpetuar','puntuar','graduar','atenuar','insinuar','desvirtuar','revaluar','reevaluar']) ACCU.add(v);
OUE.add('dormir');OUE.add('conmover');EIE.add('querer');EIE.add('soler');EIE.delete('soler');OUE.add('soler');

exact.caer={pres:A('caigo caes cae caemos caéis caen'),sub:A('caiga caigas caiga caigamos caigáis caigan')};
exact.predecir.cmd=A('- predice - - - -');
exact.prever.pret=A('preví previste previó previmos previsteis previeron');
exact.prever.impf=A('preveía preveías preveía preveíamos preveíais preveían');
exact.prever.pres=A('preveo prevés prevé prevemos prevéis prevén');
exact.prever.sub=A('prevea preveas prevea preveamos preveáis prevean');
exact.equivaler={pres:A('equivalgo equivales equivale equivalemos equivaléis equivalen'),sub:A('equivalga equivalgas equivalga equivalgamos equivalgáis equivalgan'),future:'equivaldr'};
exact.erguir={};
for(const v of ['despertar','desplegar','encerrar','gobernar','atravesar','manifestar','asentar','helar','fregar','recomendar','negar','alentar','calentar','sustentar','regar','acertar','reventar','desconcertar','merendar','temblar','enterrar','quebrar','sembrar','apretar','tropezar','desvelar'])if(v!=='desvelar')EIE.add(v);
for(const v of ['despertar','recomendar'])EIE.add(v);
for(const v of ['avergonzar'])OUE.delete(v);
exact.avergonzar={pres:A('avergüenzo avergüenzas avergüenza avergonzamos avergonzáis avergüenzan'),sub:A('avergüence avergüences avergüence avergoncemos avergoncéis avergüencen')};
exact.averiguar={sub:A('averigüe averigües averigüe averigüemos averigüéis averigüen')};
exact.averiguar.pret=A('averigüé averiguaste averiguó averiguamos averiguasteis averiguaron');
exact.haber.pret=A('hube hubiste hubo hubimos hubisteis hubieron');
exact.haber.impf=A('había habías había habíamos habíais habían');
exact.prohibir={pres:A('prohíbo prohíbes prohíbe prohibimos prohibís prohíben'),sub:A('prohíba prohíbas prohíba prohibamos prohibáis prohíban')};
exact.aislar={};
// A few further lexical exceptions and modern spelling conventions.
exact.prever.pres=A('preveo prevés prevé prevemos prevéis prevén');
exact.prever.cmd=A('- prevé - - - -');
exact.concebir={};
exact.reír.cmd=A('- ríe - - reíd -');
exact.sonreír={pres:A('sonrío sonríes sonríe sonreímos sonreís sonríen'),sub:A('sonría sonrías sonría sonriamos sonriáis sonrían'),pret:A('sonreí sonreíste sonrio sonreímos sonreísteis sonrieron'),part:'sonreído',ger:'sonriendo',cmd:A('- sonríe - - sonreíd -')};
exact.desviar={};
exact.negar={};
exact.querer.cmd=A('- quiere - - - -');
exact.placer={};
exact.huir={};
exact.lucir={};
exact.hervir={};
exact.reunir={pres:A('reúno reúnes reúne reunimos reunís reúnen'),sub:A('reúna reúnas reúna reunamos reunáis reúnan')};
exact.proveer.pret=A('proveí proveíste proveyó proveímos proveísteis proveyeron');
exact.sobresalir={cmd:A('- sobresal - - - -')};
EIE.delete('asentar');EIE.add('asentar');
for(const v of ['viol ar','renovar'])EIE.delete(v);
for(const v of ['acertar','reventar','recomendar','despertar','desplegar'])EIE.add(v);
ACCI.delete('aliviar'); EIE.delete('sustentar');
// Current spelling of monosyllabic preterite forms.
exact.huir.pret=A('hui huiste huyó huimos huisteis huyeron');
exact.fluir={pret:A('flui fluiste fluyó fluimos fluisteis fluyeron')};
exact.guiar={pret:A('guie guiaste guio guiamos guiasteis guiaron')};
exact.criar={pret:A('crie criaste crio criamos criasteis criaron')};


// Reviewed lexical corrections (7.1). These rules are independent of third-party app code.
// Explicit forms where productive spelling rules alone are insufficient.
exact.satisfacer={pres:A('satisfago satisfaces satisface satisfacemos satisfacéis satisfacen'),pret:A('satisfice satisficiste satisfizo satisficimos satisficisteis satisficieron'),sub:A('satisfaga satisfagas satisfaga satisfagamos satisfagáis satisfagan'),future:'satisfar',cmd:['-','satisfaz / satisface','-','-','-','-'],part:'satisfecho'};
// Both futures are standard, and predeciré is the usual one today (RAE, Diccionario panhispánico de dudas).
exact.predecir.fut=futEnds.map(end=>'predecir'+end+' / predir'+end);
exact.predecir.cond=condEnds.map(end=>'predecir'+end+' / predir'+end);
exact.adquirir.ger='adquiriendo';
exact.aislar={pres:A('aíslo aíslas aísla aislamos aisláis aíslan'),sub:A('aísle aísles aísle aislemos aisléis aíslen')};
exact.aullar={pres:A('aúllo aúllas aúlla aullamos aulláis aúllan'),sub:A('aúlle aúlles aúlle aullemos aulléis aúllen')};
exact.maullar={pres:A('maúllo maúllas maúlla maullamos maulláis maúllan'),sub:A('maúlle maúlles maúlle maullemos maulléis maúllen')};
exact.huir.pres=A('huyo huyes huye huimos huis huyen');
exact.fluir.pres=A('fluyo fluyes fluye fluimos fluis fluyen');
exact.guiar.pres=A('guío guías guía guiamos guiais guían');
exact.guiar.sub=A('guíe guíes guíe guiemos guieis guíen');
exact.criar.pres=A('crío crías cría criamos criais crían');
exact.criar.sub=A('críe críes críe criemos crieis críen');
exact.piar={pres:A('pío pías pía piamos piais pían'),sub:A('píe píes píe piemos pieis píen'),pret:A('pie piaste pio piamos piasteis piaron')};
exact.placer={pres:A('plazco places place placemos placéis placen'),sub:A('plazca plazcas plazca plazcamos plazcáis plazcan')};
for(const v of ['despertar','desenterrar','repensar','encomendar','desmembrar','reventar','desterrar','recalentar','recomenzar','trascender','replegar','desplegar','reventar','restregar','fregar','desalentar','recomendar','aventar','escarmentar'])EIE.add(v);
for(const v of ['descollar','remorder','resonar','recostar','desenvolver','revolver','absolver','consolar','discordar','concordar','torcer','retorcer','tostar','demoler','reprobar','renovar','volcar','comprobar','encontrar','amolar','apostar','recontar','soltar','descolgar','descontar','acordar','recordar'])OUE.add(v);
for(const v of ['impedir','despedir','reelegir','reexpedir','revestir','desvestir','desteñir','reñir','gemir','teñir','ceñir','estreñir','embestir','derretir'])EI.add(v);
for(const v of ['esquiar','rociar','piar','chirriar','espiar','desafiar','reenviar','vaciar','enfriar','extraviar','telegrafiar','enviar'])ACCI.add(v);
// Regular present stems for these verbs; not e→ie or o→ue.
for(const v of ['sustentar','pretender','concretar','concentrar','discernir'])EIE.delete(v);
// Diphthong spelling: cocer and torcer use z before a back vowel; mecer/vencer do too.
// A few verbs previously treated as fully regular are hiatic.
for(const v of ['aullar','maullar'])ACCU.add(v);


// ConjuLibre 1.0 corrections from independent comparison (see docs/DATA.md).
for (const v of ['ascender','renegar','plegar','desherbar','enmendar']) EIE.add(v);
for (const v of ['soldar','atronar']) OUE.add(v);
for (const v of ['tatuar','rehusar','exceptuar']) ACCU.add(v);
ACCI.add('amnistiar');
// Verbs outside the study list that appear in the Spanish translations of the Italian and French examples.
for (const v of ['conferir','desatender']) EIE.add(v);
IRRED.add('conferir'); EI.add('expedir');
for (const v of ['desaprobar','moler']) OUE.add(v);
exact.degollar={pres:A('degüello degüellas degüella degollamos degolláis degüellan'),sub:A('degüelle degüelles degüelle degollemos degolléis degüellen')};
exact.contradecir={...exact.contradecir,cmd:A('- contradice - - - -')};
exact.fiar={pres:A('fío fías fía fiamos fiais fían'),sub:A('fíe fíes fíe fiemos fieis fíen'),pret:A('fie fiaste fio fiamos fiasteis fiaron')};
exact.entreabrir={part:'entreabierto'};
exact.entrever={pres:A('entreveo entrevés entrevé entrevemos entrevéis entrevén'),sub:A('entrevea entreveas entrevea entreveamos entreveáis entrevean'),impf:A('entreveía entreveías entreveía entreveíamos entreveíais entreveían'),part:'entrevisto'};
exact.oír.future='oir'; exact.reír.future='reir'; exact.freír.future='freir'; exact.sonreír.future='sonreir';
exact.reír.sub[4]='riais'; exact.freír.sub[4]='friais'; exact.sonreír.pret[2]='sonrió';
exact.pudrir={part:'podrido'};
for (const v of ['adentrar','automedicar','empecinar','encaprichar','querellar']) PRON.add(v);
