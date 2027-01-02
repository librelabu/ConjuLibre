// SPDX-License-Identifier: GPL-3.0-only
// English tense labels, reference, grammar exercises and tour copy.
const T=[['pres','Present','Presente','Indicative'],['pret','Preterite','Pretérito perfecto simple','Indicative'],['impf','Imperfect','Pretérito imperfecto','Indicative'],['fut','Future','Futuro simple','Indicative'],['cond','Conditional','Condicional simple','Indicative'],['perf','Present perfect','Pretérito perfecto compuesto','Indicative'],['plup','Pluperfect','Pretérito pluscuamperfecto','Indicative'],['ant','Past anterior','Pretérito anterior','Indicative'],['futp','Future perfect','Futuro compuesto','Indicative'],['condp','Conditional perfect','Condicional compuesto','Indicative'],['sub','Present subjunctive','Presente de subjuntivo','Subjunctive'],['subra','Imperfect subjunctive (-ra)','Pretérito imperfecto (-ra)','Subjunctive'],['subse','Imperfect subjunctive (-se)','Pretérito imperfecto (-se)','Subjunctive'],['subf','Future subjunctive','Futuro simple de subjuntivo','Subjunctive'],['subp','Perfect subjunctive','Pretérito perfecto de subjuntivo','Subjunctive'],['subpra','Pluperfect subjunctive (-ra)','Pluscuamperfecto (-ra)','Subjunctive'],['subpse','Pluperfect subjunctive (-se)','Pluscuamperfecto (-se)','Subjunctive'],['subfp','Future perfect subjunctive','Futuro compuesto de subjuntivo','Subjunctive'],['cmd','Affirmative imperative','Imperativo afirmativo','Imperative'],['neg','Negative imperative','Imperativo negativo','Imperative']];
const NOTES={"pres":["For current states, habits and general facts; also some scheduled future events.","Trabajo en Madrid.","I work in Madrid."],"pret":["For completed past actions in a finished time period.","Ayer compré un libro.","Yesterday I bought a book."],"impf":["For past habits, background descriptions and ongoing past situations without a stated endpoint.","De niño jugaba en el parque.","As a child, I used to play in the park."],"fut":["For future events, predictions and conjectures about the present.","Mañana llegaré temprano.","Tomorrow I will arrive early."],"cond":["For hypothetical outcomes, polite requests and future events viewed from the past.","Viajaría más si tuviera tiempo.","I would travel more if I had time."],"sub":["After expressions of wishes, doubt, emotion, necessity and certain conjunctions; also for future time clauses.","Espero que vengas mañana.","I hope you come tomorrow."],"subra":["For past-dependent wishes or doubts, and hypothetical or contrary-to-fact conditions.","Si tuviera tiempo, viajaría más.","If I had time, I would travel more."],"subse":["An alternative to the -ra imperfect subjunctive in most subjunctive contexts.","Me pidieron que fuese temprano.","They asked me to go early."],"subf":["Rare in modern Spanish; used mainly in old texts, fixed expressions and legal language for future contingencies.","Sea lo que fuere.","Whatever it may be."],"cmd":["For positive orders, instructions and invitations. Object pronouns attach to affirmative commands.","¡Abrid la ventana!","Open the window! (plural, informal)"],"neg":["For telling someone not to do something. Uses no + present subjunctive; object pronouns go before the verb.","No habléis tan alto.","Don’t speak so loudly. (plural, informal)"],"perf":["For completed events connected to the present. In much of Spain it is common with hoy or esta semana.","Hoy he comido tarde.","I’ve eaten late today."],"plup":["For actions completed before another past event.","Ya había salido cuando llamaste.","I had already left when you called."],"ant":["Rare and literary; for actions completed immediately before another past event.","Cuando hubo terminado, salió.","When he had finished, he left."],"futp":["For actions expected to be complete by a future point, or conjectures about the past.","Para las ocho habré terminado.","By eight I will have finished."],"condp":["For hypothetical past outcomes, unfulfilled possibilities or reported conjecture.","Habría ido si hubiera podido.","I would have gone if I had been able to."],"subp":["For completed events expressed with a present or future subjunctive trigger.","Me alegra que hayas venido.","I’m glad you have come."],"subpra":["For earlier past actions in subjunctive contexts, or unreal past conditions.","Si hubiera estudiado, habría aprobado.","If I had studied, I would have passed."],"subpse":["Alternative -se form of the pluperfect subjunctive, usually interchangeable with -ra in subordinate clauses.","Ojalá hubieses venido.","I wish you had come."],"subfp":["Very rare today; mainly historical or legal, for a completed future contingency.","Quien hubiere incumplido el contrato responderá por ello.","Whoever has breached the contract will be liable for it."],"ger":["The -ando / -iendo form (sometimes irregular). Use with estar for ongoing actions, or to describe how an action is done.","Estoy trabajando.","I am working."],"part":["The -ado / -ido form (sometimes irregular). Use with haber for perfect tenses; it stays unchanged after haber. As an adjective it can agree in gender and number.","He tenido suerte.","I have been lucky."],"inf":["The dictionary form ending in -ar, -er or -ir. Use after modal verbs and many prepositions.","Quiero aprender español.","I want to learn Spanish."],"prog":["Estar + gerund describes an action in progress at the time indicated by estar. Change estar to change the tense; the gerund stays the same.","Estoy trabajando. / Estaba trabajando.","I am working. / I was working."]};

// Topics are [title, rule, examples, note, id]; flashcard examples are [Spanish, English, id].
// IDs are permanent: saved progress and backups refer to them. Reword text freely, but never
// change, reuse or remove an ID. Give each new topic or example a new unique ID (a-z, 0-9, -).
const REFERENCE_DATA=[
 ["patterns","Word patterns","English endings → Spanish endings",[
  ["-ly → -mente","Many adverbs of manner use -mente, added to the feminine singular adjective when it has a feminine form.",[["normalmente","normally","l0n91t"],["rápidamente","rapidly","uy286o"],["fácilmente","easily","1gjwgki"],["cuidadosamente","carefully","1scqids"]],"The adjective retains its written accent if it has one. Not every English adverb in -ly maps this way: early is temprano, for example.","sfvt2p"],
  ["-tion → -ción","A common correspondence in related nouns of Latin origin.",[["información","information","gzbni6"],["educación","education","3g6fa"],["organización","organisation","17414i7"],["comunicación","communication","1kb9q3b"]],"Some use -tión instead, such as digestión (digestion) and cuestión (issue, question).","qqzou2"],
  ["-sion → -sión","Many related abstract nouns retain this ending.",[["decisión","decision","okf4ed"],["conclusión","conclusion","atza0v"],["expresión","expression","16edpz4"]],"Check the spelling and accent.","j1e6h5"],
  ["-ity → -idad","Many related abstract nouns use -idad.",[["actividad","activity","3laiv7"],["realidad","reality","gw448z"],["diversidad","diversity","9zhwyx"],["posibilidad","possibility","18zsrry"]],"Some change stems or use other endings, such as dificultad (difficulty).","7aoyft"],
  ["-ous → -oso / -osa","A frequent pattern in related adjectives. The Spanish adjective agrees with the noun.",[["curioso / curiosa","curious","1r0nsv0"],["famoso / famosa","famous","163326r"],["generoso / generosa","generous","snor7i"],["nervioso / nerviosa","nervous","2rhsxo"]],"Not all -ous adjectives follow this pattern: dangerous is peligroso but serious is serio.","kry7ba"],
  ["-ism → -ismo","Many movements, systems and abstract concepts share this ending.",[["turismo","tourism","14ar0nj"],["capitalismo","capitalism","64gk10"],["optimismo","optimism","7bc2zg"],["realismo","realism","1waz4s0"]],"","1oewr8e"],
  ["-ist → -ista","Many people associated with a profession, movement or activity use -ista.",[["artista","artist","1a9xeke"],["periodista","journalist","1ci0746"],["ciclista","cyclist","1gd15a6"],["especialista","specialist","1seq1ff"]],"Usually the same form for masculine and feminine: el artista / la artista.","15m7rmy"],
  ["-ize / -ise → -izar","Many related verbs end in -izar.",[["modernizar","modernise","2nt6ke"],["organizar","organise","1g99d3s"],["realizar","carry out","1hx8nbk"],["especializar","specialise","1vd0rul"]],"Realizar does not normally mean “realise” as in become aware; use darse cuenta de.","14usjr2"],
  ["-ance / -ence → -ancia / -encia","Common correspondences among related nouns.",[["importancia","importance","bzlrm2"],["distancia","distance","1oy25qq"],["independencia","independence","1ptb8ne"],["experiencia","experience","fcjbd6"]],"These are patterns, not automatic translation rules.","17qw7qt"],
  ["-ic → -ico / -ica","Many related adjectives use -ico or -ica and may need a written accent.",[["histórico / histórica","historic","4yypb7"],["económico / económica","economic","16f8c3j"],["científico / científica","scientific","898c4r"],["mágico / mágica","magical","1mz9gfy"]],"","tb6lbn"],
  ["-able / -ible → -able / -ible","Many related adjectives share these endings and express possibility or suitability.",[["aceptable","acceptable","1k5pynq"],["visible","visible","6zpjgd"],["comprensible","comprehensible","1xyejiw"],["responsable","responsible","1xatmhp"]],"English words ending in -able do not all have a Spanish cognate.","1kmkt1h"],
  ["-al → -al","Many related adjectives are spelled similarly.",[["natural","natural","1whu6ph"],["personal","personal","12o18wd"],["cultural","cultural","j7o9q1"],["normal","normal","13lx5l7"]],"Usually no gender change: una situación normal / un día normal.","1hed71x"],
  ["-ment → -mento / -miento","Some related nouns of result or process have these endings.",[["documento","document","7n3rig"],["argumento","argument (reasoning)","1vdbj5s"],["movimiento","movement","773v5z"],["tratamiento","treatment","uq3zez"]],"Many English -ment words instead use other endings, e.g. development = desarrollo.","70igf8"],
  ["-ive → -ivo / -iva","A common relationship in adjectives.",[["activo / activa","active","p3azxi"],["positivo / positiva","positive","17f06fh"],["creativo / creativa","creative","olj1e3"],["efectivo / efectiva","effective","1g7wopv"]],"","1ndcelf"]
 ]],
 ["affixes","Prefixes & suffixes","Recognise how words change meaning",[
  ["des-","Often reverses an action or expresses its absence.",[["desconectar","to disconnect","zzbhwb"],["deshacer","to undo","bo7i2l"],["desconocido","unknown","p5by7v"]],"","mh6w6i"],
  ["re-","Often means again, or strengthens the meaning.",[["rehacer","to redo","1x6wb7i"],["releer","to reread","3yw1yo"],["reutilizar","to reuse","11uol9b"]],"","12a0g5j"],
  ["pre- / pos(t)-","Refer to before or after an event, stage or period.",[["precalentar","to preheat","urvpfg"],["preoperatorio","preoperative","12tm35a"],["posguerra","postwar period","1n969ga"]],"","1n9db18"],
  ["in- / im- / i-","Often expresses negation; spelling changes depending on the following sound.",[["incapaz","incapable","65ii2"],["imposible","impossible","wqdbf6"],["ilegal","illegal","1nhrqah"],["irregular","irregular","14isn9l"]],"Not every word beginning with in- is negative.","1e6w1by"],
  ["anti- / contra-","Expresses opposition or protection against something.",[["antivirus","antivirus","1wjh2dt"],["antirrobo","anti-theft","1v7jmx1"],["contraataque","counterattack","115qmn7"]],"","129gqe9"],
  ["sub- / super-","Often indicate below or above, or lower/higher degree.",[["submarino","submarine","kd6fhr"],["subestimar","underestimate","z3p2mw"],["supermercado","supermarket","1i8pbt4"],["superpoblación","overpopulation","uagn9a"]],"","185n3h"],
  ["inter- / intra-","Inter- means between; intra- means within.",[["internacional","international","17f3txu"],["intercambiar","to exchange","1t2n32y"],["intramuscular","intramuscular","olfq25"]],"","lwze6c"],
  ["-ito / -ita","Often adds smallness or affection; meaning depends on context.",[["casita","little house","iset6k"],["perrito","little dog","1oq4wo4"],["momentito","just a little moment","roxvjo"]],"Variants include -cito and -cita, as in cafecito. Diminutives can also soften requests.","4fr4ys"],
  ["-azo / -aza","Can suggest largeness, intensity or a blow.",[["golpazo","a hard blow","5ilwvf"],["cochazo","a great or impressive car","zm5lgc"],["puertazo","a door slam","1nwcd1d"]],"","6kf3co"],
  ["-ísimo / -ísima","Strengthens an adjective to mean very or extremely.",[["buenísimo","extremely good","13f8ckw"],["rapidísimo","very fast","gbxnsw"],["carísima","extremely expensive","1ubl5s2"]],"Some stems change: rico → riquísimo.","jxtsn2"],
  ["-ería","Often names a shop, establishment, activity or collection.",[["panadería","bakery","8wep3e"],["librería","bookshop","ov4ucq"],["peluquería","hair salon","bgnbs5"]],"Librería is a bookshop; biblioteca is a library.","qroelh"],
  ["-dor / -dora","Often describes a person, device or thing performing an action.",[["trabajador / trabajadora","worker","jyxb95"],["secador","dryer","ukyamu"],["aspiradora","vacuum cleaner","uxgmpy"]],"","f8buwn"],
  ["-ero / -era","Often indicates a profession, container, maker or relation.",[["panadero / panadera","baker","1dy9vox"],["cartero / cartera","postal worker","1mwrlr5"],["salero","salt shaker","ok6uyb"]],"","1e2p8zc"],
  ["-dad / -tad","Turns some adjectives into abstract nouns.",[["felicidad","happiness","xkiggz"],["libertad","freedom","f16vyg"],["igualdad","equality","7h16v0"]],"","1pac9js"],
  ["-eza","Forms some abstract nouns that describe a quality.",[["belleza","beauty","1r9q408"],["tristeza","sadness","1ydp2ck"],["pobreza","poverty","1gf3cr9"]],"","y78l9u"],
  ["-miento / -ción","Common endings forming nouns of action, process or result.",[["crecimiento","growth","1ldqa34"],["conocimiento","knowledge","q57l9i"],["preparación","preparation","pr7v2q"]],"","1o0afpr"],
  ["-al / -ar","May indicate relation or belonging.",[["musical","musical","1ypbwrx"],["familiar","family-related; familiar","n7dk6m"],["escolar","school-related","1gh6cna"]],"","rf0rw0"]
 ]],
 ["grammar","Grammar comparisons","Ser/estar, por/para, muy/mucho",[
  ["Ser vs. estar","Ser identifies or characterises; estar often describes states and location.",[["Soy de Madrid.","I’m from Madrid."],["Estoy en Madrid.","I’m in Madrid."],["Es listo.","He’s clever."],["Está listo.","He’s ready."]],"There are idiomatic exceptions. Permanent versus temporary is not a reliable rule on its own. Events use ser for their location: La fiesta es en mi casa.","nksxnx"],
  ["Por vs. para","Por often expresses cause, route, means or exchange; para often expresses purpose, recipient, destination or deadline.",[["Lo hice por ti.","I did it for your sake."],["Es para ti.","It’s for you."],["Paseamos por el parque.","We walked through the park."],["Es para mañana.","It’s for tomorrow."]],"","57owgl"],
  ["Muy vs. mucho","Muy modifies adjectives and most adverbs. Mucho modifies verbs and, as a determiner, agrees with nouns.",[["Es muy fácil.","It’s very easy."],["Trabajo mucho.","I work a lot."],["Tengo mucha suerte.","I’m very lucky."]],"With comparatives use mucho: mucho mejor, not muy mejor.","1sbpda7"],
  ["Saber vs. conocer","Saber is knowing a fact or how to do something; conocer is being familiar with a person, place or thing.",[["Sé nadar.","I know how to swim."],["Sé dónde viven.","I know where they live."],["Conozco Barcelona.","I know Barcelona."]],"","1um2jn0"],
  ["Pedir vs. preguntar","Pedir requests something; preguntar asks a question.",[["Pido un café.","I order a coffee."],["Pregunto la hora.","I ask the time."],["Me pidieron ayuda.","They asked me for help."]],"","1e88h2q"],
  ["Hay vs. estar","Hay introduces the existence of something and is impersonal. Estar places an identifiable person or thing.",[["Hay una farmacia aquí.","There’s a pharmacy here."],["La farmacia está aquí.","The pharmacy is here."],["Hay dos opciones.","There are two options."]],"","ngycmx"],
  ["Llevar vs. traer","Llevar commonly indicates taking something away or to another place. Traer indicates bringing something towards a reference point, often the speaker.",[["Lleva esto a casa.","Take this home."],["¿Me traes agua?","Can you bring me water?"]],"Llevar also has meanings such as wearing, carrying, and duration.","7pdm9k"],
  ["Pero vs. sino","Pero contrasts two ideas. Sino corrects or replaces something previously negated.",[["Es caro, pero bueno.","It’s expensive, but good."],["No quiero té, sino café.","I don’t want tea, but coffee."],["No vinieron, sino que llamaron.","They didn’t come; instead, they called."]],"","5ynzs5"],
  ["Qué vs. cuál","Qué commonly asks for a definition or identifies a thing before a noun. Cuál commonly selects or identifies from alternatives.",[["¿Qué es esto?","What is this?"],["¿Qué libro quieres?","Which book do you want?"],["¿Cuál prefieres?","Which one do you prefer?"],["¿Cuál es tu nombre?","What’s your name?"]],"In Spain, qué + noun is usual for a choice; cuál is often used without a following noun.","17d9m62"],
  ["Tan vs. tanto","Tan modifies adjectives or adverbs in comparisons or emphasis. Tanto can modify verbs or agree with nouns.",[["Es tan alto como yo.","He’s as tall as I am."],["No hables tanto.","Don’t talk so much."],["Tengo tantos libros como tú.","I have as many books as you."]],"","1re4f0p"],
  ["También vs. tampoco","También agrees with an affirmative statement; tampoco agrees with a negative one.",[["Me gusta el café. — A mí también.","I like coffee. — Me too."],["No me gusta. — A mí tampoco.","I don’t like it. — Me neither."]],"","7wy29l"],
  ["Aún vs. aun","Aún with an accent usually means still/yet; aun without an accent means even or even though.",[["Aún no han llegado.","They haven’t arrived yet."],["Aun así, fui.","Even so, I went."]],"","7im96r"],
  ["Porque / por qué / porqué","Porque gives a reason. Por qué asks why. El porqué is the noun meaning reason.",[["¿Por qué te vas?","Why are you leaving?"],["Porque es tarde.","Because it’s late."],["No entiendo el porqué.","I don’t understand the reason."]],"","1x4m9af"],
  ["Desde vs. desde hace","Desde names a starting point. Desde hace expresses how much time has elapsed.",[["Vivo aquí desde 2020.","I’ve lived here since 2020."],["Vivo aquí desde hace dos años.","I’ve lived here for two years."]],"","8c3vl3"],
  ["Antes de vs. antes de que","Use antes de + infinitive for an action with an understood subject; antes de que normally introduces a subordinate clause in the subjunctive.",[["Como antes de salir.","I eat before leaving."],["Dímelo antes de que te vayas.","Tell me before you go."]],"","1ty0t9z"],
  ["Personal a","Use a before many definite human direct objects, and often personified animals.",[["Veo a Marta.","I see Marta."],["Busco a mi hermano.","I’m looking for my brother."],["Veo la casa.","I see the house."]],"","4i0iea"],
  ["Bastante vs. demasiado","Bastante often means enough or quite a lot; demasiado means more than is appropriate.",[["Hay bastante tiempo.","There’s enough time."],["Es bastante fácil.","It’s quite easy."],["Es demasiado caro.","It’s too expensive."]],"","wbiyvl"]
 ]],
 ["constructions","Verb constructions","Acabar de, soler, volver a…",[
  ["Acabar de + infinitive","An action that has just happened. Change acabar to shift the time perspective.",[["Acabo de llegar.","I’ve just arrived."],["Acababa de salir.","I had just left."]],"","xvrgry"],
  ["Volver a + infinitive","Doing something again.",[["Volvieron a llamar.","They called again."],["Voy a volver a intentarlo.","I’m going to try again."]],"","1it5t9i"],
  ["Soler + infinitive","An action that someone usually or habitually does.",[["Suelo madrugar.","I usually get up early."],["Solíamos salir los viernes.","We used to go out on Fridays."]],"","1n87so0"],
  ["Dejar de + infinitive","Stopping or ceasing an action.",[["He dejado de fumar.","I’ve stopped smoking."],["Deja de gritar.","Stop shouting."]],"","y2rsr0"],
  ["Llevar + time + gerund","How long an action has been going on.",[["Llevo dos años estudiando español.","I’ve been studying Spanish for two years."],["Llevamos una hora esperando.","We’ve been waiting for an hour."]],"","qvdhe3"],
  ["Tener que + infinitive","A personal obligation or necessity.",[["Tengo que trabajar.","I have to work."],["Tenemos que irnos.","We have to leave."]],"","wwlbt0"],
  ["Hay que + infinitive","An impersonal obligation: one must or it is necessary to.",[["Hay que reservar.","You need to book."],["Hay que tener paciencia.","One must be patient."]],"","1of0umy"],
  ["Estar a punto de + infinitive","An event is just about to happen.",[["Estoy a punto de salir.","I’m about to leave."],["Estaba a punto de llover.","It was about to rain."]],"","4yuhya"],
  ["Ir a + infinitive","Plans, intentions or an anticipated future.",[["Voy a estudiar.","I’m going to study."],["¿Qué vas a hacer?","What are you going to do?"]],"","fp51q5"],
  ["Empezar / comenzar a + infinitive","The beginning of an action.",[["Empezó a nevar.","It started snowing."],["Comienzo a entenderlo.","I’m starting to understand it."]],"","1r2kv2e"],
  ["Ponerse a + infinitive","Starting to do something, often suddenly or actively.",[["Se pusieron a llorar.","They started crying."],["Me puse a estudiar.","I got down to studying."]],"","1ag2ojc"],
  ["Seguir / continuar + gerund","An ongoing or continued action.",[["Sigo aprendiendo.","I’m still learning."],["Seguimos esperando.","We’re still waiting."]],"","t51bgy"],
  ["Terminar de + infinitive","Completing an action.",[["He terminado de comer.","I’ve finished eating."],["Termina de escribirlo.","Finish writing it."]],"","v4yg00"],
  ["Quedar en + infinitive","Agreeing to do something.",[["Quedamos en vernos mañana.","We agreed to meet tomorrow."],["Quedaron en llamarme.","They agreed to call me."]],"","ni0vf6"],
  ["Estar por + infinitive","Something is still to be done, or someone is inclined to do it depending on context.",[["La cena está por hacer.","Dinner is still to be made."],["Estoy por llamarlo.","I’m thinking of calling him."]],"","qcs85"],
  ["Ir + gerund","An action progresses gradually.",[["Voy entendiendo mejor.","I’m gradually understanding better."],["La situación va mejorando.","Things are gradually improving."]],"","3wryuu"],
  ["Venir + gerund","An action has been developing or repeating from an earlier time to a reference point.",[["Vengo diciendo lo mismo desde hace meses.","I’ve been saying the same thing for months."]],"","15i42n3"],
  ["No llegar a + infinitive","Not managing to complete or reach an action.",[["No llegué a verlo.","I didn’t manage to see it."],["No llegaron a terminarlo.","They didn’t get as far as finishing it."]],"","xu0kh0"]
 ]],
 ["pronouns","Pronouns","Direct, indirect, reflexive & placement",[
  ["Direct object pronouns","Me, te, lo/la, nos, os, los/las replace a direct object. Third-person forms generally agree with the object’s gender and number.",[["Veo la película. → La veo.","I see the film. → I see it."],["Leo los libros. → Los leo.","I read the books. → I read them."],["Os espero.","I’m waiting for you (plural informal)."]],"","ahust"],
  ["Indirect object pronouns","Me, te, le, nos, os, les normally indicate a recipient or other indirect object.",[["Le doy el libro.","I give him/her the book."],["Os escribo mañana.","I’ll write to you tomorrow (plural informal)."],["Les envié un mensaje.","I sent them a message."]],"Le and les do not distinguish gender.","10qsula"],
  ["Combining pronouns","The indirect object pronoun comes before the direct object pronoun. Le and les become se before lo, la, los or las.",[["Se lo doy.","I give it to him/her/them."],["Me la mandaron.","They sent it to me."],["Te los enseño.","I’ll show them to you."]],"The recipient can be clarified with a él, a ella, a ellos, etc.","k6s2qr"],
  ["Reflexive pronouns","Me, te, se, nos, os, se can indicate that the subject acts on itself or are required by a pronominal verb.",[["Me lavo.","I wash myself."],["Nos levantamos temprano.","We get up early."],["Os vais a casa.","You’re going home (plural informal)."]],"","i4c5rp"],
  ["Reciprocal pronouns","Nos, os and se can also describe people doing things to each other.",[["Nos conocemos desde hace años.","We’ve known each other for years."],["Se ayudan mucho.","They help each other a lot."]],"Context distinguishes reciprocal from reflexive meanings.","1xadxbv"],
  ["Before a finite verb","Object pronouns normally precede an ordinary conjugated verb.",[["Te quiero.","I love you."],["No lo entiendo.","I don’t understand it."],["Se lo conté.","I told him/her/them about it."]],"","oixzj5"],
  ["With an infinitive","With a standalone infinitive, attach the pronoun. In many verb + infinitive constructions, it can also precede the conjugated verb.",[["Quiero verlo. / Lo quiero ver.","I want to see it."],["Antes de irme.","Before I leave."],["Voy a decírtelo.","I’m going to tell you (it)."]],"","1roz9fd"],
  ["With a gerund","Attach pronouns to a gerund, or with a progressive construction place them before the conjugated auxiliary. Add accents where needed.",[["Estoy leyéndolo. / Lo estoy leyendo.","I’m reading it."],["Sigo buscándote.","I’m still looking for you."]],"","19qg9s1"],
  ["Affirmative commands","Attach object and reflexive pronouns to positive commands; add a written accent where required.",[["Dímelo.","Tell me (it)."],["Siéntate.","Sit down."],["Decidme.","Tell me (plural informal)."]],"","rmdyif"],
  ["Negative commands","Place object pronouns before the verb in a negative command.",[["No me lo digas.","Don’t tell me (it)."],["No os vayáis.","Don’t leave (plural informal)."],["No te preocupes.","Don’t worry."]],"","1y86vl0"],
  ["Gustar and similar verbs","The thing liked is the grammatical subject; the person experiencing the feeling is an indirect object.",[["Me gusta el café.","I like coffee."],["Me gustan los libros.","I like books."],["A ella le interesa la historia.","She’s interested in history."]],"Other similar verbs include encantar, importar, interesar and molestar.","rbpt4z"],
  ["Leísmo in Spain","Some speakers use le instead of lo for a masculine, singular human direct object. This particular use is accepted in standard Spanish.",[["Lo vi. / Le vi.","I saw him."],["La vi.","I saw her."],["Lo compré.","I bought it."]],"For a neutral learner model, use lo/la/los/las for direct objects and le/les for indirect objects. Not all uses of leísmo are standard.","h11kd0"],
  ["Stressed pronouns after prepositions","Use mí and ti after many prepositions; conmigo and contigo are special forms. Other forms include él, ella, nosotros/as, vosotros/as, ellos/as.",[["Es para mí.","It’s for me."],["Voy contigo.","I’m going with you."],["Habla con nosotros.","Talk to us."]],"","wsl2e1"]
 ]],
 ["prepositions","Verb + preposition","Depender de, pensar en, empezar a…",[
  ["Depender de","To depend on.",[["Depende de ti.","It depends on you."],["Depende del precio.","It depends on the price."]],"","14wj2hn"],
  ["Pensar en","To think about someone or something.",[["Pienso en ti.","I think about you."],["Estoy pensando en mudarme.","I’m thinking about moving."]],"Pensar de asks for an opinion: ¿Qué piensas de esto?","1t3k7u1"],
  ["Empezar a","To start doing something.",[["Empecé a trabajar.","I started working."],["Empieza a llover.","It’s starting to rain."]],"","j95hqq"],
  ["Acordarse de","To remember.",[["Me acuerdo de eso.","I remember that."],["Acuérdate de llamarme.","Remember to call me."]],"Recordar takes a direct object: Recuerdo eso.","zkg0j6"],
  ["Soñar con","To dream about or of.",[["Sueño con viajar.","I dream of travelling."],["Soñé contigo.","I dreamed about you."]],"","1q7l5sp"],
  ["Insistir en","To insist on.",[["Insisten en venir.","They insist on coming."],["Insistieron en que fuéramos.","They insisted that we go."]],"","uwtp2l"],
  ["Confiar en","To trust or have confidence in.",[["Confío en ti.","I trust you."],["Confiamos en que todo salga bien.","We trust that everything will go well."]],"","1hl4yj0"],
  ["Darse cuenta de","To realise or notice.",[["Me di cuenta del error.","I realised the mistake."],["Me di cuenta de que era tarde.","I realised it was late."]],"","1ke3g0r"],
  ["Tratar de","To try to do something; tratar de algo also means to be about a subject.",[["Trato de entenderlo.","I try to understand it."],["El libro trata de historia.","The book is about history."]],"","135ov9o"],
  ["Atreverse a","To dare to do something.",[["No me atrevo a preguntar.","I don’t dare to ask."],["Se atrevieron a saltar.","They dared to jump."]],"","1ytzxsh"],
  ["Aprender a","To learn how to do something.",[["Aprendí a conducir.","I learned to drive."],["Aprende a cocinar.","Learn to cook."]],"","15ca3lz"],
  ["Ayudar a","To help someone to do something.",[["¿Me ayudas a mover esto?","Will you help me move this?"],["Ayudé a Laura a estudiar.","I helped Laura study."]],"","11nr202"],
  ["Acostumbrarse a","To get used to a thing or action.",[["Me acostumbré al frío.","I got used to the cold."],["Me estoy acostumbrando a vivir aquí.","I’m getting used to living here."]],"","x06grf"],
  ["Prepararse para","To get ready for.",[["Me preparo para el examen.","I’m getting ready for the exam."],["Prepárate para salir.","Get ready to leave."]],"","1m06csk"],
  ["Preocuparse por","To worry about or care about.",[["No te preocupes por mí.","Don’t worry about me."],["Me preocupo por el futuro.","I worry about the future."]],"","orvrmf"],
  ["Quejarse de","To complain about.",[["Se quejan del ruido.","They complain about the noise."],["No te quejes de todo.","Don’t complain about everything."]],"","1f5jmp6"],
  ["Carecer de","To lack or be without.",[["Carecen de experiencia.","They lack experience."],["El edificio carece de ascensor.","The building has no lift."]],"","12j6knx"],
  ["Tener ganas de","To feel like doing something or want something.",[["Tengo ganas de salir.","I feel like going out."],["¿Tienes ganas de un café?","Do you fancy a coffee?"]],"","8ni07g"],
  ["Encargarse de","To take charge of or deal with.",[["Me encargo de las reservas.","I’ll take care of the bookings."],["¿Te encargas de llamar?","Can you take care of calling?"]],"","epaoyt"],
  ["Contar con","To count on or have available.",[["Puedes contar conmigo.","You can count on me."],["Contamos con dos horas.","We have two hours available."]],"","1vgvk6y"],
  ["Consistir en","To consist of or involve.",[["El trabajo consiste en escribir.","The job involves writing."],["¿En qué consiste?","What does it involve?"]],"","6e7lhm"],
  ["Participar en","To take part in.",[["Participaron en el concurso.","They took part in the competition."],["Participamos en una reunión.","We took part in a meeting."]],"","q7mgpx"],
  ["Asistir a","To attend an event, class or meeting.",[["Asisto a clase.","I attend class."],["Asistieron a la reunión.","They attended the meeting."]],"","1db6667"],
  ["Enamorarse de","To fall in love with.",[["Se enamoró de ella.","He fell in love with her."],["Me enamoré de la ciudad.","I fell in love with the city."]],"","9ugimt"],
  ["Pedir disculpas por","To apologise for.",[["Pido disculpas por el retraso.","I apologise for the delay."],["Pidieron disculpas por llegar tarde.","They apologised for arriving late."]],"","10rn4h8"],
  ["Optar por","To opt for or choose.",[["Opté por quedarme.","I chose to stay."],["Optaron por el tren.","They opted for the train."]],"","12aflxk"],
  ["Renunciar a","To give up or renounce.",[["Renunció al puesto.","She resigned from the position."],["No renuncies a tus sueños.","Don’t give up on your dreams."]],"","d70ax9"],
  ["Hablar de / con","Hablar de introduces the subject; hablar con introduces the person spoken with.",[["Hablamos de viajes.","We talk about travel."],["Hablé con Ana.","I spoke with Ana."]],"","adq1sv"]
 ]],
 ["connectors","Connectors & expressions","Contrast, cause, conversation",[
  ["Contrast","Introduce an opposing idea or qualification.",[["sin embargo","however","8ga1ks"],["no obstante","nevertheless","1bcacbi"],["en cambio","on the other hand","1mogpfy"],["aunque","although / even though","1ekw2k6"]],"Es caro; sin embargo, merece la pena. — It’s expensive; however, it’s worth it.","a2z79v"],
  ["Cause","Explain the reason for an action or situation.",[["porque","because","16iff99"],["ya que","since / because","owu0cn"],["puesto que","given that","wqucu2"],["debido a","due to","3og05y"]],"Me quedo en casa porque llueve. — I’m staying home because it’s raining.","vbnqgw"],
  ["Consequence","Connect a cause to an outcome.",[["así que","so","mhy44f"],["por eso","that’s why","twug28"],["por lo tanto","therefore","1mcmz6b"],["de modo que","so that / consequently","8ghffi"]],"Llegué tarde, así que perdí el tren. — I arrived late, so I missed the train.","14i1g22"],
  ["Addition","Add information or a related idea.",[["además","moreover / besides","1m27nqx"],["asimismo","likewise / also","sdoaas"],["también","also","1xwzjas"],["incluso","even","1x33otc"]],"","1lchqfd"],
  ["Examples and clarification","Introduce an example or explain something in other words.",[["por ejemplo","for example","1ho8zp7"],["es decir","that is / in other words","ax8vfe"],["o sea","I mean / in other words","128u47o"],["en otras palabras","in other words","h8cvg7"]],"","imxs7v"],
  ["Sequence","Organise a series of actions or arguments.",[["primero","first","18vsj07"],["luego","then","iui7k0"],["a continuación","next","19pv4rr"],["por último","finally / lastly","1nqmab6"]],"","ryxthk"],
  ["Condition","Introduce a condition or exception.",[["si","if","1w78fiy"],["a menos que","unless","1fmvjh"],["siempre que","provided that / whenever","18yl5n6"],["en caso de que","in the event that","1fvuj6x"]],"A menos que and en caso de que take the subjunctive. Si in standard conditional clauses does not take present subjunctive.","1ks2b1a"],
  ["Purpose","Explain the intended aim.",[["para","in order to / for","ebvxn7"],["a fin de","in order to","1soss82"],["para que","so that","1ctct8b"],["con el fin de","with the aim of","mlmie9"]],"Use para que + subjunctive to introduce a subordinate purpose clause.","4cofj5"],
  ["Summary and conclusion","Wrap up an explanation or opinion.",[["en resumen","in summary","4xbqke"],["en definitiva","ultimately","1e54z1f"],["en conclusión","in conclusion","9hewf1"],["al fin y al cabo","after all","17k8igh"]],"","so2l5l"],
  ["Opinion and nuance","Express an opinion, approximation or reservation.",[["en mi opinión","in my opinion","1sh474l"],["desde mi punto de vista","from my point of view","1t3zkay"],["por lo visto","apparently","mogazs"],["en principio","in principle / as things stand","1cieev2"]],"","1ddvzee"],
  ["Everyday conversation in Spain","Common informal expressions that manage conversation.",[["vale","OK","9su9q5"],["venga","come on / alright","gsbzkl"],["pues","well / then","ebkgaw"],["o sea","I mean / in other words","128u47o"]],"Meaning depends strongly on context and intonation.","jg4hax"],
  ["Reactions and agreement","Common short responses in everyday speech.",[["claro","of course","1icif4u"],["desde luego","certainly","o4js4v"],["qué va","no way / not at all","kse8lj"],["tal cual","exactly / just like that","86qx16"]],"","digu0i"],
  ["Informal intensifiers","Colloquial expressions heard in Spain.",[["en plan","like / in the manner of","11zsg3b"],["un montón","loads / a lot","98so2b"],["a tope","at full capacity / going all out","r8wjqy"],["qué guay","how cool","76i1od"]],"Use informal expressions with friends; choose more neutral language in formal contexts.","1thjfwa"],
  ["Time and frequency","Connect ideas by timing or frequency.",[["mientras tanto","meanwhile","o8owzo"],["de vez en cuando","from time to time","erimt1"],["a menudo","often","74scw4"],["en cuanto","as soon as","1bi6czj"]],"En cuanto introduces subjunctive for a future contingency: En cuanto llegue, te llamo.","ygkglr"],
  ["Polite requests and softeners","Useful expressions for everyday requests in Spain.",[["¿Te importa…?","Do you mind…?","1brq2rx"],["¿Te viene bien…?","Does … work for you?","dnuosg"],["si no te importa","if you don’t mind","1mfwz49"],["cuando puedas","when you can","1w11u3u"]],"","1mve3fm"]
 ]]
];

const REGULAR_RULES={
 default:'Remove -ar, -er or -ir and add the ending.',
 fut:'Keep the full infinitive and add the ending.',
 cond:'Keep the full infinitive and add the ending.',
 subra:'For these regular verbs, remove -ar, -er or -ir and add the ending. The nosotros ending has a written accent.',
 subse:'For these regular verbs, remove -ar, -er or -ir and add the ending. The nosotros ending has a written accent.',
 subf:'For these regular verbs, remove -ar, -er or -ir and add the ending. The nosotros ending has a written accent.',
 cmd:'Remove -ar, -er or -ir and add the ending. There is no yo command.',
 neg:'Use no before the present subjunctive. Remove -ar, -er or -ir and add the ending. There is no yo command.'
};

// Non-tense topics: [title, rule, examples, note, Spanish name].
const REGULAR_EXTRA=[
 ['Gerunds and participles','Regular -ar verbs form gerunds with -ando and participles with -ado. Regular -er and -ir verbs use -iendo and -ido.',[['hablando / comiendo / viviendo','speaking / eating / living'],['hablado / comido / vivido','spoken / eaten / lived']],'Participles after haber do not change with gender or number. Some verbs have irregular non-finite forms.','Gerundio y participio'],
 ['Compound and progressive forms','Conjugate haber + the past participle for perfect tenses, or estar + the gerund for actions in progress.',[['He hablado.','I have spoken.'],['Estoy comiendo.','I am eating.']],'See haber and estar in the verb library for their conjugations. These compound forms are not part of the flashcard set.','Tiempos compuestos y progresivos']
];

const GRAMMAR_GROUPS=[
 {id:'connectors',name:'Connectors & expressions',sections:['connectors']},
 {id:'words',name:'Word formation',sections:['patterns','affixes']},
 {id:'usage',name:'Grammar & usage',sections:['grammar','constructions','pronouns','prepositions']}
];

// Fill-in prompts keyed by section and permanent topic ID.
const USAGE_CLOZE={
 "grammar:nksxnx": [
  "I’m from Madrid.",
  "___ de Madrid.",
  "Soy de Madrid."
 ],
 "grammar:57owgl": [
  "I did it for your sake.",
  "Lo hice ___ ti.",
  "Lo hice por ti."
 ],
 "grammar:1sbpda7": [
  "It’s very easy.",
  "Es ___ fácil.",
  "Es muy fácil."
 ],
 "grammar:1um2jn0": [
  "I know how to swim.",
  "___ nadar.",
  "Sé nadar."
 ],
 "grammar:1e88h2q": [
  "I order a coffee.",
  "___ un café.",
  "Pido un café."
 ],
 "grammar:ngycmx": [
  "There’s a pharmacy here.",
  "___ una farmacia aquí.",
  "Hay una farmacia aquí."
 ],
 "grammar:7pdm9k": [
  "Take this home.",
  "___ esto a casa.",
  "Lleva esto a casa."
 ],
 "grammar:5ynzs5": [
  "It’s expensive, but good.",
  "Es caro, ___ bueno.",
  "Es caro, pero bueno."
 ],
 "grammar:17d9m62": [
  "What is this?",
  "¿___ es esto?",
  "¿Qué es esto?"
 ],
 "grammar:1re4f0p": [
  "He’s as tall as I am.",
  "Es ___ alto como yo.",
  "Es tan alto como yo."
 ],
 "grammar:7wy29l": [
  "I like coffee. — Me too.",
  "Me gusta el café. — A mí ___.",
  "Me gusta el café. — A mí también."
 ],
 "grammar:7im96r": [
  "They haven’t arrived yet.",
  "___ no han llegado.",
  "Aún no han llegado."
 ],
 "grammar:1x4m9af": [
  "Why are you leaving?",
  "¿___ te vas?",
  "¿Por qué te vas?"
 ],
 "grammar:8c3vl3": [
  "I’ve lived here since 2020.",
  "Vivo aquí ___ 2020.",
  "Vivo aquí desde 2020."
 ],
 "grammar:1ty0t9z": [
  "I eat before leaving.",
  "Como ___ salir.",
  "Como antes de salir."
 ],
 "grammar:4i0iea": [
  "I see Marta.",
  "Veo ___ Marta.",
  "Veo a Marta."
 ],
 "grammar:wbiyvl": [
  "There’s enough time.",
  "Hay ___ tiempo.",
  "Hay bastante tiempo."
 ],
 "constructions:xvrgry": [
  "I’ve just arrived.",
  "___ llegar.",
  "Acabo de llegar."
 ],
 "constructions:1it5t9i": [
  "They called again.",
  "___ llamar.",
  "Volvieron a llamar."
 ],
 "constructions:1n87so0": [
  "I usually get up early.",
  "___ madrugar.",
  "Suelo madrugar."
 ],
 "constructions:y2rsr0": [
  "I’ve stopped smoking.",
  "___ fumar.",
  "He dejado de fumar."
 ],
 "constructions:qvdhe3": [
  "I’ve been studying Spanish for two years.",
  "___ dos años estudiando español.",
  "Llevo dos años estudiando español."
 ],
 "constructions:wwlbt0": [
  "I have to work.",
  "___ trabajar.",
  "Tengo que trabajar."
 ],
 "constructions:1of0umy": [
  "You need to book.",
  "___ reservar.",
  "Hay que reservar."
 ],
 "constructions:4yuhya": [
  "I’m about to leave.",
  "___ salir.",
  "Estoy a punto de salir."
 ],
 "constructions:fp51q5": [
  "I’m going to study.",
  "___ estudiar.",
  "Voy a estudiar."
 ],
 "constructions:1r2kv2e": [
  "It started snowing.",
  "___ nevar.",
  "Empezó a nevar."
 ],
 "constructions:1ag2ojc": [
  "They started crying.",
  "___ llorar.",
  "Se pusieron a llorar."
 ],
 "constructions:t51bgy": [
  "I’m still learning.",
  "___ aprendiendo.",
  "Sigo aprendiendo."
 ],
 "constructions:v4yg00": [
  "I’ve finished eating.",
  "___ comer.",
  "He terminado de comer."
 ],
 "constructions:ni0vf6": [
  "We agreed to meet tomorrow.",
  "___ vernos mañana.",
  "Quedamos en vernos mañana."
 ],
 "constructions:qcs85": [
  "Dinner is still to be made.",
  "La cena ___ hacer.",
  "La cena está por hacer."
 ],
 "constructions:3wryuu": [
  "I’m gradually understanding better.",
  "___ entendiendo mejor.",
  "Voy entendiendo mejor."
 ],
 "constructions:15i42n3": [
  "I’ve been saying the same thing for months.",
  "___ lo mismo desde hace meses.",
  "Vengo diciendo lo mismo desde hace meses."
 ],
 "constructions:xu0kh0": [
  "I didn’t manage to see it.",
  "___ verlo.",
  "No llegué a verlo."
 ],
 "pronouns:ahust": [
  "I see the film. → I see it.",
  "Veo la película. → ___ veo.",
  "Veo la película. → La veo."
 ],
 "pronouns:10qsula": [
  "I give him/her the book.",
  "___ doy el libro.",
  "Le doy el libro."
 ],
 "pronouns:k6s2qr": [
  "I give it to him/her/them.",
  "___ doy.",
  "Se lo doy."
 ],
 "pronouns:i4c5rp": [
  "I wash myself.",
  "___ lavo.",
  "Me lavo."
 ],
 "pronouns:1xadxbv": [
  "We’ve known each other for years.",
  "___ conocemos desde hace años.",
  "Nos conocemos desde hace años."
 ],
 "pronouns:oixzj5": [
  "I love you.",
  "___ quiero.",
  "Te quiero."
 ],
 "pronouns:1roz9fd": [
  "I want to see it.",
  "Quiero ___.",
  "Quiero verlo. / Lo quiero ver."
 ],
 "pronouns:19qg9s1": [
  "I’m reading it.",
  "Estoy ___.",
  "Estoy leyéndolo. / Lo estoy leyendo."
 ],
 "pronouns:rmdyif": [
  "Tell me (it).",
  "Di + me + lo → ___",
  "Dímelo."
 ],
 "pronouns:1y86vl0": [
  "Don’t tell me (it).",
  "No ___ digas.",
  "No me lo digas."
 ],
 "pronouns:rbpt4z": [
  "I like coffee.",
  "___ el café.",
  "Me gusta el café."
 ],
 "pronouns:h11kd0": [
  "I saw him.",
  "___ vi.",
  "Lo vi. / Le vi."
 ],
 "pronouns:wsl2e1": [
  "It’s for me.",
  "Es para ___.",
  "Es para mí."
 ],
 "prepositions:14wj2hn": [
  "It depends on you.",
  "Depende ___ ti.",
  "Depende de ti."
 ],
 "prepositions:1t3k7u1": [
  "I think about you.",
  "Pienso ___ ti.",
  "Pienso en ti."
 ],
 "prepositions:j95hqq": [
  "I started working.",
  "Empecé ___ trabajar.",
  "Empecé a trabajar."
 ],
 "prepositions:zkg0j6": [
  "I remember that.",
  "Me acuerdo ___ eso.",
  "Me acuerdo de eso."
 ],
 "prepositions:1q7l5sp": [
  "I dream of travelling.",
  "Sueño ___ viajar.",
  "Sueño con viajar."
 ],
 "prepositions:uwtp2l": [
  "They insist on coming.",
  "Insisten ___ venir.",
  "Insisten en venir."
 ],
 "prepositions:1hl4yj0": [
  "I trust you.",
  "Confío ___ ti.",
  "Confío en ti."
 ],
 "prepositions:1ke3g0r": [
  "I realised the mistake.",
  "Me di cuenta ___ error.",
  "Me di cuenta del error."
 ],
 "prepositions:135ov9o": [
  "I try to understand it.",
  "Trato ___ entenderlo.",
  "Trato de entenderlo."
 ],
 "prepositions:1ytzxsh": [
  "I don’t dare to ask.",
  "No me atrevo ___ preguntar.",
  "No me atrevo a preguntar."
 ],
 "prepositions:15ca3lz": [
  "I learned to drive.",
  "Aprendí ___ conducir.",
  "Aprendí a conducir."
 ],
 "prepositions:11nr202": [
  "Will you help me move this?",
  "¿Me ayudas ___ mover esto?",
  "¿Me ayudas a mover esto?"
 ],
 "prepositions:x06grf": [
  "I got used to the cold.",
  "Me acostumbré ___ frío.",
  "Me acostumbré al frío."
 ],
 "prepositions:1m06csk": [
  "I’m getting ready for the exam.",
  "Me preparo ___ el examen.",
  "Me preparo para el examen."
 ],
 "prepositions:orvrmf": [
  "Don’t worry about me.",
  "No te preocupes ___ mí.",
  "No te preocupes por mí."
 ],
 "prepositions:1f5jmp6": [
  "They complain about the noise.",
  "Se quejan ___ ruido.",
  "Se quejan del ruido."
 ],
 "prepositions:12j6knx": [
  "They lack experience.",
  "Carecen ___ experiencia.",
  "Carecen de experiencia."
 ],
 "prepositions:8ni07g": [
  "I feel like going out.",
  "Tengo ganas ___ salir.",
  "Tengo ganas de salir."
 ],
 "prepositions:epaoyt": [
  "I’ll take care of the bookings.",
  "Me encargo ___ las reservas.",
  "Me encargo de las reservas."
 ],
 "prepositions:1vgvk6y": [
  "You can count on me.",
  "Puedes contar ___.",
  "Puedes contar conmigo."
 ],
 "prepositions:6e7lhm": [
  "The job involves writing.",
  "El trabajo consiste ___ escribir.",
  "El trabajo consiste en escribir."
 ],
 "prepositions:q7mgpx": [
  "They took part in the competition.",
  "Participaron ___ el concurso.",
  "Participaron en el concurso."
 ],
 "prepositions:1db6667": [
  "I attend class.",
  "Asisto ___ clase.",
  "Asisto a clase."
 ],
 "prepositions:9ugimt": [
  "He fell in love with her.",
  "Se enamoró ___ ella.",
  "Se enamoró de ella."
 ],
 "prepositions:10rn4h8": [
  "I apologise for the delay.",
  "Pido disculpas ___ el retraso.",
  "Pido disculpas por el retraso."
 ],
 "prepositions:12aflxk": [
  "I chose to stay.",
  "Opté ___ quedarme.",
  "Opté por quedarme."
 ],
 "prepositions:d70ax9": [
  "She resigned from the position.",
  "Renunció ___ puesto.",
  "Renunció al puesto."
 ],
 "prepositions:adq1sv": [
  "We talk about travel.",
  "Hablamos ___ viajes.",
  "Hablamos de viajes."
 ]
};

const TOUR=[
 ['Practise your way','Tap to reveal, then rate your recall. Tap the study set name to switch between conjugation, grammar, vocabulary and your own decks.','Practice screen with the study set selector, a revealed conjugation card and recall ratings.'],
 ['Look up any word','Search verbs and vocabulary in either language. Tap a verb to see its forms. The card’s book icon opens its exact tense.','Search results with matching verbs and their meanings.'],
 ['Learn with reference','Explore regular endings, word patterns, grammar and connectors. Practise grammar from the study selector.','Reference screen with category icons and grammar topics.'],
 ['Make it yours','Choose your colours, startup set and daily goal. History shows your progress by level and theme. Back it up in Settings.','Settings with the startup set and daily goal.']
];
