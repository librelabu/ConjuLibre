// SPDX-License-Identifier: GPL-3.0-only
// English tense labels, reference, grammar exercises and tour copy.
const T=[['pres','Present','Presente','Indicative'],['pret','Preterite','Pretérito perfecto simple','Indicative'],['impf','Imperfect','Pretérito imperfecto','Indicative'],['fut','Future','Futuro simple','Indicative'],['cond','Conditional','Condicional simple','Indicative'],['perf','Present perfect','Pretérito perfecto compuesto','Indicative'],['plup','Pluperfect','Pretérito pluscuamperfecto','Indicative'],['ant','Past anterior','Pretérito anterior','Indicative'],['futp','Future perfect','Futuro compuesto','Indicative'],['condp','Conditional perfect','Condicional compuesto','Indicative'],['sub','Present subjunctive','Presente de subjuntivo','Subjunctive'],['subra','Imperfect subjunctive (-ra)','Pretérito imperfecto (-ra)','Subjunctive'],['subse','Imperfect subjunctive (-se)','Pretérito imperfecto (-se)','Subjunctive'],['subf','Future subjunctive','Futuro simple de subjuntivo','Subjunctive'],['subp','Perfect subjunctive','Pretérito perfecto de subjuntivo','Subjunctive'],['subpra','Pluperfect subjunctive (-ra)','Pluscuamperfecto (-ra)','Subjunctive'],['subpse','Pluperfect subjunctive (-se)','Pluscuamperfecto (-se)','Subjunctive'],['subfp','Future perfect subjunctive','Futuro compuesto de subjuntivo','Subjunctive'],['cmd','Affirmative imperative','Imperativo afirmativo','Imperative'],['neg','Negative imperative','Imperativo negativo','Imperative']];
const NOTES={"pres":["For current states, habits and general facts; also some scheduled future events.","Trabajo en Madrid.","I work in Madrid."],"pret":["For completed past actions in a finished time period.","Ayer compré un libro.","Yesterday I bought a book."],"impf":["For past habits, background descriptions and ongoing past situations without a stated endpoint.","De niño jugaba en el parque.","As a child, I used to play in the park."],"fut":["For future events, predictions and conjectures about the present.","Mañana llegaré temprano.","Tomorrow I will arrive early."],"cond":["For hypothetical outcomes, polite requests and future events viewed from the past.","Viajaría más si tuviera tiempo.","I would travel more if I had time."],"sub":["After expressions of wishes, doubt, emotion, necessity and certain conjunctions; also for future time clauses.","Espero que vengas mañana.","I hope you come tomorrow."],"subra":["For past-dependent wishes or doubts, and hypothetical or contrary-to-fact conditions.","Si tuviera tiempo, viajaría más.","If I had time, I would travel more."],"subse":["An alternative to the -ra imperfect subjunctive in most subjunctive contexts.","Me pidió que fuese temprano.","They asked me to go early."],"subf":["Rare in modern Spanish; used mainly in old texts, fixed expressions and legal language for future contingencies.","Sea lo que fuere.","Whatever it may be."],"cmd":["For positive orders, instructions and invitations. Object pronouns attach to affirmative commands.","¡Abrid la ventana!","Open the window! (plural, informal)"],"neg":["For telling someone not to do something. Uses no + present subjunctive; object pronouns go before the verb.","No habléis tan alto.","Don’t speak so loudly. (plural, informal)"],"perf":["For completed events connected to the present. In much of Spain it is common with hoy or esta semana.","Hoy he comido tarde.","I’ve eaten late today."],"plup":["For actions completed before another past event.","Ya había salido cuando llamaste.","I had already left when you called."],"ant":["Rare and literary; for actions completed immediately before another past event.","Cuando hubo terminado, salió.","When he had finished, he left."],"futp":["For actions expected to be complete by a future point, or conjectures about the past.","Para las ocho habré terminado.","By eight I will have finished."],"condp":["For hypothetical past outcomes, unfulfilled possibilities or reported conjecture.","Habría ido si hubiera podido.","I would have gone if I had been able to."],"subp":["For completed events expressed with a present or future subjunctive trigger.","Me alegra que hayas venido.","I’m glad you have come."],"subpra":["For earlier past actions in subjunctive contexts, or unreal past conditions.","Si hubiera estudiado, habría aprobado.","If I had studied, I would have passed."],"subpse":["Alternative -se form of the pluperfect subjunctive, usually interchangeable with -ra in subordinate clauses.","Ojalá hubieses venido.","I wish you had come."],"subfp":["Very rare today; mainly historical or legal, for a completed future contingency.","Quien hubiere incumplido el contrato responderá por ello.","Whoever has breached the contract will be liable for it."],"ger":["The -ando / -iendo form (sometimes irregular). Use with estar for ongoing actions, or to describe how an action is done.","Estoy trabajando.","I am working."],"part":["The -ado / -ido form (sometimes irregular). Use with haber for perfect tenses; it stays unchanged after haber. As an adjective it can agree in gender and number.","He tenido suerte.","I have been lucky."],"inf":["The dictionary form ending in -ar, -er or -ir. Use after modal verbs and many prepositions.","Quiero aprender español.","I want to learn Spanish."],"prog":["Estar + gerund describes an action in progress at the time indicated by estar. Change estar to change the tense; the gerund stays the same.","Estoy trabajando. / Estaba trabajando.","I am working. / I was working."]};

const REFERENCE_DATA=[["patterns","Word patterns","English endings → Spanish endings",[["-ly → -mente","Many adverbs of manner use -mente, added to the feminine singular adjective when it has a feminine form.",[["normalmente","normally"],["rápidamente","rapidly"],["fácilmente","easily"],["cuidadosamente","carefully"]],"The adjective retains its written accent if it has one. Not every English adverb in -ly maps this way: early is temprano, for example."],["-tion → -ción","A common correspondence in related nouns of Latin origin.",[["información","information"],["educación","education"],["organización","organisation"],["comunicación","communication"]],"Some corresponding nouns use -sión, such as decisión; others change more substantially."],["-sion → -sión","Many related abstract nouns retain this ending.",[["decisión","decision"],["conclusión","conclusion"],["expresión","expression"]],"Check the spelling and accent."],["-ity → -idad","Many related abstract nouns use -idad.",[["actividad","activity"],["realidad","reality"],["diversidad","diversity"],["posibilidad","possibility"]],"Some change stems or use other endings, such as dificultad (difficulty)."],["-ous → -oso / -osa","A frequent pattern in related adjectives. The Spanish adjective agrees with the noun.",[["curioso / curiosa","curious"],["famoso / famosa","famous"],["generoso / generosa","generous"],["nervioso / nerviosa","nervous"]],"Not all -ous adjectives follow this pattern: dangerous is peligroso but serious is serio."],["-ism → -ismo","Many movements, systems and abstract concepts share this ending.",[["turismo","tourism"],["capitalismo","capitalism"],["optimismo","optimism"],["realismo","realism"]],""],["-ist → -ista","Many people associated with a profession, movement or activity use -ista.",[["artista","artist"],["periodista","journalist"],["ciclista","cyclist"],["especialista","specialist"]],"Usually the same form for masculine and feminine: el artista / la artista."],["-ize / -ise → -izar","Many related verbs end in -izar.",[["modernizar","modernise"],["organizar","organise"],["realizar","carry out"],["especializar","specialise"]],"Realizar does not normally mean “realise” as in become aware; use darse cuenta de."],["-ance / -ence → -ancia / -encia","Common correspondences among related nouns.",[["importancia","importance"],["distancia","distance"],["independencia","independence"],["experiencia","experience"]],"These are patterns, not automatic translation rules."],["-ic → -ico / -ica","Many related adjectives use -ico or -ica and may need a written accent.",[["histórico / histórica","historic"],["económico / económica","economic"],["científico / científica","scientific"],["mágico / mágica","magical"]],""],["-able / -ible → -able / -ible","Some adjectives share the same spelling and express possibility or suitability.",[["aceptable","acceptable"],["visible","visible"],["comprensible","comprehensible"],["responsable","responsible"]],"English words ending in -able do not all have a Spanish cognate."],["-al → -al","Many related adjectives are spelled similarly.",[["natural","natural"],["personal","personal"],["cultural","cultural"],["normal","normal"]],"Usually no gender change: una situación normal / un día normal."],["-ment → -mento / -miento","Some related nouns of result or process have these endings.",[["documento","document"],["argumento","argument"],["movimiento","movement"],["tratamiento","treatment"]],"Many English -ment words instead use other endings, e.g. development = desarrollo."],["-ive → -ivo / -iva","A common relationship in adjectives.",[["activo / activa","active"],["positivo / positiva","positive"],["creativo / creativa","creative"],["efectivo / efectiva","effective"]],""]]],["affixes","Prefixes & suffixes","Recognise how words change meaning",[["des-","Often reverses an action or expresses its absence.",[["desconectar","to disconnect"],["deshacer","to undo"],["desconocido","unknown"]],""],["re-","Often means again, or strengthens the meaning.",[["rehacer","to redo"],["releer","to reread"],["reutilizar","to reuse"]],""],["pre- / pos(t)-","Refer to before or after an event, stage or period.",[["precalentar","to preheat"],["preoperatorio","preoperative"],["posguerra","postwar period"]],""],["in- / im- / i-","Often expresses negation; spelling changes depending on the following sound.",[["incapaz","incapable"],["imposible","impossible"],["ilegal","illegal"],["irregular","irregular"]],"Not every word beginning with in- is negative."],["anti- / contra-","Expresses opposition or protection against something.",[["antivirus","antivirus"],["antirrobo","anti-theft"],["contraataque","counterattack"]],""],["sub- / super-","Often indicate below or above, or lower/higher degree.",[["submarino","submarine"],["subestimar","underestimate"],["supermercado","supermarket"],["superpoblación","overpopulation"]],""],["inter- / intra-","Inter- means between; intra- means within.",[["internacional","international"],["intercambiar","to exchange"],["intramuscular","intramuscular"]],""],["-ito / -ita","Often adds smallness or affection; meaning depends on context.",[["casita","little house"],["perrito","little dog"],["momentito","just a little moment"]],"Variants include -cito and -cita, as in cafecito. Diminutives can also soften requests."],["-azo / -aza","Can suggest largeness, intensity or a blow.",[["golpazo","a hard blow"],["cochazo","a great or impressive car"],["puertazo","a door slam"]],""],["-ísimo / -ísima","Strengthens an adjective to mean very or extremely.",[["buenísimo","extremely good"],["rapidísimo","very fast"],["carísima","extremely expensive"]],"Some stems change: rico → riquísimo."],["-ería","Often names a shop, establishment, activity or collection.",[["panadería","bakery"],["librería","bookshop"],["peluquería","hair salon"]],"Librería is a bookshop; biblioteca is a library."],["-dor / -dora","Often describes a person, device or thing performing an action.",[["trabajador / trabajadora","worker"],["secador","dryer"],["aspiradora","vacuum cleaner"]],""],["-ero / -era","Often indicates a profession, container, maker or relation.",[["panadero / panadera","baker"],["cartero / cartera","postal worker"],["salero","salt shaker"]],""],["-dad / -tad","Turns some adjectives into abstract nouns.",[["felicidad","happiness"],["libertad","freedom"],["igualdad","equality"]],""],["-eza","Forms some abstract nouns that describe a quality.",[["belleza","beauty"],["tristeza","sadness"],["pobreza","poverty"]],""],["-miento / -ción","Common endings forming nouns of action, process or result.",[["crecimiento","growth"],["conocimiento","knowledge"],["preparación","preparation"]],""],["-al / -ar","May indicate relation or belonging.",[["musical","musical"],["familiar","family-related; familiar"],["escolar","school-related"]],""]]],["grammar","Grammar comparisons","Ser/estar, por/para, muy/mucho",[["Ser vs. estar","Ser identifies or characterises; estar often describes states and location.",[["Soy de Madrid.","I’m from Madrid."],["Estoy en Madrid.","I’m in Madrid."],["Es listo.","He’s clever."],["Está listo.","He’s ready."]],"There are idiomatic exceptions. Permanent versus temporary is not a reliable rule on its own. Events use ser for their location: La fiesta es en mi casa."],["Por vs. para","Por often expresses cause, route, means or exchange; para often expresses purpose, recipient, destination or deadline.",[["Lo hice por ti.","I did it for your sake."],["Es para ti.","It’s for you."],["Paseamos por el parque.","We walked through the park."],["Es para mañana.","It’s for tomorrow."]],""],["Muy vs. mucho","Muy modifies adjectives and most adverbs. Mucho modifies verbs and, as a determiner, agrees with nouns.",[["Es muy fácil.","It’s very easy."],["Trabajo mucho.","I work a lot."],["Tengo mucha suerte.","I’m very lucky."]],"With comparatives use mucho: mucho mejor, not muy mejor."],["Saber vs. conocer","Saber is knowing a fact or how to do something; conocer is being familiar with a person, place or thing.",[["Sé nadar.","I know how to swim."],["Sé dónde vive.","I know where they live."],["Conozco Barcelona.","I know Barcelona."]],""],["Pedir vs. preguntar","Pedir requests something; preguntar asks a question.",[["Pido un café.","I order a coffee."],["Pregunto la hora.","I ask the time."],["Me pidió ayuda.","They asked me for help."]],""],["Hay vs. estar","Hay introduces the existence of something and is impersonal. Estar places an identifiable person or thing.",[["Hay una farmacia aquí.","There’s a pharmacy here."],["La farmacia está aquí.","The pharmacy is here."],["Hay dos opciones.","There are two options."]],""],["Llevar vs. traer","Llevar commonly indicates taking something away or to another place. Traer indicates bringing something towards a reference point, often the speaker.",[["Lleva esto a casa.","Take this home."],["¿Me traes agua?","Can you bring me water?"]],"Llevar also has meanings such as wearing, carrying, and duration."],["Pero vs. sino","Pero contrasts two ideas. Sino corrects or replaces something previously negated.",[["Es caro, pero bueno.","It’s expensive, but good."],["No quiero té, sino café.","I don’t want tea, but coffee."],["No vino, sino que llamó.","They didn’t come; instead, they called."]],""],["Qué vs. cuál","Qué commonly asks for a definition or identifies a thing before a noun. Cuál commonly selects or identifies from alternatives.",[["¿Qué es esto?","What is this?"],["¿Qué libro quieres?","Which book do you want?"],["¿Cuál prefieres?","Which one do you prefer?"],["¿Cuál es tu nombre?","What’s your name?"]],"In Spain, qué + noun is usual for a choice; cuál is often used without a following noun."],["Tan vs. tanto","Tan modifies adjectives or adverbs in comparisons or emphasis. Tanto can modify verbs or agree with nouns.",[["Es tan alto como yo.","He’s as tall as I am."],["No hables tanto.","Don’t talk so much."],["Tengo tantos libros como tú.","I have as many books as you."]],""],["También vs. tampoco","También agrees with an affirmative statement; tampoco agrees with a negative one.",[["Me gusta el café. — A mí también.","I like coffee. — Me too."],["No me gusta. — A mí tampoco.","I don’t like it. — Me neither."]],""],["Aún vs. aun","Aún with an accent usually means still/yet; aun without an accent means even or even though.",[["Aún no ha llegado.","They haven’t arrived yet."],["Aun así, fui.","Even so, I went."]],""],["Porque / por qué / porqué","Porque gives a reason. Por qué asks why. El porqué is the noun meaning reason.",[["¿Por qué te vas?","Why are you leaving?"],["Porque es tarde.","Because it’s late."],["No entiendo el porqué.","I don’t understand the reason."]],""],["Desde vs. desde hace","Desde names a starting point. Desde hace expresses how much time has elapsed.",[["Vivo aquí desde 2020.","I’ve lived here since 2020."],["Vivo aquí desde hace dos años.","I’ve lived here for two years."]],""],["Antes de vs. antes de que","Use antes de + infinitive for an action with an understood subject; antes de que normally introduces a subordinate clause in the subjunctive.",[["Como antes de salir.","I eat before leaving."],["Dímelo antes de que te vayas.","Tell me before you go."]],""],["Personal a","Use a before many definite human direct objects, and often personified animals.",[["Veo a Marta.","I see Marta."],["Busco a mi hermano.","I’m looking for my brother."],["Veo la casa.","I see the house."]],""],["Bastante vs. demasiado","Bastante often means enough or quite a lot; demasiado means more than is appropriate.",[["Hay bastante tiempo.","There’s enough time."],["Es bastante fácil.","It’s quite easy."],["Es demasiado caro.","It’s too expensive."]],""]]],["constructions","Verb constructions","Acabar de, soler, volver a…",[["Acabar de + infinitive","An action that has just happened. Change acabar to shift the time perspective.",[["Acabo de llegar.","I’ve just arrived."],["Acababa de salir.","I had just left."]],""],["Volver a + infinitive","Doing something again.",[["Volvió a llamar.","They called again."],["Voy a volver a intentarlo.","I’m going to try again."]],""],["Soler + infinitive","An action that someone usually or habitually does.",[["Suelo madrugar.","I usually get up early."],["Solíamos salir los viernes.","We used to go out on Fridays."]],""],["Dejar de + infinitive","Stopping or ceasing an action.",[["He dejado de fumar.","I’ve stopped smoking."],["Deja de gritar.","Stop shouting."]],""],["Llevar + time + gerund","How long an action has been going on.",[["Llevo dos años estudiando español.","I’ve been studying Spanish for two years."],["Llevamos una hora esperando.","We’ve been waiting for an hour."]],""],["Tener que + infinitive","A personal obligation or necessity.",[["Tengo que trabajar.","I have to work."],["Tenemos que irnos.","We have to leave."]],""],["Hay que + infinitive","An impersonal obligation: one must or it is necessary to.",[["Hay que reservar.","You need to book."],["Hay que tener paciencia.","One must be patient."]],""],["Estar a punto de + infinitive","An event is just about to happen.",[["Estoy a punto de salir.","I’m about to leave."],["Estaba a punto de llover.","It was about to rain."]],""],["Ir a + infinitive","Plans, intentions or an anticipated future.",[["Voy a estudiar.","I’m going to study."],["¿Qué vas a hacer?","What are you going to do?"]],""],["Empezar / comenzar a + infinitive","The beginning of an action.",[["Empezó a nevar.","It started snowing."],["Comienzo a entenderlo.","I’m starting to understand it."]],""],["Ponerse a + infinitive","Starting to do something, often suddenly or actively.",[["Se puso a llorar.","They started crying."],["Me puse a estudiar.","I got down to studying."]],""],["Seguir / continuar + gerund","An ongoing or continued action.",[["Sigo aprendiendo.","I’m still learning."],["Seguimos esperando.","We’re still waiting."]],""],["Terminar de + infinitive","Completing an action.",[["He terminado de comer.","I’ve finished eating."],["Termina de escribirlo.","Finish writing it."]],""],["Quedar en + infinitive","Agreeing to do something.",[["Quedamos en vernos mañana.","We agreed to meet tomorrow."],["Quedó en llamarme.","They agreed to call me."]],""],["Estar por + infinitive","Something is still to be done, or someone is inclined to do it depending on context.",[["La cena está por hacer.","Dinner is still to be made."],["Estoy por llamarle.","I’m thinking of calling them."]],""],["Ir + gerund","An action progresses gradually.",[["Voy entendiendo mejor.","I’m gradually understanding better."],["La situación va mejorando.","Things are gradually improving."]],""],["Venir + gerund","An action has been developing or repeating from an earlier time to a reference point.",[["Vengo diciendo lo mismo desde hace meses.","I’ve been saying the same thing for months."]],""],["No llegar a + infinitive","Not managing to complete or reach an action.",[["No llegué a verlo.","I didn’t manage to see it."],["No llegó a terminarlo.","They didn’t get as far as finishing it."]],""]]],["pronouns","Pronouns","Direct, indirect, reflexive & placement",[["Direct object pronouns","Me, te, lo/la, nos, os, los/las replace a direct object. Third-person forms generally agree with the object’s gender and number.",[["Veo la película. → La veo.","I see the film. → I see it."],["Leo los libros. → Los leo.","I read the books. → I read them."],["Os espero.","I’m waiting for you (plural informal)."]],""],["Indirect object pronouns","Me, te, le, nos, os, les normally indicate a recipient or other indirect object.",[["Le doy el libro.","I give them the book."],["Os escribo mañana.","I’ll write to you tomorrow (plural informal)."],["Les envié un mensaje.","I sent them a message."]],"Le and les do not distinguish gender."],["Combining pronouns","The indirect object pronoun comes before the direct object pronoun. Le and les become se before lo, la, los or las.",[["Se lo doy.","I give it to them."],["Me la mandó.","They sent it to me."],["Te los enseño.","I’ll show them to you."]],"The recipient can be clarified with a él, a ella, a ellos, etc."],["Reflexive pronouns","Me, te, se, nos, os, se can indicate that the subject acts on itself or are required by a pronominal verb.",[["Me lavo.","I wash myself."],["Nos levantamos temprano.","We get up early."],["Os vais a casa.","You’re going home (plural informal)."]],""],["Reciprocal pronouns","Nos, os and se can also describe people doing things to each other.",[["Nos conocemos desde hace años.","We’ve known each other for years."],["Se ayudan mucho.","They help each other a lot."]],"Context distinguishes reciprocal from reflexive meanings."],["Before a finite verb","Object pronouns normally precede an ordinary conjugated verb.",[["Te quiero.","I love you."],["No lo entiendo.","I don’t understand it."],["Se lo conté.","I told them about it."]],""],["With an infinitive","With a standalone infinitive, attach the pronoun. In many verb + infinitive constructions, it can also precede the conjugated verb.",[["Quiero verlo. / Lo quiero ver.","I want to see it."],["Antes de irme.","Before I leave."],["Voy a decírtelo.","I’m going to tell you."]],""],["With a gerund","Attach pronouns to a gerund, or with a progressive construction place them before the conjugated auxiliary. Add accents where needed.",[["Estoy leyéndolo. / Lo estoy leyendo.","I’m reading it."],["Sigo buscándote.","I’m still looking for you."]],""],["Affirmative commands","Attach object and reflexive pronouns to positive commands; add a written accent where required.",[["Dímelo.","Tell me."],["Siéntate.","Sit down."],["Decidme.","Tell me (plural informal)."]],""],["Negative commands","Place object pronouns before the verb in a negative command.",[["No me lo digas.","Don’t tell me."],["No os vayáis.","Don’t leave (plural informal)."],["No te preocupes.","Don’t worry."]],""],["Gustar and similar verbs","The thing liked is the grammatical subject; the person experiencing the feeling is an indirect object.",[["Me gusta el café.","I like coffee."],["Me gustan los libros.","I like books."],["A ella le interesa la historia.","She’s interested in history."]],"Other similar verbs include encantar, importar, interesar and molestar."],["Leísmo in Spain","Some speakers use le instead of lo for a masculine, singular human direct object. This particular use is accepted in standard Spanish.",[["Lo vi. / Le vi.","I saw him."],["La vi.","I saw her."],["Lo compré.","I bought it."]],"For a neutral learner model, use lo/la/los/las for direct objects and le/les for indirect objects. Not all uses of leísmo are standard."],["Stressed pronouns after prepositions","Use mí and ti after many prepositions; conmigo and contigo are special forms. Other forms include él, ella, nosotros/as, vosotros/as, ellos/as.",[["Es para mí.","It’s for me."],["Voy contigo.","I’m going with you."],["Habla con nosotros.","Talk to us."]],""]]],["prepositions","Verb + preposition","Depender de, pensar en, empezar a…",[["Depender de","To depend on.",[["Depende de ti.","It depends on you."],["Depende del precio.","It depends on the price."]],""],["Pensar en","To think about someone or something.",[["Pienso en ti.","I think about you."],["Estoy pensando en mudarme.","I’m thinking about moving."]],"Pensar de asks for an opinion: ¿Qué piensas de esto?"],["Empezar a","To start doing something.",[["Empecé a trabajar.","I started working."],["Empieza a llover.","It’s starting to rain."]],""],["Acordarse de","To remember.",[["Me acuerdo de eso.","I remember that."],["Acuérdate de llamarme.","Remember to call me."]],"Recordar takes a direct object: Recuerdo eso."],["Soñar con","To dream about or of.",[["Sueño con viajar.","I dream of travelling."],["Soñé contigo.","I dreamed about you."]],""],["Insistir en","To insist on.",[["Insiste en venir.","They insist on coming."],["Insistió en que fuéramos.","They insisted that we go."]],""],["Confiar en","To trust or have confidence in.",[["Confío en ti.","I trust you."],["Confiamos en que todo salga bien.","We trust that everything will go well."]],""],["Darse cuenta de","To realise or notice.",[["Me di cuenta del error.","I realised the mistake."],["Me di cuenta de que era tarde.","I realised it was late."]],""],["Tratar de","To try to do something; tratar de algo also means to be about a subject.",[["Trato de entenderlo.","I try to understand it."],["El libro trata de historia.","The book is about history."]],""],["Atreverse a","To dare to do something.",[["No me atrevo a preguntar.","I don’t dare to ask."],["Se atrevió a saltar.","They dared to jump."]],""],["Aprender a","To learn how to do something.",[["Aprendí a conducir.","I learned to drive."],["Aprende a cocinar.","Learn to cook."]],""],["Ayudar a","To help someone to do something.",[["¿Me ayudas a mover esto?","Will you help me move this?"],["Ayudé a Laura a estudiar.","I helped Laura study."]],""],["Acostumbrarse a","To get used to a thing or action.",[["Me acostumbré al frío.","I got used to the cold."],["Me estoy acostumbrando a vivir aquí.","I’m getting used to living here."]],""],["Prepararse para","To get ready for.",[["Me preparo para el examen.","I’m getting ready for the exam."],["Prepárate para salir.","Get ready to leave."]],""],["Preocuparse por","To worry about or care about.",[["No te preocupes por mí.","Don’t worry about me."],["Me preocupo por el futuro.","I worry about the future."]],""],["Quejarse de","To complain about.",[["Se queja del ruido.","They complain about the noise."],["No te quejes de todo.","Don’t complain about everything."]],""],["Carecer de","To lack or be without.",[["Carece de experiencia.","They lack experience."],["El edificio carece de ascensor.","The building has no lift."]],""],["Tener ganas de","To feel like doing something or want something.",[["Tengo ganas de salir.","I feel like going out."],["¿Tienes ganas de un café?","Do you fancy a coffee?"]],""],["Encargarse de","To take charge of or deal with.",[["Me encargo de las reservas.","I’ll take care of the bookings."],["¿Te encargas de llamar?","Can you take care of calling?"]],""],["Contar con","To count on or have available.",[["Puedes contar conmigo.","You can count on me."],["Contamos con dos horas.","We have two hours available."]],""],["Consistir en","To consist of or involve.",[["El trabajo consiste en escribir.","The job involves writing."],["¿En qué consiste?","What does it involve?"]],""],["Participar en","To take part in.",[["Participó en el concurso.","They took part in the competition."],["Participamos en una reunión.","We took part in a meeting."]],""],["Asistir a","To attend an event, class or meeting.",[["Asisto a clase.","I attend class."],["Asistieron a la reunión.","They attended the meeting."]],""],["Enamorarse de","To fall in love with.",[["Se enamoró de ella.","He fell in love with her."],["Me enamoré de la ciudad.","I fell in love with the city."]],""],["Pedir disculpas por","To apologise for.",[["Pido disculpas por el retraso.","I apologise for the delay."],["Pidió disculpas por llegar tarde.","They apologised for arriving late."]],""],["Optar por","To opt for or choose.",[["Opté por quedarme.","I chose to stay."],["Optaron por el tren.","They opted for the train."]],""],["Renunciar a","To give up or renounce.",[["Renunció al puesto.","They resigned from the position."],["No renuncies a tus sueños.","Don’t give up on your dreams."]],""],["Hablar de / con","Hablar de introduces the subject; hablar con introduces the person spoken with.",[["Hablamos de viajes.","We talk about travel."],["Hablé con Ana.","I spoke with Ana."]],""]]],["connectors","Connectors & expressions","Contrast, cause, conversation",[["Contrast","Introduce an opposing idea or qualification.",[["sin embargo","however"],["no obstante","nevertheless"],["en cambio","on the other hand"],["aunque","although / even though"]],"Es caro; sin embargo, merece la pena. — It’s expensive; however, it’s worth it."],["Cause","Explain the reason for an action or situation.",[["porque","because"],["ya que","since / because"],["puesto que","given that"],["debido a","due to"]],"Me quedo en casa porque llueve. — I’m staying home because it’s raining."],["Consequence","Connect a cause to an outcome.",[["así que","so"],["por eso","that’s why"],["por lo tanto","therefore"],["de modo que","so that / consequently"]],"Llegué tarde, así que perdí el tren. — I arrived late, so I missed the train."],["Addition","Add information or a related idea.",[["además","moreover / besides"],["asimismo","likewise / also"],["también","also"],["incluso","even"]],""],["Examples and clarification","Introduce an example or explain something in other words.",[["por ejemplo","for example"],["es decir","that is / in other words"],["o sea","I mean / in other words"],["en otras palabras","in other words"]],""],["Sequence","Organise a series of actions or arguments.",[["primero","first"],["luego","then"],["a continuación","next"],["por último","finally / lastly"]],""],["Condition","Introduce a condition or exception.",[["si","if"],["a menos que","unless"],["siempre que","provided that / whenever"],["en caso de que","in case"]],"A menos que and en caso de que take the subjunctive. Si in standard conditional clauses does not take present subjunctive."],["Purpose","Explain the intended aim.",[["para","in order to / for"],["a fin de","in order to"],["para que","so that"],["con el fin de","with the aim of"]],"Use para que + subjunctive to introduce a subordinate purpose clause."],["Summary and conclusion","Wrap up an explanation or opinion.",[["en resumen","in summary"],["en definitiva","ultimately"],["en conclusión","in conclusion"],["al fin y al cabo","after all"]],""],["Opinion and nuance","Express an opinion, approximation or reservation.",[["en mi opinión","in my opinion"],["desde mi punto de vista","from my point of view"],["por lo visto","apparently"],["en principio","in principle / as things stand"]],""],["Everyday conversation in Spain","Common informal expressions that manage conversation.",[["vale","OK"],["venga","come on / alright"],["pues","well / then"],["o sea","I mean / in other words"]],"Meaning depends strongly on context and intonation."],["Reactions and agreement","Common short responses in everyday speech.",[["claro","of course"],["desde luego","certainly"],["qué va","no way / not at all"],["tal cual","exactly / just like that"]],""],["Informal intensifiers","Colloquial expressions heard in Spain.",[["en plan","like / in the manner of"],["un montón","loads / a lot"],["a tope","at full capacity / going all out"],["qué guay","how cool"]],"Use informal expressions with friends; choose more neutral language in formal contexts."],["Time and frequency","Connect ideas by timing or frequency.",[["mientras tanto","meanwhile"],["de vez en cuando","from time to time"],["a menudo","often"],["en cuanto","as soon as"]],"En cuanto introduces subjunctive for a future contingency: En cuanto llegue, te llamo."],["Polite requests and softeners","Useful expressions for everyday requests in Spain.",[["¿Te importa…?","Do you mind…?"],["¿Te viene bien…?","Does … work for you?"],["si no te importa","if you don’t mind"],["cuando puedas","when you can"]],""]]]];

const REGULAR_RULES={
 fut:'Keep the full infinitive and add the ending.',
 cond:'Keep the full infinitive and add the ending.',
 subra:'For these regular verbs, remove -ar, -er or -ir and add the ending. The nosotros ending has a written accent.',
 subse:'For these regular verbs, remove -ar, -er or -ir and add the ending. The nosotros ending has a written accent.',
 subf:'For these regular verbs, remove -ar, -er or -ir and add the ending. The nosotros ending has a written accent.',
 cmd:'Remove -ar, -er or -ir and add the ending. There is no yo command.',
 neg:'Use no before the present subjunctive. Remove -ar, -er or -ir and add the ending. There is no yo command.'
};

const GRAMMAR_GROUPS=[
 {id:'connectors',name:'Connectors & expressions',sections:['connectors']},
 {id:'words',name:'Word formation',sections:['patterns','affixes']},
 {id:'usage',name:'Grammar & usage',sections:['grammar','constructions','pronouns','prepositions']}
];

const USAGE_CLOZE={
 "grammar:Ser vs. estar": [
  "I’m from Madrid.",
  "___ de Madrid.",
  "Soy de Madrid."
 ],
 "grammar:Por vs. para": [
  "I did it for your sake.",
  "Lo hice ___ ti.",
  "Lo hice por ti."
 ],
 "grammar:Muy vs. mucho": [
  "It’s very easy.",
  "Es ___ fácil.",
  "Es muy fácil."
 ],
 "grammar:Saber vs. conocer": [
  "I know how to swim.",
  "___ nadar.",
  "Sé nadar."
 ],
 "grammar:Pedir vs. preguntar": [
  "I order a coffee.",
  "___ un café.",
  "Pido un café."
 ],
 "grammar:Hay vs. estar": [
  "There’s a pharmacy here.",
  "___ una farmacia aquí.",
  "Hay una farmacia aquí."
 ],
 "grammar:Llevar vs. traer": [
  "Take this home.",
  "___ esto a casa.",
  "Lleva esto a casa."
 ],
 "grammar:Pero vs. sino": [
  "It’s expensive, but good.",
  "Es caro, ___ bueno.",
  "Es caro, pero bueno."
 ],
 "grammar:Qué vs. cuál": [
  "What is this?",
  "¿___ es esto?",
  "¿Qué es esto?"
 ],
 "grammar:Tan vs. tanto": [
  "He’s as tall as I am.",
  "Es ___ alto como yo.",
  "Es tan alto como yo."
 ],
 "grammar:También vs. tampoco": [
  "I like coffee. — Me too.",
  "Me gusta el café. — A mí ___.",
  "Me gusta el café. — A mí también."
 ],
 "grammar:Aún vs. aun": [
  "They haven’t arrived yet.",
  "___ no ha llegado.",
  "Aún no ha llegado."
 ],
 "grammar:Porque / por qué / porqué": [
  "Why are you leaving?",
  "¿___ te vas?",
  "¿Por qué te vas?"
 ],
 "grammar:Desde vs. desde hace": [
  "I’ve lived here since 2020.",
  "Vivo aquí ___ 2020.",
  "Vivo aquí desde 2020."
 ],
 "grammar:Antes de vs. antes de que": [
  "I eat before leaving.",
  "Como ___ salir.",
  "Como antes de salir."
 ],
 "grammar:Personal a": [
  "I see Marta.",
  "Veo ___ Marta.",
  "Veo a Marta."
 ],
 "grammar:Bastante vs. demasiado": [
  "There’s enough time.",
  "Hay ___ tiempo.",
  "Hay bastante tiempo."
 ],
 "constructions:Acabar de + infinitive": [
  "I’ve just arrived.",
  "___ llegar.",
  "Acabo de llegar."
 ],
 "constructions:Volver a + infinitive": [
  "They called again.",
  "___ llamar.",
  "Volvió a llamar."
 ],
 "constructions:Soler + infinitive": [
  "I usually get up early.",
  "___ madrugar.",
  "Suelo madrugar."
 ],
 "constructions:Dejar de + infinitive": [
  "I’ve stopped smoking.",
  "___ fumar.",
  "He dejado de fumar."
 ],
 "constructions:Llevar + time + gerund": [
  "I’ve been studying Spanish for two years.",
  "___ dos años estudiando español.",
  "Llevo dos años estudiando español."
 ],
 "constructions:Tener que + infinitive": [
  "I have to work.",
  "___ trabajar.",
  "Tengo que trabajar."
 ],
 "constructions:Hay que + infinitive": [
  "You need to book.",
  "___ reservar.",
  "Hay que reservar."
 ],
 "constructions:Estar a punto de + infinitive": [
  "I’m about to leave.",
  "___ salir.",
  "Estoy a punto de salir."
 ],
 "constructions:Ir a + infinitive": [
  "I’m going to study.",
  "___ estudiar.",
  "Voy a estudiar."
 ],
 "constructions:Empezar / comenzar a + infinitive": [
  "It started snowing.",
  "___ nevar.",
  "Empezó a nevar."
 ],
 "constructions:Ponerse a + infinitive": [
  "They started crying.",
  "___ llorar.",
  "Se puso a llorar."
 ],
 "constructions:Seguir / continuar + gerund": [
  "I’m still learning.",
  "___ aprendiendo.",
  "Sigo aprendiendo."
 ],
 "constructions:Terminar de + infinitive": [
  "I’ve finished eating.",
  "___ comer.",
  "He terminado de comer."
 ],
 "constructions:Quedar en + infinitive": [
  "We agreed to meet tomorrow.",
  "___ vernos mañana.",
  "Quedamos en vernos mañana."
 ],
 "constructions:Estar por + infinitive": [
  "Dinner is still to be made.",
  "La cena ___ hacer.",
  "La cena está por hacer."
 ],
 "constructions:Ir + gerund": [
  "I’m gradually understanding better.",
  "___ entendiendo mejor.",
  "Voy entendiendo mejor."
 ],
 "constructions:Venir + gerund": [
  "I’ve been saying the same thing for months.",
  "___ lo mismo desde hace meses.",
  "Vengo diciendo lo mismo desde hace meses."
 ],
 "constructions:No llegar a + infinitive": [
  "I didn’t manage to see it.",
  "___ verlo.",
  "No llegué a verlo."
 ],
 "pronouns:Direct object pronouns": [
  "I see the film. → I see it.",
  "Veo la película. → ___ veo.",
  "Veo la película. → La veo."
 ],
 "pronouns:Indirect object pronouns": [
  "I give them the book.",
  "___ doy el libro.",
  "Le doy el libro."
 ],
 "pronouns:Combining pronouns": [
  "I give it to them.",
  "___ doy.",
  "Se lo doy."
 ],
 "pronouns:Reflexive pronouns": [
  "I wash myself.",
  "___ lavo.",
  "Me lavo."
 ],
 "pronouns:Reciprocal pronouns": [
  "We’ve known each other for years.",
  "___ conocemos desde hace años.",
  "Nos conocemos desde hace años."
 ],
 "pronouns:Before a finite verb": [
  "I love you.",
  "___ quiero.",
  "Te quiero."
 ],
 "pronouns:With an infinitive": [
  "I want to see it.",
  "Quiero ___.",
  "Quiero verlo. / Lo quiero ver."
 ],
 "pronouns:With a gerund": [
  "I’m reading it.",
  "Estoy ___.",
  "Estoy leyéndolo. / Lo estoy leyendo."
 ],
 "pronouns:Affirmative commands": [
  "Tell me.",
  "Di + me + lo → ___",
  "Dímelo."
 ],
 "pronouns:Negative commands": [
  "Don’t tell me.",
  "No ___ digas.",
  "No me lo digas."
 ],
 "pronouns:Gustar and similar verbs": [
  "I like coffee.",
  "___ el café.",
  "Me gusta el café."
 ],
 "pronouns:Leísmo in Spain": [
  "I saw him.",
  "___ vi.",
  "Lo vi. / Le vi."
 ],
 "pronouns:Stressed pronouns after prepositions": [
  "It’s for me.",
  "Es para ___.",
  "Es para mí."
 ],
 "prepositions:Depender de": [
  "It depends on you.",
  "Depende ___ ti.",
  "Depende de ti."
 ],
 "prepositions:Pensar en": [
  "I think about you.",
  "Pienso ___ ti.",
  "Pienso en ti."
 ],
 "prepositions:Empezar a": [
  "I started working.",
  "Empecé ___ trabajar.",
  "Empecé a trabajar."
 ],
 "prepositions:Acordarse de": [
  "I remember that.",
  "Me acuerdo ___ eso.",
  "Me acuerdo de eso."
 ],
 "prepositions:Soñar con": [
  "I dream of travelling.",
  "Sueño ___ viajar.",
  "Sueño con viajar."
 ],
 "prepositions:Insistir en": [
  "They insist on coming.",
  "Insiste ___ venir.",
  "Insiste en venir."
 ],
 "prepositions:Confiar en": [
  "I trust you.",
  "Confío ___ ti.",
  "Confío en ti."
 ],
 "prepositions:Darse cuenta de": [
  "I realised the mistake.",
  "Me di cuenta ___ error.",
  "Me di cuenta del error."
 ],
 "prepositions:Tratar de": [
  "I try to understand it.",
  "Trato ___ entenderlo.",
  "Trato de entenderlo."
 ],
 "prepositions:Atreverse a": [
  "I don’t dare to ask.",
  "No me atrevo ___ preguntar.",
  "No me atrevo a preguntar."
 ],
 "prepositions:Aprender a": [
  "I learned to drive.",
  "Aprendí ___ conducir.",
  "Aprendí a conducir."
 ],
 "prepositions:Ayudar a": [
  "Will you help me move this?",
  "¿Me ayudas ___ mover esto?",
  "¿Me ayudas a mover esto?"
 ],
 "prepositions:Acostumbrarse a": [
  "I got used to the cold.",
  "Me acostumbré ___ frío.",
  "Me acostumbré al frío."
 ],
 "prepositions:Prepararse para": [
  "I’m getting ready for the exam.",
  "Me preparo ___ el examen.",
  "Me preparo para el examen."
 ],
 "prepositions:Preocuparse por": [
  "Don’t worry about me.",
  "No te preocupes ___ mí.",
  "No te preocupes por mí."
 ],
 "prepositions:Quejarse de": [
  "They complain about the noise.",
  "Se queja ___ ruido.",
  "Se queja del ruido."
 ],
 "prepositions:Carecer de": [
  "They lack experience.",
  "Carece ___ experiencia.",
  "Carece de experiencia."
 ],
 "prepositions:Tener ganas de": [
  "I feel like going out.",
  "Tengo ganas ___ salir.",
  "Tengo ganas de salir."
 ],
 "prepositions:Encargarse de": [
  "I’ll take care of the bookings.",
  "Me encargo ___ las reservas.",
  "Me encargo de las reservas."
 ],
 "prepositions:Contar con": [
  "You can count on me.",
  "Puedes contar ___.",
  "Puedes contar conmigo."
 ],
 "prepositions:Consistir en": [
  "The job involves writing.",
  "El trabajo consiste ___ escribir.",
  "El trabajo consiste en escribir."
 ],
 "prepositions:Participar en": [
  "They took part in the competition.",
  "Participó ___ el concurso.",
  "Participó en el concurso."
 ],
 "prepositions:Asistir a": [
  "I attend class.",
  "Asisto ___ clase.",
  "Asisto a clase."
 ],
 "prepositions:Enamorarse de": [
  "He fell in love with her.",
  "Se enamoró ___ ella.",
  "Se enamoró de ella."
 ],
 "prepositions:Pedir disculpas por": [
  "I apologise for the delay.",
  "Pido disculpas ___ el retraso.",
  "Pido disculpas por el retraso."
 ],
 "prepositions:Optar por": [
  "I chose to stay.",
  "Opté ___ quedarme.",
  "Opté por quedarme."
 ],
 "prepositions:Renunciar a": [
  "They resigned from the position.",
  "Renunció ___ puesto.",
  "Renunció al puesto."
 ],
 "prepositions:Hablar de / con": [
  "We talk about travel.",
  "Hablamos ___ viajes.",
  "Hablamos de viajes."
 ]
};

const TOUR=[
 ['Practise your way','Tap to reveal, then rate your recall. Tap the study set name to switch between conjugation, grammar and custom decks.'],
 ['Explore the verb library','Search in either language, save verbs and compare -se forms. The card’s book icon opens its exact tense.'],
 ['Learn with reference','Explore regular endings, word patterns, grammar and connectors. Practise grammar from the study selector.'],
 ['Make it yours','Pick a startup set, theme and daily goal. History tracks each set; back up your progress in Settings.']
];
