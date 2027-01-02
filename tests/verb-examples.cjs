// SPDX-License-Identifier: GPL-3.0-only
// Every verb page shows the verb itself in its examples, in every card language.
const assert=require('node:assert/strict');
const {scripts,read}=require('../scripts/lib/web-source.cjs');
const {boot,profile}=require('./helpers/screens.cjs');
const app=boot({scripts,read}),languages=app.read('Object.keys(LOCALES)').filter(l=>l!=='es') /* never a card language here */,tenses=[...app.read('STUDY_T.map(t=>t[0])'),'inf','ger','part'];

// 1. The lists are complete: no unknown verbs, nouns or phrases, and every noun in every language.
const verbs=app.read('verbs.map(v=>v.v)'),specs=app.read('VERB_EXAMPLES'),nouns=Object.keys(app.read('EXAMPLE_NOUNS')),own=app.read('Object.keys(OWN_EXAMPLES)');
const without=['entrometer','escabullir']; // only used with -se
assert.deepEqual(verbs.filter(v=>!specs[v]&&!own.includes(v)).sort(),without);
assert.deepEqual(Object.keys(specs).filter(v=>!verbs.includes(v)),[]);
for(const v of Object.keys(specs)){const spec=app.read(`exampleSpec('${v}')`);for(const noun of [spec.noun,spec.subject])if(noun&&noun!=='_')assert(nouns.includes(noun),v+': '+noun)}
for(const id of languages){
 const examples=app.read(`(({nouns,phrases,own})=>({nouns,phrases,own}))(LOCALES.${id}.examples)`);
 assert.deepEqual(Object.keys(examples.nouns).sort(),[...nouns].sort(),id);
 assert.deepEqual(Object.keys(examples.phrases).filter(v=>!specs[v]),[],id);
 assert.deepEqual(Object.keys(examples.own).sort(),[...own].sort(),id);
}

// 2. Every sentence contains the conjugated verb, and no placeholder or repeated word is left over.
for(const id of languages){
 const all=app.read(`(cardLang='${id}',verbs.flatMap(({v})=>${JSON.stringify(tenses)}.map(t=>[v,t,exampleFor(v,t),t==='inf'?baseVerb(v):[0,1,2].map(i=>form(v,t,i)).join(' / ')])))`);
 const missing=[];
 for(const [v,t,example,forms] of all){
  if(!example){missing.push([v,t]);continue}
  const where=[id,v,t,...example].join(' | '),spanish=example[0].toLowerCase();
  if(!own.includes(v))assert(forms.toLowerCase().replace(/^no | no /g,' ').split(' / ').some(f=>f.trim()&&spanish.includes(f.trim().replace(/se$/,t==='ger'?'':'se'))),where);
  for(const text of example){assert.match(text,/^[\p{Lu}¡¿].*\.$/u,where);assert.doesNotMatch(text,/undefined|\bnull\b|NaN|[_{}*|\d]| {2}| [.,]|(?:^| )(\p{L}+) \1(?=[ .,])/u,where)}
 }
 assert.deepEqual(missing.filter(([v,t])=>!['cmd','neg'].includes(t)&&!without.includes(v)&&v!=='soler'),[],id);
}

// 3. Known sentences: contractions, word order, reflexive verbs, things as subjects and verbs like gustar.
const known={
 en:{'abrir pres':'Today I am opening the window.','irse part':'I have left the party.','ladrar inf':'The dog can bark.','valer ger':'The painting is still worth a lot.','inclinar neg':'Don’t tilt your head.','soportar pret':'Yesterday I bore the noise.','aprovechar part':'I have made the most of the time.','mentir part':'The witness has told a lie.','dotar ger':'I am equipping the laboratory.'},
 de:{'asistir neg':'Nimm nicht an der Besprechung teil.','cenar part':'Ich habe zu Hause zu Abend gegessen.','enfrentar subra':'Wenn ich mich dem Problem stellen würde, würde ich es dir sagen.','deslizar part':'Ich habe den Finger gleiten lassen.','ladrar part':'Der Hund hat gebellt.','evolucionar pres':'Heute entwickelt sich die Situation.','restablecer pres':'Heute stelle ich die Ruhe wieder her.','subir part':'Ich bin die Treppe hinaufgegangen.','poder subse':'Niemand erwartete, dass ich ausgehen könnte.','estudiar neg':'Lerne keine Geschichte.'},
 fr:{'hablar pres':'Aujourd’hui, je parle avec le professeur.','irse pret':'Hier, je suis parti de la fête.','coleccionar neg':'Ne collectionne pas de timbres.','penetrar part':'La lumière a pénétré dans la grotte.','equivocarse pret':'Hier, je me suis trompé de numéro.','opositar pret':'Hier, j’ai passé le concours pour le poste.','convertirse pret':'Hier, je suis devenu le héros.','hipar sub':'Il est possible que je hoquette.'},
 it:{'asistir inf':'Voglio partecipare alla riunione.','irse neg':'Non andartene dalla festa.','depender fut':'Domani dipenderò dall’aiuto.','penetrar inf':'La luce può penetrare nella grotta.','zarpar pret':'Ieri la nave è salpata.','suspender pret':'Ieri sono stato bocciato all’esame.'}
};
for(const [id,list] of Object.entries(known))for(const [key,text] of Object.entries(list)){const [v,t]=key.split(' ');assert.equal(app.read(`(cardLang='${id}',exampleFor('${v}','${t}'))`)?.[1],text,key)}

// 4. The verb page uses them, and says so where a form is not normally used.
app.run("finishTour();openVerb('abrir')");
let html=app.node('main').innerHTML;
assert.match(html,/Hoy abro la ventana\./);assert.match(html,/Quiero abrir la ventana\./);assert(!html.includes(app.read('NOTES.pres[1]')));
app.run("openVerb('ladrar')");html=app.node('main').innerHTML;
assert.match(html,/Hoy ladra el perro\./);assert(html.includes(app.read("tr('detail.noExample')")));
app.run("openVerb('haber')");assert(app.node('main').innerHTML.includes(app.read('NOTES.perf[1]')));
// 5. The same while Italian is studied, with Spanish among the card languages.
const italian=boot({scripts,read,saved:{...JSON.parse(boot({scripts,read,saved:profile()}).memory['conjulibre-es-v1']),studyLanguage:'it'}});
const studied={
 en:{'consolarsi ger':'I am consoling myself with the music.','ricordare impf':'I used to remember the name.','contenere ger':'The box still contains the book.','piovere pres':'Today it is raining.','affermarsi pp':'Yesterday the artist established themselves.','scusarsi cmd':'Apologise to the neighbour.'},
 de:{'riprovare neg':'Mache nicht sofort einen neuen Versuch.','basare neg':'Stütze die Theorie nicht auf die Daten.','recare neg':'Verursache keine Probleme.','mungere pp':'Gestern habe ich die Kuh gemolken.','rivestirsi pp':'Gestern habe ich mich zu Hause wieder angezogen.','fraintendere pp':'Gestern habe ich die Nachricht missverstanden.'},
 fr:{'incontrare neg':'Ne rencontre pas ton ami.','odiare pres':'Aujourd’hui, je hais le bruit.','comportarsi pp':'Hier, je me suis bien comporté.','fraintendere inf':'Je ne veux pas mal comprendre le message.','scoraggiarsi pp':'Hier, l’équipe s’est découragée.'},
 es:{'pentirsi pres':'Hoy me arrepiento del error.','lamentarsi cmd':'Quéjate del ruido.','accorgersi pp':'Ayer me percaté del error.','richiamare pp':'Ayer volví a llamar al vecino.','rivestirsi pp':'Ayer me vestí otra vez en casa.'}
};
for(const [id,list] of Object.entries(studied))for(const [key,text] of Object.entries(list)){const [v,t]=key.split(' ');assert.equal(italian.read(`(cardLang='${id}',exampleFor('${v}','${t}'))`)?.[1],text,key)}
for(const [verb,command] of [['detener','detente'],['imponer','imponte'],['poner','ponte'],['sentar','siéntate']])assert.equal(app.read(`withPronoun('${verb}','cmd',1,raw('${verb}','cmd',1))`),command);
// Forms once corrected, which other translations rely on.
for(const [verb,tense,who,text] of [['moler','pres',0,'muelo'],['expedir','pres',0,'expido'],['conferir','sub',0,'confiera'],['desaprobar','pres',0,'desapruebo'],['desatender','pres',0,'desatiendo'],['contradecir','cmd',1,'contradice'],['entreabrir','part',0,'entreabierto'],['degollar','pres',2,'degüella'],['fiar','pres',0,'fío'],['fiar','pret',0,'fie'],['fiar','pres',4,'fiais']])assert.equal(app.read(`raw('${verb}','${tense}',${who})`),text);
assert.equal(italian.read("exampleFor('riempire','ger')")[0],'Sto riempiendo il bicchiere.');

console.log(`Verb examples passed: ${verbs.length} verbs, ${tenses.length} forms, ${languages.length} languages.`);
