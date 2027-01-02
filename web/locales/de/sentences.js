// SPDX-License-Identifier: GPL-3.0-only
// German translations of the example sentences on each verb page.
{
 // Infinitive: preterite, participle and, where the vowel changes, the du/er stem.
 const STRONG=Object.fromEntries(`hauen haute gehauen|melken melkte gemolken|backen backte gebacken|befehlen befahl befohlen befiehl|beginnen begann begonnen|beißen biss gebissen|biegen bog gebogen|bieten bot geboten|quellen quoll gequollen quill|binden band gebunden|bitten bat gebeten|blasen blies geblasen bläs|bleiben blieb geblieben|braten briet gebraten brät|brechen brach gebrochen brich|brennen brannte gebrannt|bringen brachte gebracht|denken dachte gedacht|dringen drang gedrungen|empfehlen empfahl empfohlen empfiehl|empfangen empfing empfangen empfäng|erschrecken erschrak erschrocken erschrick|essen aß gegessen iss|fahren fuhr gefahren fähr|fallen fiel gefallen fäll|fangen fing gefangen fäng|finden fand gefunden|flechten flocht geflochten flicht|fliegen flog geflogen|fliehen floh geflohen|fließen floss geflossen|fressen fraß gefressen friss|frieren fror gefroren|geben gab gegeben gib|gehen ging gegangen|gelten galt gegolten gilt|genießen genoss genossen|geschehen geschah geschehen geschieh|gewinnen gewann gewonnen|gießen goss gegossen|gleichen glich geglichen|gleiten glitt geglitten|graben grub gegraben gräb|greifen griff gegriffen|halten hielt gehalten hält|hängen hing gehangen|heben hob gehoben|heißen hieß geheißen|helfen half geholfen hilf|kennen kannte gekannt|klimmen klomm geklommen|rinnen rann geronnen|klingen klang geklungen|kommen kam gekommen|kriechen kroch gekrochen|laden lud geladen läd|lassen ließ gelassen läss|laufen lief gelaufen läuf|leiden litt gelitten|leihen lieh geliehen|lesen las gelesen lies|liegen lag gelegen|lügen log gelogen|mahlen mahlte gemahlen|meiden mied gemieden|messen maß gemessen miss|nehmen nahm genommen nimm|nennen nannte genannt|pfeifen pfiff gepfiffen|preisen pries gepriesen|raten riet geraten rät|reiben rieb gerieben|reißen riss gerissen|reiten ritt geritten|riechen roch gerochen|rufen rief gerufen|saufen soff gesoffen säuf|scheiden schied geschieden|scheinen schien geschienen|scheren schor geschoren|schieben schob geschoben|schießen schoss geschossen|schleichen schlich geschlichen|schlafen schlief geschlafen schläf|schlagen schlug geschlagen schläg|schleifen schliff geschliffen|schließen schloss geschlossen|schlingen schlang geschlungen|schmelzen schmolz geschmolzen schmilz|schneiden schnitt geschnitten|schreiben schrieb geschrieben|schreien schrie geschrien|schweigen schwieg geschwiegen|schwimmen schwamm geschwommen|schwinden schwand geschwunden|schwingen schwang geschwungen|schwören schwor geschworen|sehen sah gesehen sieh|singen sang gesungen|sinken sank gesunken|sitzen saß gesessen|sprechen sprach gesprochen sprich|sprießen spross gesprossen|springen sprang gesprungen|stechen stach gestochen stich|stehen stand gestanden|stehlen stahl gestohlen stiehl|steigen stieg gestiegen|sterben starb gestorben stirb|stoßen stieß gestoßen stöß|streichen strich gestrichen|streiten stritt gestritten|tragen trug getragen träg|treffen traf getroffen triff|treiben trieb getrieben|treten trat getreten tritt|trinken trank getrunken|trügen trog getrogen|tun tat getan|verderben verdarb verdorben verdirb|vergessen vergaß vergessen vergiss|verlieren verlor verloren|wachsen wuchs gewachsen wächs|waschen wusch gewaschen wäsch|weben webte gewebt|weichen wich gewichen|weisen wies gewiesen|werben warb geworben wirb|werden wurde geworden|werfen warf geworfen wirf|wiegen wog gewogen|winden wand gewunden|ziehen zog gezogen|zwingen zwang gezwungen|bergen barg geborgen birg|fechten focht gefochten ficht|wägen wog gewogen|zeihen zieh geziehen|schreiten schritt geschritten|genesen genas genesen|salzen salzte gesalzen|spalten spaltete gespalten|sein war gewesen|haben hatte gehabt|wissen wusste gewusst|können konnte können|müssen musste müssen|wollen wollte gewollt|mögen mochte gemocht|schaffen schuf geschaffen|stinken stank gestunken|spinnen spann gesponnen|kneifen kniff gekniffen|schwellen schwoll geschwollen schwill|gedeihen gedieh gediehen|wringen wrang gewrungen|missverstehen missverstand missverstanden`.split('|').map(x=>{const [verb,...forms]=x.split(' ');return [verb,forms]}));
 const PRESENT={sein:['bin','ist','sei'],haben:['habe','hat','hab'],werden:['werde','wird','werde'],wissen:['weiß','weiß','wisse'],können:['kann','kann',''],müssen:['muss','muss',''],wollen:['will','will','wolle'],mögen:['mag','mag','']};
 const SEPARABLE=/^(gegenüber|beiseite|preis(?=g)|still(?=leg)|schlecht(?=mach)|dahin|nieder|kaputt|durcheinander|vorbei|zurecht|trocken(?=leg)|inne|gegen(?=zei)|hinzu|überein|vorher(?!r)|vorweg|zufrieden|herab|hinab|fort|dar|wach(?!s)|heilig(?=sp)|selig|klar|voll(?=stop)|zusammen|auseinander|entgegen|herunter|hinunter|herauf|hinauf|heraus|hinaus|herein|hinein|hervor|herum|herbei|umher|zurück|weiter|wahr|voraus|voran|teil|statt|fest|frei|lahm|stumm|bloß|offen|los|heran|hoch|weg|bereit|gut|her(?!rsch)|hin|fern|nach|aus|auf|bei|ein|mit|vor|ab|an|zu)(?=\p{L}{3})/u;
 const JOINED=new Set('angeln einigen antworten beichten beißen beizen beinhalten herrschen hinken zucken züchten zucker mitteln ächten analysieren animieren annullieren ankern hinterziehen festigen zuckern hindern hinterlegen einen verankern abonnieren annektieren'.split(' '));
 // um-, durch-, über-, unter- and wieder- separate only in these verbs.
 const MIXED=new Set('umbenennen umgraben umbauen durchhalten umstimmen durchfallen durchmachen widerhallen durchsehen durchstreichen durchscheinen durchblättern durchführen durchsetzen umdrehen umkehren umkippen umwerfen umsetzen umleiten umrühren umwandeln umsiedeln umtauschen umstellen umsteigen umstrukturieren umziehen umladen umfahren umverteilen überlaufen unterbringen untertauchen wiederaufbauen wiederwählen wiedergeben wiederbeleben wiederverwenden wiederverwerten wiedereingliedern wiederherstellen wiedervereinigen umprogrammieren umbinden umbringen umsehen umblättern umkommen umformulieren umorganisieren untergehen durchsickern wiederfinden wiedersehen wiedererlangen'.split(' '));
 const UNSTRESSED=/^(?:be|ge(?!ben|hen|gen)|er(?!den)|ver|zer|ent|emp|miss|unter|über|durch|um|wider|wieder|hinter|voll)/;
 const STRESSED=new Set('bellen beten beben beugen widern betteln bessern beichten beizen ernten erben gerben'.split(' '));
 const PLAIN=new Set('interviewen recyceln miauen'.split(' '));
 // Strong verbs that become weak in some compounds.
 const WEAK=new Set('bewegen erregen beantragen beauftragen veranlassen aufhängen anhängen verhängen erhängen erschrecken begleiten beschaffen verschaffen abschaffen umringen beringen beneiden verklagen aufweichen einweichen bereiten berücksichtigen beschäftigen anwinkeln kreuzen verpflegen'.split(' '));
 const TRAVEL=new Set('rinnen strömen reißen zerreißen zerbrechen gleiten eilen herbeieilen aufkreuzen aufleben vorankommen abkühlen zusammenfallen zusammenzucken einnicken verwelken verdunsten hervorsprudeln umherschleichen herumschleichen dahinwandern bummeln ersticken gehen kommen fallen steigen wachsen reisen klettern sterben werden sein bleiben geschehen passieren entstehen auftauchen erscheinen verschwinden entkommen fliehen einschlafen aufwachen aufstehen  umziehen scheitern stolpern auswandern einwandern reifen keimen platzen explodieren landen stranden kentern entgleisen ausrutschen rutschen geraten degenerieren hinaufgehen hinuntergehen hinausgehen weitergehen auslaufen loswerden aufsteigen entgegentreten kriechen krabbeln galoppieren traben marschieren vergehen ablaufen altern versterben erkranken entwischen umherstreifen wegschleichen genesen zurückkehren verstummen losstürmen auferstehen vergilben sprießen hervorquellen erröten anbrechen eindringen zurückweichen überlaufen aufspringen radeln verheilen heilen fließen sinken  zurückgehen verdorren begegnen ausgehen ankommen  abfahren weggehen aufbrechen stoßen zusammenstoßen schwimmen springen laufen rennen fahren fliegen reiten segeln rudern ziehen einsteigen aussteigen umsteigen herumfahren hineingehen vorgehen zugehen zurückkommen vorrücken vordringen stürzen einstürzen abstürzen einmarschieren zurückfallen tauchen abbiegen zurechtkommen auftreten umkippen losbrechen zufrieren gefrieren frieren entgehen ausweichen anschwellen zurücktreten vorbeimarschieren umherziehen verbluten abprallen gedeihen umkommen nachlaufen nachfolgen fernbleiben hüpfen ertrinken aussterben untergehen kaputtgehen durcheinanderkommen versinken stürmen brechen vorausgehen zerschellen verfaulen einlaufen kollabieren aufblühen schmelzen durchsickern austreten eingehen nachwachsen rollen auskommen abkommen davonkommen gelangen erliegen beitreten schleichen geraten hinaufgehen hinuntergehen einziehen weglaufen wegfliegen abhauen durchfallen davonlaufen davonfliegen'.split(' '));
 const DATIVE=new Set('passen helfen danken folgen gehorchen vertrauen verzeihen gefallen missfallen schaden entsprechen ausweichen widerstehen entgegenwirken gratulieren entkommen schmeicheln zujubeln beistehen zuhören nützen lauschen nähern antworten entgehen nachlaufen nachfolgen fernbleiben vorausgehen entgegentreten misstrauen widersprechen zustehen ähneln applaudieren nahestehen gleichen gehören erliegen beitreten'.split(' '));
 const PREPOSITIONS={um:4,auf:4,an:4,für:4,gegen:4,durch:4,über:4,in:4,ohne:4,mit:3,von:3,zu:3,aus:3,bei:3,nach:3,vor:3,unter:3};
 const split=v=>{if(MIXED.has(v)){const prefix=/^(?:umher|um|durch|wider(?!be|ein|her|ver|auf|ge|wä)|über|unter|wieder(?:auf|ein|her|ver)?)/.exec(v)[0],p=/^wiederver/.test(v)?'wieder':prefix;return [p,v.slice(p.length)]}const m=!JOINED.has(v)&&SEPARABLE.exec(v);return m?[m[0],v.slice(m[0].length)]:['',v]};
 function strongRoot(v){
  if(WEAK.has(v))return null;
  if(STRONG[v])return ['',v];
  const m=/^(be|ge|er|ver|zer|ent|emp|miss|unter|über|durch|um|wider|wieder|hinter|voll)(.+)$/.exec(v);
  return m&&STRONG[m[2]]&&!WEAK.has(m[2])?[m[1],m[2]]:null;
 }
 const e=s=>/(?:[dt]|^kni|(?:ch|[bdfgkpstw])[mn]|kommn)$/.test(s)?'e':'';
 function forms(v){
  const [prefix,core]=split(v),root=WEAK.has(v)?null:strongRoot(core),stem=/(?:el|er)n$/.test(core)?core.slice(0,-1):core.replace(/e?n$/,'');
  let I,he,go,past,part;
  if(root&&PRESENT[root[1]]&&!root[0])[I,he,go]=PRESENT[core];
  else{
   I=/eln$/.test(core)?stem.slice(0,-2)+'le':stem+'e';
   const shift=root&&STRONG[root[1]][2];
   const own=shift?root[0]+shift:stem;
   he=shift&&/[dt]$/.test(shift)&&!/läd$/.test(shift)?own:own+(shift?'':e(stem))+'t';
   go=shift&&/^[^äöü]*i[^äöü]*$/.test(shift)?own:root?stem+e(stem):I;
  }
  if(root){past=root[0]+STRONG[root[1]][0];part=root[0]?root[0]+STRONG[root[1]][1].replace(/^ge/,''):STRONG[root[1]][1]}
  else{past=stem+e(stem)+'te';part=(/ieren$/.test(core)&&core!=='schmieren'&&core!=='zieren'&&core!=='frieren'||PLAIN.has(core)||!STRESSED.has(core)&&UNSTRESSED.test(core)?'':'ge')+stem+e(stem)+'t'}
  return {prefix,I,he,go,past,part:prefix+part,inf:v};
 }
 const dative=o=>o.replace(/^(?:den|das) /,'dem ').replace(/^meinen /,'meinem ').replace(/^meine /,'meiner ').replace(/^mein /,'meinem ').replace(/^die /,'der ').replace(/^die\* (.*)$/,(_,n)=>'den '+(/[ns]$/.test(n)?n:n+'n')).replace(/^einen /,'einem ');
 const contract=s=>s.replace(/\bzu dem\b/,'zum').replace(/\bzu der\b/,'zur').replace(/\bvon dem\b/,'vom').replace(/\bbei dem\b/,'beim').replace(/\bin dem\b/,'im').replace(/\ban dem\b/,'am').replace(/\bin das\b/,'ins').replace(/\ban das\b/,'ans');
 const nominative=s=>s.replace(/^den (.*)$/,(_,n)=>'der '+({Patienten:'Patient',Gefangenen:'Gefangene',Nachbarn:'Nachbar',Rivalen:'Rivale',Kunden:'Kunde',Kranken:'Kranke',Verletzten:'Verletzte',Touristen:'Tourist',Namen:'Name',Löwen:'Löwe',Zeugen:'Zeuge',Helden:'Held',Samen:'Samen'}[n]||n)).replace('*','');
 const plain=s=>s.replace('*','');
 const BARE={Widerstand:'keinen ',Geschichte:'keine ',Hilfe:'keine ',Zeit:'keine ',Erfahrung:'keine ',Rache:'keine ',Briefmarken:'keine ',Risiken:'keine ',Einwände:'keine ',Gesetze:'keine ',Mut:'keinen ',Unterschlupf:'keinen ',Zuflucht:'keine ',Schutz:'keinen ',Medikamente:'keine ',Feedback:'kein ',Erfolg:'keinen ',Mühe:'keine ',Kontakte:'keine ',Handschellen:'keine ',Sorgen:'keine ',Umstände:'keine ',Nachrichten:'keine ',Hypothesen:'keine ',Strafantrag:'keinen ',Probleme:'keine ',Ehre:'keine ',Fan:'kein ',Tennis:'kein ',Fußball:'kein '};
 // "Keine Zuflucht", "keinen Kaffee": no "nicht" before a noun without an article or with "ein".
 const negated=s=>/^ein(?:e|en)? /.test(s)?'k'+s:BARE[s]?BARE[s]+s:'';
 // "Triff deinen Freund", "Sollte jemand seinen Freund treffen".
 const whose=(s,own)=>s.replace(/\bmein(?=(?:e|en|em|er)? )/g,own);
 LOCALES.de.examples={
  forms,nouns:{},phrases:{},
  sentence(tense,{phrase,object,companion,subject,steady,unwanted,liking}){
   let words=phrase.split(' '),reflexive=0,want=4;
   if(/^sich3?$/.test(words[0]))reflexive=words.shift()==='sich'?4:3;
   const last=words.at(-1),mark=/\d$/.exec(last)?.[0],bare=last.replace(/\d$/,'');
   let preposition='',first=words[0]==='_';if(first)words.shift(); // _ first: "zu Hause zu Abend essen"
   if(PREPOSITIONS[bare]&&words.length>1){preposition=bare;want=+(mark||PREPOSITIONS[bare]);words.pop()}
   const inf=words.pop().replace(/\d$/,(d)=>{want=+d;return ''}),before=words.join(' ');
   if(!preposition&&DATIVE.has(inf))want=3;
   if(companion){object='mit '+dative(companion);want=0}
   const noun=/^(?:d(?:er|ie\*?|as|en|em)|einen?|einem|seine|mein(?:en?)?) /.test(object);
   if(noun&&want===3)object=dative(object);
   // "Ich bin der Meister geworden": werden joins two nominatives.
   if(noun&&inf==='werden'&&!preposition)object=nominative(object);
   object=contract((preposition?preposition+' ':'')+plain(object));
   // "der Meister werden": the noun is not an object, so "nicht" and "gerade" come before it.
   const direct=noun&&!preposition&&inf!=='werden',f=forms(inf),wish={haben:'hätte',sein:'wäre',können:'könnte',müssen:'müsste'}[inf]||inf+' würde',self=who=>reflexive?({I:reflexive===3?'mir':'mich',you:reflexive===3?'dir':'dich'}[who]||'sich'):'';
   const join=(...parts)=>parts.filter(Boolean).join(' '),who=subject?'he':'I';
   // Middle of the clause: reflexive, object and fixed words, with "nicht" where German expects it.
   const middle=(person,no)=>{const none=no?negated(object):'',fixed=no?negated(before):'',basis=no&&direct&&/^(\S+ \S+) ((?:auf|gegen|über|um) .+)$/.exec(object);if(fixed&&object==='sofort')return join(self(person),'nicht',object,before);if(fixed)return direct||first?join(self(person),object,fixed):join(self(person),fixed,object);if(basis)return join(self(person),basis[1],'nicht',basis[2],before);return none?join(self(person),none,before):direct?join(self(person),object,no&&'nicht',before):first?join(self(person),no&&'nicht',object,before):join(self(person),no&&'nicht',before,object)};
   const S=subject==='_'?'es':subject?nominative(subject):'ich',now=subject?f.he:f.I;
   // "Ich habe den Finger gleiten lassen": lassen keeps its infinitive after another verb.
   if(inf==='lassen'&&/(?:en|ln|rn)$/.test(before))f.part='lassen';
   if(inf==='wenden'&&reflexive){f.past='wandte';f.part='gewandt'}
   if(inf==='werden'&&/(?:geboren|geschieden)$/.test(before))f.part='worden';
   const travel=(TRAVEL.has(inf)&&!(inf==='ziehen'&&preposition==='an')&&!(direct&&!['beitreten','erliegen','folgen','begegnen','entgehen','ausweichen','nachlaufen','nachfolgen','fernbleiben','vorausgehen','entkommen','entgegentreten','gehen','hinaufgehen','hinuntergehen','weitergehen','zurückgehen','durchgehen','loswerden','werden'].includes(inf)))&&!reflexive;
   const be=travel?(subject?'ist':'bin'):subject?'hat':'habe',will=subject?'wird':'werde',mid=middle(who);
   const end=v=>f.prefix+v,main=v=>v;
   // Apart from the verb, "wiederherstellen" gives "ich stelle … wieder her".
   const apart=f.prefix.replace(/^wieder(?=.)/,'wieder ');
   // After a verb or conjunction, "sich" comes before a noun: "Heute entwickelt sich die Situation".
   const clause=reflexive&&subject&&subject!=='_'?join('sich',S,mid.replace(/^sich ?/,'')):join(S,mid);
   switch(tense){
    case 'pres':return `Heute ${join(main(now),clause,apart)}.`;
    case 'rem':case 'pret':return `${tense==='rem'?'An jenem Tag':'Gestern'} ${join(be,clause,f.part)}.`;
    case 'impf':return steady?`Früher ${join(subject&&!travel||!travel?(subject?'hat':'habe'):be,clause,f.part)}.`:`Während ${join(clause,end(f.past))}, klingelte das Telefon.`;
    case 'fut':return `Morgen ${join(will,clause,inf)}.`;
    case 'cond':return `In dieser Situation würde ${join(clause,inf)}.`;
    case 'sub':return `Es ist möglich, dass ${join(clause,end(now))}.`;
    case 'subra':return `Wenn ${join(clause,wish)}, würde ich es dir sagen.`;
    case 'subse':return `Niemand erwartete, dass ${join(clause,wish)}.`;
    case 'subf':return `Sollte ${join(subject||liking?S:'jemand',subject||liking?middle(subject?'he':'I'):whose(middle('he'),'sein'),inf)}, gilt diese Vorschrift.`;
    case 'cmd':return `${join(f.go,whose(middle('you'),'dein'),apart)}.`;
    case 'neg':return `${join(f.go,whose(middle('you',true),'dein'),apart)}.`;
    case 'inf':return subject?`${join(S,'kann',mid,inf)}.`:`Ich ${liking?'kann':'will'} ${join(middle('I',unwanted),inf)}.`;
    case 'ger':{const still=steady?'immer noch':'gerade';return `${join(S,main(now),self(who),direct&&steady?object:'',still,first||direct&&!steady?object:'',before,direct||first?'':object,apart)}.`}
    // For French: the plus-que-parfait, and en + present participle.
    case 'pqp':{const had=travel?'war':'hatte';return `Du wusstest, dass ${f.part==='lassen'&&/(?:en|ln|rn)$/.test(before)?join(S,mid.slice(0,-before.length).trim(),had,before,f.part):join(S,mid,f.part,had)}.`}
    case 'by':return `Indem ${join(S,mid,end(f.past))}, überraschte ${subject?/^die /i.test(S)?'sie':/^das /i.test(S)?'es':'er':S} alle.`;
    case 'part':return `${join(S,be,mid,f.part)}.`;
   }
  }
 };
}
