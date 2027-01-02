// SPDX-License-Identifier: GPL-3.0-only
// French translations of the example sentences on each verb page.
{
 // Ending of the infinitive: je, il, imperfect stem, future stem, subjunctive, participle.
 const IRREGULAR=`prévaloir prévaux prévaut préval prévaudr prévale prévalu|être suis est ét ser soi été|avoir ai a av aur ai eu|aller vais va all ir aille allé|faire fais fait fais fer fasse fait|savoir sais sait sav saur sache su|pouvoir peux peut pouv pourr puisse pu|vouloir veux veut voul voudr veuille voulu|devoir dois doit dev devr doive dû|valoir vaux vaut val vaudr vaille valu|pleuvoir pleus pleut pleuv pleuvr pleuve plu|recevoir reçois reçoit recev recevr reçoive reçu|percevoir perçois perçoit percev percevr perçoive perçu|cevoir çois çoit cev cevr çoive çu|prévoir prévois prévoit prévoy prévoir prévoie prévu|asseoir assieds assied assey assiér asseye assis|voir vois voit voy verr voie vu|promouvoir promeus promeut promouv promouvr promeuve promu|émouvoir émeus émeut émouv émouvr émeuve ému|tenir tiens tient ten tiendr tienne tenu|venir viens vient ven viendr vienne venu|quérir quiers quiert quér querr quière quis|courir cours court cour courr coure couru|mourir meurs meurt mour mourr meure mort|ouvrir ouvre ouvre ouvr ouvrir ouvre ouvert|couvrir couvre couvre couvr couvrir couvre couvert|offrir offre offre offr offrir offre offert|souffrir souffre souffre souffr souffrir souffre souffert|cueillir cueille cueille cueill cueiller cueille cueilli|dormir dors dort dorm dormir dorme dormi|partir pars part part partir parte parti|sortir sors sort sort sortir sorte sorti|servir sers sert serv servir serve servi|repentir repens repent repent repentir repente repenti|sentir sens sent sent sentir sente senti|mentir mens ment ment mentir mente menti|fuir fuis fuit fuy fuir fuie fui|bouillir bous bout bouill bouillir bouille bouilli|haïr hais hait haïss haïr haïsse haï|prendre prends prend pren prendr prenne pris|mettre mets met mett mettr mette mis|battre bats bat batt battr batte battu|vaincre vaincs vainc vainqu vaincr vainque vaincu|suivre suis suit suiv suivr suive suivi|survivre survis survit surviv survivr survive survécu|vivre vis vit viv vivr vive vécu|écrire écris écrit écriv écrir écrive écrit|crire cris crit criv crir crive crit|élire élis élit élis élir élise élu|lire lis lit lis lir lise lu|maudire maudis maudit maudiss maudir maudisse maudit|éclore éclos éclot éclos éclor éclose éclos|assaillir assaille assaille assaill assaillir assaille assailli|revêtir revêts revêt revêt revêtir revête revêtu|assortir assortis assortit assortiss assortir assortisse assorti|accroître accrois accroît accroiss accroîtr accroisse accru|dire dis dit dis dir dise dit|rire ris rit ri rir rie ri|frire fris frit fri frir frie frit|suffire suffis suffit suffis suffir suffise suffi|traduire traduis traduit traduis traduir traduise traduit|nuire nuis nuit nuis nuir nuise nui|reluire reluis reluit reluis reluir reluise relui|uire uis uit uis uir uise uit|connaître connais connaît connaiss connaîtr connaisse connu|naître nais naît naiss naîtr naisse né|paître pais paît paiss paîtr paisse pu|raître rais raît raiss raîtr raisse ru|croître croîs croît croiss croîtr croisse crû|craindre crains craint craign craindr craigne craint|plaindre plains plaint plaign plaindr plaigne plaint|traindre trains traint traign traindr traigne traint|freindre freins freint freign freindr freigne freint|eindre eins eint eign eindr eigne eint|oindre oins oint oign oindr oigne oint|croire crois croit croy croir croie cru|boire bois boit buv boir boive bu|plaire plais plaît plais plair plaise plu|taire tais tait tais tair taise tu|traire trais trait tray trair traie trait|coudre couds coud cous coudr couse cousu|moudre mouds moud moul moudr moule moulu|résoudre résous résout résolv résoudr résolve résolu|soudre sous sout solv soudr solve sous|inclure inclus inclut inclu inclur inclue inclus|clure clus clut clu clur clue clu|rompre romps rompt romp rompr rompe rompu`.split('|').map(x=>x.split(' '));
 const ENTER=new Set('aller venir arriver partir sortir entrer tomber rester mourir naître monter descendre retourner rentrer passer devenir revenir décéder intervenir parvenir retomber repartir ressortir renaître remonter redescendre éclore provenir survenir apparaître'.split(' '));
 const ASPIRATED=/^(?:h(?:a[iï]|arc[eè]l|arangu|eurt|iérarch|iss|u[er]r?|url|alet|enni|arass|ausse|ach|ant|iér|och|oqu|as(?:ard|ch)|ât|ors|ont|aine|éros))/;
 const starts=w=>/^[aeiouyéèêëîïôœæh]/i.test(w)&&!ASPIRATED.test(w)&&!/^(?:yaourt|onz)/.test(w);
 const elide=(short,w)=>starts(w)?short.slice(0,-1)+'’'+w:short+' '+w;
 function forms(v){
  const row=IRREGULAR.find(([end])=>v===end)||[...IRREGULAR].sort((a,b)=>b[0].length-a[0].length).find(([end])=>v.endsWith(end)&&!['être','avoir','aller'].includes(end)&&!(end==='partir'&&v==='répartir')&&!(end==='sentir'&&!/(?:^|con|res|pres)sentir$/.test(v))&&!(end==='servir'&&/asservir$/.test(v))&&!(end==='dire'&&v==='maudire'));
  if(row){const p=v.slice(0,-row[0].length),[,I,he,past,future,sub,part]=row;return {I:p+I,he:p+he,past:p+past,future:p+future,sub:p+sub,part:p+part,go:{avoir:'aie',être:'sois',savoir:'sache',vouloir:'veuille',aller:'va'}[v]||(/e$/.test(he)?p+he:p+I),v}}
  if(/er$/.test(v)){
   const s=v.slice(0,-2);let strong=s;
   if(/(?:pel|ter)$/.test(s)&&/(?:appel|rappel|jet|épel|projet|rejet)$/.test(s)||/(?:ejet|jet|ficel|chancel|étincel|caquet|hoquet|renouvel|carrel|ensorcel|étiquet|amoncel|morcel|décachet|feuillet|pellet|empaquet|nivel)$/.test(s))strong=s+s.at(-1);
   else if(!/tweet$/.test(s)&&/e(?:[bcdghjklmnprstvz]|vr)$/.test(s))strong=s.replace(/e([^e]+)$/,'è$1');
   const future=/é(?:[bcdfgjklmnprstvyz]|[bcdfgptv][rl]|gu|qu|gn|ch)$/.test(s)?s+'er':(/[ou]y$/.test(s)?(/envoy$/.test(s)?s.slice(0,-2)+'err':s.slice(0,-1)+'ier'):strong+'er');
   if(/é(?:[bcdfgjklmnprstvz]|[bcdfgptv][rl]|gu|qu|gn|ch)$/.test(s))strong=s.replace(/é([^é]+)$/,'è$1');
   if(/[ou]y$/.test(s))strong=s.slice(0,-1)+'i';
   return {I:strong+'e',he:strong+'e',past:s.replace(/c$/,'ç').replace(/g$/,'ge'),future,sub:strong+'e',part:s+'é',go:strong+'e',v};
  }
  if(/ir$/.test(v)){const s=v.slice(0,-1);return {I:s+'s',he:s+'t',past:s+'ss',future:v,sub:s+'sse',part:s,go:s+'s',v}}
  const s=v.replace(/re$/,'');return {I:s+'s',he:/d$/.test(s)?s:s+'t',past:s,future:s+'r',sub:s+'e',part:s+'u',go:s+'s',v};
 }
 const contract=s=>s.replace(/(^| )de le /,'$1du ').replace(/(^| )de les /,'$1des ').replace(/(^| )à le /,'$1au ').replace(/(^| )à les /,'$1aux ').replace(/(^| )de (?=[aeiouéèêœ])/,'$1d’').replace(/(^| )de des /,'$1de ');
 LOCALES.fr.examples={
  forms,nouns:{},phrases:{},
  sentence(tense,{phrase,object,companion,subject,steady,unwanted,liking}){
   let reflexive=false;phrase=phrase.replace(/^(?:se |s’)/,()=>{reflexive=true;return ''});
   if(!phrase.includes('_')&&(/^mettre (?:en|à|aux|hors) /.test(phrase)||/^rendre /.test(phrase))&&!/ (?:à|de|sur)$/.test(phrase))phrase=phrase.replace(' ',' _ ');
   const direct=!!object&&!companion&&!/ (?:à|de|sur|dans|en|pour|contre|avec|par|du|près)$/.test(phrase)&&/^(?:l[ea]s? |l’|un |une |mon )/.test(object);
   if(companion)object='avec '+companion;
   const [v,...rest]=(phrase.includes('_')?phrase.replace('_',object):phrase+' '+object).trim().split(' ');
   const tail=contract(rest.map(w=>' '+w).join('')),f=forms(v);
   const third=!!subject,anyone=!third&&!liking,S=subject==='_'?'il':subject,feminine=subject&&(/^la /.test(subject)||['l’eau','l’abeille','l’étoile','l’humidité','l’entreprise','l’odeur','l’éponge','l’œuvre','l’économie','l’étiquette','l’énergie','l’équipe','l’espèce','l’histoire','l’idée','l’affiche'].includes(subject));
   // "Invite ton ami", "si quelqu’un venait à inviter son ami".
   const whose=(s,t)=>s.replace(/ m(?=(?:on|a|es) )/g,' '+t);
   // Subject, reflexive pronoun and a conjugated verb.
   const say=(verb,person=third?'he':'I')=>{const self=reflexive?elide(person==='I'?'me':'se',verb):verb;return person==='I'?elide('je',self):S+' '+self};
   const infinitive=person=>!reflexive&&/^ mal /.test(tail)?'mal '+v+tail.slice(4):(reflexive?elide({I:'me',you:'te',he:'se'}[person],v):v)+tail;
   // With an object of its own, a verb of movement takes avoir: "j’ai passé la nuit".
   const with_be=reflexive||v==='devenir'||ENTER.has(v)&&!direct&&!/^ (?:l[ea]s? |l’|une? )/.test(tail),part=f.part+(with_be&&feminine?'e':'');
   const perfect=with_be?say(third?'est':'suis')+' '+part:say(third?'a':'ai')+' '+part;
   const adverb=v!=='avoir'&&/^ (beaucoup|bien|mal)(?= |$)/.exec(tail),done=adverb?perfect.slice(0,-part.length)+adverb[1]+' '+part+tail.slice(adverb[0].length):perfect+tail; // "j’ai beaucoup ronflé", "j’ai mal compris la question"
   const ais=third?'ait':'ais',sub=v==='être'?(third?'soit':'sois'):v==='avoir'?(third?'ait':'aie'):f.sub,that=s=>/^(?:il|elle|on)\b/.test(s)?'qu’'+s:'que '+s;
   const imperfect=(v==='être'?'ét':f.past)+ais;
   switch(tense){
    case 'pres':return `Aujourd’hui, ${say(third?f.he:f.I)+tail}.`;
    case 'rem':case 'pret':return `${tense==='rem'?'Ce jour-là':'Hier'}, ${done}.`;
    case 'impf':return steady?`Avant, ${say(imperfect.replace(/gea(?=is|it)/,'gea'))+tail}.`:`Pendant ${that(say(imperfect)+tail)}, le téléphone a sonné.`;
    case 'fut':return `Demain, ${say(f.future+(third?'a':'ai'))+tail}.`;
    case 'cond':return `Dans cette situation, ${say(f.future+ais)+tail}.`;
    case 'sub':return `Il est possible ${that(say(sub)+tail)}.`;
    case 'subra':{const s=say(imperfect)+tail;return `${/^il /.test(s)?'S’'+s:'Si '+s}, je te le dirais.`}
    case 'subse':return `Personne ne s’attendait à ce ${that(say(sub)+tail)}.`;
    case 'subf':return `Si ${anyone?'quelqu’un venait':third?S+' venait':'je venais'} à ${(s=>anyone?whose(' '+s,'s').slice(1):s)(infinitive(anyone||third?'he':'I'))}, cette règle s’appliquerait.`.replace('Si il ','S’il ');
    case 'cmd':return `${reflexive?f.go+'-toi':f.go}${whose(tail,'t')}.`;
    case 'neg':return `${elide('Ne',reflexive?elide('te',f.go):f.go)} pas${whose(tail,'t').replace(/^ des (.)/,(_,c)=>starts(c)?' d’'+c:' de '+c)}.`;
    case 'inf':return third?`${S} peut ${infinitive('he')}.`:`Je ${unwanted?'ne ':''}${liking?'peux':'veux'} ${unwanted?'pas ':''}${infinitive('I')}.`;
    case 'ger':return steady?`${say(third?f.he:f.I)} toujours${tail}.`:`${third?S+' est':'Je suis'} en train ${elide('de',infinitive(third?'he':'I'))}.`;
    case 'part':return `${done}.`;
   }
  }
 };
}
