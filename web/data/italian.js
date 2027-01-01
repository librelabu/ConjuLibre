// SPDX-License-Identifier: GPL-3.0-only
// Italian study content that does not depend on the card language. Released verbs and tense IDs must never change.
// The verb order derives from FrequencyWords (OpenSubtitles) and Morph-it! data and is CC BY-SA 4.0; see docs/DATA.md.
const ITALIAN_DATA={
// Infinitive, with its auxiliary unless it is avere: e essere, b avere or essere, B essere or avere.
verbs:`essere:e avere stare:e fare andare:e potere sapere volere dovere dire pensare venire:e vedere sentire sentirsi:e credere prendere parlare trovare trovarsi:e morire:e lavorare capire piacere:e succedere:e partire:e chiamare chiamarsi:e aspettare portare dare sembrare:e tornare:e lasciare guardare mettere mettersi:e passare:b arrivare:e riuscire:e conoscere chiedere scusare scusarsi:e finire:b uccidere cercare vivere:b aiutare servire:b uscire:e entrare:e ricordare provare perdere leggere pregare tenere restare:e iniziare:b amare usare bastare:e fermare fermarsi:e ascoltare girare rimanere:e giocare controllare continuare:b cambiare:b diventare:e mangiare rispondere sperare aprire mentire mandare scoprire scegliere scrivere contare chiudere pagare prestare sbagliare incontrare bere significare telefonare correre:b dormire immaginare funzionare intendere sposare sposarsi:e rendere sparare decidere mancare:e ricevere trattare preoccuparsi:e liberare cominciare:b salvare permettere vincere dimenticare promettere odiare comprare calmarsi:e seguire mostrare scappare:e preferire vestirsi:e capitare:e sognare domandare interessare:b scherzare sedersi:e tirare durare:B smettere svegliare svegliarsi:e toccare rubare offrire cenare occuparsi:e nascondere cadere:e saltare:b studiare suonare viaggiare rompere accettare ballare muovere muoversi:e salire:B piangere guidare presentare tagliare imparare vendere colpire preparare fidarsi:e esistere:e ridere arrabbiarsi:e giurare crescere:e valere:e ordinare nascere:e rispettare meritare volare:b alzare alzarsi:e rischiare creare spiegare ottenere temere consigliare regalare scendere:B togliere raccontare migliorare:b battere scommettere proteggere costare:e combattere camminare baciare cantare invitare sparire:e pulire desiderare divertirsi:e cucinare risolvere indossare ringraziare attraversare respirare convincere firmare insegnare pranzare difendere visitare raggiungere innamorarsi:e costruire abbandonare rifiutare riconoscere coprire fumare guadagnare mantenere considerare spingere lanciare bruciare:b affrontare votare spendere abitare riposarsi:e raccogliere organizzare salutare evitare spostare ammettere superare cancellare consegnare sorridere dimostrare soffrire trasferirsi:e disturbare stringere spegnere accendere ripetere perdonare tradire confermare avvicinarsi:e costringere litigare rilassarsi:e proporre accorgersi:e fuggire:e appartenere:b sopportare dipendere:e accompagnare produrre sbrigarsi:e discutere scambiare vergognarsi:e gridare parcheggiare disegnare festeggiare tradurre aumentare:b condividere aggiungere abbassare scaricare dividere avvertire lavare lavarsi:e partecipare affittare informare dubitare ridurre apparire:e abituarsi:e passeggiare dipingere impedire correggere abbracciare guarire:b nuotare riempire spedire addormentarsi:e esprimere pentirsi:e utilizzare cuocere descrivere piovere:B prenotare`.split(' ').map(x=>x.split(':')),
// Same layout as T in locales/en/reference.js.
tenses:[
 ["pres", "Present", "Presente", "Indicative"],
 ["pp", "Present perfect", "Passato prossimo", "Indicative"],
 ["impf", "Imperfect", "Imperfetto", "Indicative"],
 ["rem", "Past historic", "Passato remoto", "Indicative"],
 ["fut", "Future", "Futuro semplice", "Indicative"],
 ["cond", "Conditional", "Condizionale presente", "Indicative"],
 ["sub", "Present subjunctive", "Congiuntivo presente", "Subjunctive"],
 ["subimpf", "Imperfect subjunctive", "Congiuntivo imperfetto", "Subjunctive"],
 ["cmd", "Affirmative imperative", "Imperativo affermativo", "Imperative"],
 ["neg", "Negative imperative", "Imperativo negativo", "Imperative"]
],
examples:{
 "pres": "Abito a Roma.",
 "pp": "Ieri ho comprato un libro.",
 "impf": "Da bambino giocavo nel parco.",
 "rem": "Dante nacque a Firenze.",
 "fut": "Domani arriverò presto.",
 "cond": "Viaggerei di più se avessi tempo.",
 "sub": "Spero che tu venga domani.",
 "subimpf": "Se avessi più tempo, leggerei di più.",
 "cmd": "Aspetta un momento!",
 "neg": "Non parlare così forte!",
 "inf": "Voglio imparare l’italiano.",
 "ger": "Sto leggendo un libro.",
 "part": "La porta è chiusa."
},
families:{
 "tenere":["tenere", "ottenere", "mantenere", "appartenere"],
 "mettere":["mettere", "mettersi", "permettere", "promettere", "smettere", "scommettere", "ammettere"],
 "endere":["prendere", "intendere", "rendere", "scendere", "difendere", "spendere", "accendere", "dipendere"],
 "rre":["proporre", "produrre", "tradurre", "ridurre"],
 "gliere":["scegliere", "togliere", "raccogliere"],
 "ngere":["piangere", "raggiungere", "spingere", "stringere", "costringere", "aggiungere", "dipingere"],
 "isc":["capire", "finire", "preferire", "colpire", "sparire", "pulire", "costruire", "trasferirsi", "tradire", "impedire", "guarire", "spedire"],
 "care":["cercare", "pregare", "giocare", "pagare", "significare", "mancare", "dimenticare", "toccare", "spiegare", "litigare", "scaricare"],
 "ciare":["lasciare", "mangiare", "cominciare", "viaggiare", "baciare", "lanciare", "bruciare", "parcheggiare", "festeggiare", "passeggiare", "abbracciare"]
}
};
