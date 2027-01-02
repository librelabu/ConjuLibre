// SPDX-License-Identifier: GPL-3.0-only
// Italian translations of the example sentences on each verb page.
{
 // Ending of the infinitive: io, lui, imperfect stem, future stem, subjunctive, imperfect subjunctive stem, participle.
 const IRREGULAR=`risalire risalgo risale risaliv risalir risalga risali risalito|assalire assalgo assale assaliv assalir assalga assali assalito|benedire benedico benedice benedicev benedir benedica benedice benedetto|maledire maledico maledice maledicev maledir maledica maledice maledetto|rifare rifaccio rifà rifacev rifar rifaccia riface rifatto|essere sono è er sar sia fo stato|riavere riò rià riavev riavr riabbia riave riavuto|avere ho ha avev avr abbia ave avuto|andare vado va andav andr vada anda andato|dare do dà dav dar dia de dato|stare sto sta stav star stia ste stato|soddisfare soddisfo soddisfa soddisfacev soddisfer soddisfi soddisface soddisfatto|sconfiggere sconfiggo sconfigge sconfiggev sconfigger sconfigga sconfigge sconfitto|sopraffare sopraffaccio sopraffà sopraffacev sopraffar sopraffaccia soprafface sopraffatto|disfare disfo disfa disfacev disfar disfi disface disfatto|fare faccio fa facev far faccia face fatto|disdire disdico disdice disdicev disdir disdica disdice disdetto|dire dico dice dicev dir dica dice detto|bere bevo beve bevev berr beva beve bevuto|potere posso può potev potr possa pote potuto|volere voglio vuole volev vorr voglia vole voluto|dovere devo deve dovev dovr debba dove dovuto|sapere so sa sapev sapr sappia sape saputo|piacere piaccio piace piacev piacer piaccia piace piaciuto|compiacere compiaccio compiace compiacev compiacer compiaccia compiace compiaciuto|tacere taccio tace tacev tacer taccia tace taciuto|rimanere rimango rimane rimanev rimarr rimanga rimane rimasto|tenere tengo tiene tenev terr tenga tene tenuto|valere valgo vale valev varr valga vale valso|venire vengo viene veniv verr venga veni venuto|svenire svengo sviene sveniv sverr svenga sveni svenuto|salire salgo sale saliv salir salga sali salito|uscire esco esce usciv uscir esca usci uscito|morire muoio muore moriv morir muoia mori morto|comparire compaio compare compariv comparir compaia compari comparso|scomparire scompaio scompare scompariv scomparir scompaia scompari scomparso|riempire riempio riempie riempiv riempir riempia riempi riempito|possedere possiedo possiede possedev posseder possieda possede posseduto|apparire appaio appare appariv apparir appaia appari apparso|parire paio pare pariv parir paia pari parso|cucire cucio cuce cuciv cucir cucia cuci cucito|udire odo ode udiv udr oda udi udito|vedere vedo vede vedev vedr veda vede visto|prevedere prevedo prevede prevedev preveder preveda prevede previsto|sedere siedo siede sedev seder sieda sede seduto|cadere cado cade cadev cadr cada cade caduto|vivere vivo vive vivev vivr viva vive vissuto|porre pongo pone ponev porr ponga pone posto|trarre traggo trae traev trarr tragga trae tratto|durre duco duce ducev durr duca duce dotto|cogliere colgo coglie cogliev coglier colga coglie colto|sciogliere sciolgo scioglie sciogliev scioglier sciolga scioglie sciolto|togliere tolgo toglie togliev toglier tolga toglie tolto|scegliere scelgo sceglie scegliev sceglier scelga sceglie scelto|spegnere spengo spegne spegnev spegner spenga spegne spento|muovere muovo muove muovev muover muova muove mosso|nuocere nuoccio nuoce nuocev nuocer nuoccia nuoce nuociuto|cuocere cuocio cuoce cuocev cuocer cuocia cuoce cotto`.split('|').map(x=>x.split(' '));
 // Participles of otherwise regular -ere verbs, by ending.
 const PARTICIPLES=Object.fromEntries('presumere presunto|dividere diviso|cidere ciso|ridere riso|giungere giunto|uccidere ucciso|decidere deciso|condividere condiviso|chiudere chiuso|cludere cluso|ludere luso|perdere perso|ardere arso|mordere morso|prendere preso|spendere speso|scendere sceso|accendere acceso|tendere teso|fendere feso|sospendere sospeso|appendere appeso|dipendere dipeso|difendere difeso|offendere offeso|rendere reso|vendere venduto|fondere fuso|rispondere risposto|nascondere nascosto|rodere roso|plaudere plauso|esplodere esploso|suadere suaso|radere raso|restringere ristretto|evadere evaso|invadere invaso|mettere messo|promuovere promosso|correre corso|scrivere scritto|leggere letto|reggere retto|proteggere protetto|correggere corretto|eleggere eletto|dirigere diretto|erigere eretto|friggere fritto|affliggere afflitto|figgere fitto|struggere strutto|vincere vinto|convincere convinto|piangere pianto|spingere spinto|stringere stretto|tingere tinto|dipingere dipinto|pungere punto|mungere munto|aggiungere aggiunto|raggiungere raggiunto|fingere finto|infrangere infranto|volgere volto|rivolgere rivolto|sorgere sorto|sporgere sporto|scorgere scorto|accorgere accorto|emergere emerso|sommergere sommerso|immergere immerso|spargere sparso|cospargere cosparso|esigere esatto|redigere redatto|torcere torto|risolvere risolto|assolvere assolto|dissolvere dissolto|rompere rotto|nascere nato|crescere cresciuto|conoscere conosciuto|assumere assunto|riassumere riassunto|esprimere espresso|imprimere impresso|comprimere compresso|premere premuto|primere presso|fliggere flitto|annettere annesso|sussistere sussistito|opprimere oppresso|concedere concesso|succedere successo|procedere proceduto|cedere ceduto|chiedere chiesto|richiedere richiesto|risiedere risieduto|assistere assistito|esistere esistito|consistere consistito|insistere insistito|resistere resistito|persistere persistito|discutere discusso|scuotere scosso|percuotere percosso|distinguere distinto|estinguere estinto|espellere espulso|scindere scisso|rescindere rescisso|esplodere esploso|connettere connesso|riflettere riflesso|flettere flesso|permettere permesso|evolvere evoluto|mietere mietuto|percorrere percorso|spandere spanso|espandere espanso|secernere secreto|incidere inciso|contundere contuso'.split('|').map(x=>x.split(' ')));
 // -ire verbs without -isc-.
 const PLAIN=/^(?:partire|ripartire|sfuggire|tossire|sobbollire|acconsentire|sentire|consentire|dissentire|servire|dormire|aprire|riaprire|coprire|scoprire|ricoprire|offrire|soffrire|seguire|inseguire|perseguire|eseguire|proseguire|conseguire|fuggire|vestire|svestire|rivestire|investire|travestire|bollire|avvertire|convertire|riconvertire|divertire|invertire|pentire|mentire|nutrire|applaudire|assorbire)$/;
 const ESSERE=new Set('rientrare ridiventare terminare iniziare cominciare peggiorare migliorare aumentare diminuire atterrare scorrere scivolare crollare sbarcare calare evadere sbocciare evaporare accorrere balzare sussistere ammuffire arrugginire rabbrividire guarire essere stare andare venire arrivare partire uscire entrare cadere restare rimanere morire nascere diventare tornare ritornare salire scendere esistere accadere succedere apparire comparire scomparire sparire sembrare piacere bastare costare durare valere mancare crescere fuggire scappare sorgere emergere scadere scoppiare esplodere risultare decedere maturare invecchiare svenire evolvere trascorrere sopravvivere dimagrire ingrassare appassire marcire affondare naufragare deragliare germogliare sgorgare emigrare immigrare trapelare dispiacere provenire sgattaiolare ammutolire spuntare risuscitare ingiallire rinverdire avanzare salpare fiorire rifiorire consistere intervenire passare giungere sfuggire dipendere derivare ripartire rinascere ricadere riapparire ricomparire'.split(' '));
 function forms(v){
  const row=IRREGULAR.find(([end])=>v===end)||[...IRREGULAR].sort((a,b)=>b[0].length-a[0].length).find(([end])=>v.endsWith(end)&&['fare','dire','porre','trarre','durre','tenere','venire','cogliere','togliere','muovere','cuocere','rimanere','cadere','scegliere','vivere','valere','apparire','vedere','piacere','cucire'].includes(end)&&!(end==='dire'&&!/(?:contrad|pre|dis|ri|ad)dire$|^predire$/.test(v))&&!(end==='fare'&&!/(?:contraf|rare)fare$/.test(v)));
  if(row){const p=v.slice(0,-row[0].length),[,I,he,past,future,sub,were,part]=row;return {I:p+I,he:p+he,past:p+past,future:p+future,sub:p+sub,were:p+were,part:p+part,go:p&&row[0]==='dire'?p+'dici':p&&row[0]==='fare'?p+'fai':{essere:'sii',avere:'abbi',riavere:'riabbi',andare:'va’',dare:'da’',stare:'sta’',fare:'fa’',rifare:'rifai',dire:'di’',sapere:'sappi',volere:'vogli'}[row[0]]||(/are$/.test(v)?p+he:(p+he).replace(/ie$/,'i').replace(/e$/,'i')),v,ger:v==='essere'?'essendo':p+(/av$/.test(past)&&/are$/.test(row[0])?past.slice(0,-2)+'ando':past.slice(0,-2)+(v==='riempire'?'iendo':'endo'))}}
  const s=v.slice(0,-3),k=v.slice(-3);
  if(k==='are'){
   const soft=/[cg]$/.test(s)?s+'h':s.replace(/i$/,m=>/[cg]i$/.test(s)&&v!=='sciare'?'':m),i=/i$/.test(s)?(/(?:^sci|invi|avvi|^spi|^devi)$/.test(s)?s+'i':s):/[cg]$/.test(s)?s+'hi':s+'i';
   return {I:s+'o',he:s+'a',past:s+'av',future:soft+'er',sub:i,were:s+'a',part:s+'ato',go:s+'a',ger:s+'ando',v};
  }
  if(k==='ere'){
   const end=Object.keys(PARTICIPLES).filter(x=>v.endsWith(x)).sort((a,b)=>b.length-a.length)[0],part=end?v.slice(0,-end.length)+PARTICIPLES[end]:s+(/[cg]$/.test(s)&&!/sc$/.test(s)?'iuto':'uto');
   return {I:s+'o',he:s+'e',past:s+'ev',future:s+(v==='godere'||/scadere$/.test(v)?'r':'er'),sub:s+'a',were:s+'e',part,go:s.replace(/i$/,'')+'i',ger:s+'endo',v};
  }
  const isc=!PLAIN.test(v),p=isc?s+'isc':s;
  return {I:p+'o',he:p+'e',past:s+'iv',future:s+'ir',sub:p+'a',were:s+'i',part:/(?:aprire|coprire)$/.test(v)?s.slice(0,-1)+'erto':/(?:offrire)$/.test(v)?s.slice(0,-1)+'erto':s+'ito',go:p+'i',ger:s+'endo',v};
 }
 const JOIN={di:'del',a:'al',da:'dal',in:'nel',su:'sul'};
 const contract=s=>s.replace(/(^| )(di|a|da|in|su) (il |lo |la |l’|i |gli |le )/,(_,gap,p,article)=>{const base=JOIN[p].slice(0,-1);return gap+{'il ':base+'l ','lo ':base+'llo ','la ':base+'lla ','l’':base+'ll’','i ':base+'i ','gli ':base+'gli ','le ':base+'lle '}[article]});
 LOCALES.it.examples={
  forms,contract,nouns:{},phrases:{},
  sentence(tense,{phrase,object,companion,subject,steady,unwanted,liking}){
   if(!phrase.includes('_')&&(/^mettere (?:in |a |al |alle |all’)/.test(phrase)||/^rendere (?!omaggio)/.test(phrase))&&!/ (?:a|di|su|di)$/.test(phrase))phrase=phrase.replace(' ',' _ ');
   // "Il denaro è sparito": the verb is always singular here.
   if(subject==='i soldi')subject='il denaro';
   // "mi piacere": the thing liked is the subject.
   const pleasing=/^mi /.test(phrase);if(pleasing)phrase=phrase.slice(3);else if(liking)subject=null;
   let [v,...more]=phrase.split(' '),away=v==='andarsene',reflexive=away||/rsi$/.test(v);
   if(reflexive)v=away?'andare':v.replace(/rsi$/,'re').replace(/^((?:op|im|es|dis|pro|sup|com|decom|ricom|scom|de|sotto)po|(?:dis|sot|at|es|ri)tra|introdu|ridu|riprodu)re$/,'$1rre');
   v=v.replace(/^(far|lasciar)$/,'$1e');
   if(companion)object='con '+companion;
   const thought=v==='riflettere'&&phrase.endsWith(' su');
   const direct=!!object&&!companion&&!/ (?:a|di|da|in|su|per|con|contro|lungo|verso)$/.test(phrase)&&/^(?:il |lo |la |l’|i |gli |le )/.test(object);
   phrase=more.join(' ');const tail=contract((phrase.includes('_')?' '+phrase.replace('_',object):(phrase?' '+phrase:'')+(object?' '+object:'')));
   const f=thought?{...forms(v),part:'riflettuto'}:forms(v),third=!!subject,S=subject==='_'?'':subject||'',feminine=/^la /.test(S)||['l’acqua','l’ape','l’umidità','l’azienda','l’opera','l’idea','l’economia','l’etichetta','l’energia'].includes(S),plural=/^i |^gli |^le /.test(S);
   const said=(verb,person)=>{const p=pleasing?'mi':reflexive?{I:'mi',you:'ti',he:'si'}[person]:'';return !p?verb:away?({mi:'me',ti:'te',si:'se'}[p]+(/^[èe]/.test(verb)?' n’':' ne ')+verb):p+' '+verb};
   const who=third?'he':'I',say=verb=>(S?S+' ':'')+said(verb,who);
   const attached=(form,person)=>{const p=pleasing?'mi':reflexive?{I:'mi',you:'ti',he:'si'}[person]:'';return !p?form:form.replace(/(?:rre|re)$/,'r').replace(/e$/,m=>/r$/.test(form)?'':m)+(away?{mi:'mene',ti:'tene',si:'sene'}[p]:p)};
   // "Serve pazienza": what is needed is the subject.
   const needed=v==='servire'&&subject==='_';
   // "Sono diventato il campione" takes essere although a noun follows.
   const be=reflexive||pleasing||needed||/^(?:ri)?diventare$/.test(v)||ESSERE.has(v)&&!direct&&!/^ (?:il |lo |la |l’|i |gli |le )/.test(tail),part=be&&feminine||needed?f.part.replace(/o$/,'a'):f.part;
   const perfect=say(be?(third?'è':'sono'):third?'ha':'ho')+' '+part,ger=f.ger;
   const were=v==='essere'?'fo':f.were,past=v==='essere'?(third?'era':'ero'):f.past+(third?'a':'o');
   const cap=s=>s.trim();
   // "Invita il tuo amico", "qualora qualcuno invitasse il suo amico".
   const whose=(s,t)=>s.replace(/ m(?=i[oa] )/g,' '+t+'u').replace(/ ([ts]u)i([oa]) /g,' $1$2 ');
   const io=third?'':'io ';
   switch(tense){
    case 'pres':return `Oggi ${cap(say(third?f.he:f.I)+tail)}.`;
    case 'rem':case 'pret':return `${tense==='rem'?'Quel giorno':'Ieri'} ${cap(perfect+tail)}.`;
    case 'impf':return steady?`Prima ${cap(say(past)+tail)}.`:`Mentre ${cap(say(past)+tail)}, è squillato il telefono.`;
    case 'fut':return `Domani ${cap(say(f.future+(third?'à':'ò'))+tail)}.`;
    case 'cond':return `In quella situazione ${cap(say(f.future+(third?'ebbe':'ei'))+tail)}.`;
    case 'sub':return `È possibile che ${io}${cap(say(f.sub)+tail)}.`;
    case 'subra':return `Se ${cap(say(were+(third?'sse':'ssi'))+tail)}, te lo direi.`;
    case 'subse':return `Nessuno si aspettava che ${io}${cap(say(were+(third?'sse':'ssi'))+tail)}.`;
    case 'subf':return `Qualora ${cap((third?S:liking?'io':'qualcuno')+' '+said(were+(liking&&!third?'ssi':'sse'),third||!liking?'he':'I')+(third||liking?tail:whose(tail,'s')))}, si applicherà questa norma.`;
    case 'cmd':return `${reflexive?(away?'vattene':f.go+'ti'):f.go}${whose(tail,'t')}.`;
    case 'neg':return `Non ${attached(v,'you')+whose(tail,'t')}.`;
    case 'inf':return third?`${cap(S+' può '+attached(v,'he')+tail)}.`:`${liking?'Posso':unwanted?'Non voglio':'Voglio'} ${attached(v,'I')+tail}.`;
    case 'ger':return steady?`${cap(say(third?f.he:f.I)+' ancora'+tail)}.`:`${cap((S?S+' ':'')+(third?'sta ':'sto ')+attached(ger,who)+tail)}.`;
    // For French: the plus-que-parfait, and en + present participle.
    case 'pqp':return `Sapevi che ${cap(say(be?(third?'era':'ero'):third?'aveva':'avevo')+' '+part+tail)}.`;
    case 'by':return `${attached(ger,who)+tail}, ${third?(S?S+' ':'')+'ha':'ho'} sorpreso tutti.`;
    case 'part':return `${cap(perfect+tail)}.`;
   }
  }
 };
}
