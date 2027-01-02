// SPDX-License-Identifier: GPL-3.0-only
// English translations of the example sentences on each verb page.
{
 const IRREGULAR=Object.fromEntries(`be was been|bear bore borne|rough-cut rough-cut rough-cut|beat beat beaten|arise arose arisen|forecast forecast forecast|lay laid laid|reset reset reset|bind bound bound|shear sheared shorn|win won won|unwind unwound unwound|become became become|beg begged begged|begin began begun|bend bent bent|bet bet bet|bite bit bitten|bleed bled bled|blow blew blown|break broke broken|bring brought brought|broadcast broadcast broadcast|build built built|burn burnt burnt|burst burst burst|buy bought bought|catch caught caught|choose chose chosen|come came come|cost cost cost|cut cut cut|deal dealt dealt|dig dug dug|do did done|draw drew drawn|dream dreamt dreamt|drink drank drunk|drive drove driven|eat ate eaten|fall fell fallen|feed fed fed|feel felt felt|fight fought fought|find found found|flee fled fled|fly flew flown|forbid forbade forbidden|foresee foresaw foreseen|forget forgot forgotten|forgive forgave forgiven|freeze froze frozen|get got got|give gave given|go went gone|grind ground ground|grow grew grown|hang hung hung|have had had|hear heard heard|hide hid hidden|hit hit hit|hold held held|hurt hurt hurt|keep kept kept|know knew known|lead led led|leave left left|lend lent lent|let let let|lie lay lain|light lit lit|lose lost lost|make made made|mean meant meant|meet met met|mistake mistook mistaken|mow mowed mown|overcome overcame overcome|overtake overtook overtaken|pay paid paid|put put put|quit quit quit|read read read|rebuild rebuilt rebuilt|redo redid redone|retake retook retaken|ride rode ridden|ring rang rung|rise rose risen|run ran run|saw sawed sawn|say said said|see saw seen|seek sought sought|sell sold sold|send sent sent|set set set|sew sewed sewn|shake shook shaken|shine shone shone|shoot shot shot|show showed shown|shrink shrank shrunk|shut shut shut|sing sang sung|sink sank sunk|sit sat sat|sleep slept slept|slide slid slid|sow sowed sown|speak spoke spoken|spend spent spent|spit spat spat|split split split|spread spread spread|stand stood stood|steal stole stolen|stick stuck stuck|sting stung stung|strike struck struck|swear swore sworn|sweep swept swept|swim swam swum|swing swung swung|take took taken|teach taught taught|tear tore torn|tell told told|think thought thought|throw threw thrown|understand understood understood|undertake undertook undertaken|undo undid undone|wake woke woken|wear wore worn|weave wove woven|wind wound wound|withdraw withdrew withdrawn|write wrote written|cling clung clung|stink stank stunk|upset upset upset|spin spun spun|swell swelled swollen|repay repaid repaid|misunderstand misunderstood misunderstood|undergo underwent undergone|kneel knelt knelt|rewrite rewrote rewritten|tread trod trodden|relight relit relit|wring wrung wrung|bear bore borne|mislay mislaid mislaid|inlay inlaid inlaid|breastfeed breastfed breastfed|spoon-feed spoon-fed spoon-fed|reread reread reread|resell resold resold`.split('|').map(x=>{const [base,past,part]=x.split(' ');return [base,[past,part]]}));
 // Verbs that double their last consonant: stop, stopped.
 const DOUBLED=new Set('skim confer forbid combat annul abhor enrol dispel trip infer acquit dip prop dim jam unjam channel fog defog throb sidestep star format stun knot rot reset zigzag relabel fuel grin admit bag ban bar beg blot blur brag cancel chat chop clap commit compel control cram defer drag drip drop drum equal expel fit flag flap flip flog gag get grab grin grip handicap hop hug hum jam jog kidnap knit label level mar model mop nod occur omit pan pedal permit pat pin plan plot plug ply pop pot prefer program quarrel ram refer regret rig rip rob rub scan scar scrap scrub shed ship shop shred signal sip skid skip slam slap slip smuggle snap sob spin spot stab stem step stir stop strip submit swap swim tan tap thin tip top transfer transmit trap travel trim trot unplug unzip wag wet whip wrap zip run put set sit cut win spit split shut bet hit let dig rebut abet begin forget upset emit rebel sin patrol blab eavesdrop dab worship instil fulfil shovel excel unwrap cap log equip re-enrol rough-cut tin refuel enamel chisel'.split(' '));
 // Also panic, panicking; picnic, picnicked.
 const doubled=v=>/[^aeiou]ic$/.test(v)?v+'k':DOUBLED.has(v)?v+v.at(-1):v;
 const add=(v,end)=>/[^aeiou]y$/.test(v)?v.slice(0,-1)+'i'+end:/e$/.test(v)?v+end.slice(1):doubled(v)+end;
 const past=v=>IRREGULAR[v]?.[0]||add(v,'ed'),part=v=>IRREGULAR[v]?.[1]||add(v,'ed');
 const ing=v=>v==='be'?'being':v==='age'?'ageing':/ie$/.test(v)?v.slice(0,-2)+'ying':/[^eoy]e$/.test(v)?v.slice(0,-1)+'ing':doubled(v)+'ing';
 const third=v=>v==='be'?'is':v==='have'?'has':/[^aeiou]y$/.test(v)?v.slice(0,-1)+'ies':/(?:s|x|z|ch|sh|[^o]o)$/.test(v)&&v!=='tattoo'?v+'es':v+'s';
 // Subjects who are people: "the witness contradicted themselves".
 const PERSON=/^the (?:witness|patient|hunter|child|author|couple|hero|king|thief|audience|enemy|character|artist|bell-ringer|driver|spy|employee|judge|lawyer|doctor|neighbour|people|pupil|team|injured man|sick man)$/;
 LOCALES.en.examples={
  forms:v=>({past:past(v),part:part(v),ing:ing(v),he:third(v)}),nouns:{},phrases:{},
  // Joins a verb phrase and its object; _ marks where the object goes.
  sentence(tense,{phrase,object,companion,subject,steady,unwanted,liking}){
   if(!phrase.includes('_')&&/^(?:make|render) (?!up |out |sure |fun |do |use |oneself |the most |an? )/.test(phrase))phrase=phrase.replace(' ',' _ ');
   if(companion)object='with '+companion;
   const [verb,...rest]=(phrase.includes('_')?phrase.replace('_',object):phrase+' '+object).trim().split(/ +/);
   const they=tense==='subf'&&!subject&&!liking,you=tense==='cmd'||tense==='neg';
   const S=subject==='_'?'it':subject||'I',someone=PERSON.test(subject),me=subject?S:'me',tail=rest.map(w=>' '+w).join('').replace(/\boneself\b/,subject?someone?'themselves':'itself':they?'themselves':you?'yourself':'myself').replace(/\bone’s\b/,they||someone?'their':you?'your':subject?'its':'my').replace(/\bmy\b/,they?'their':you?'your':someone?'their':subject?'its':'my');
   // Weather is always under way: "it is raining". Other states stay simple: "the box still contains the book".
   const weather=subject==='_'&&/^(?:rain|snow|thunder)$/.test(verb);
   const many=subject==='the people',am=many?'are':subject?'is':'am',was=many?'were':'was',base=verb+tail;
   switch(tense){
    case 'pres':return `Today ${S} ${steady&&!weather||verb==='be'?(verb==='be'?am:subject&&!many?third(verb):verb)+tail:am+' '+ing(verb)+tail}.`;
    case 'rem':case 'pret':return `${tense==='rem'?'That day':'Yesterday'} ${S} ${past(verb)+tail}.`;
    case 'impf':return steady||verb==='be'?`${S} used to ${base}.`:`While ${S} ${was} ${ing(verb)+tail}, the phone rang.`;
    case 'fut':return `Tomorrow ${S} will ${base}.`;
    case 'cond':return `In that situation, ${S} would ${base}.`;
    case 'sub':return `It is possible that ${S} will ${base}.`;
    case 'subra':return `If ${S} ${(verb==='be'?'were':past(verb))+tail}, I would tell you.`;
    case 'subse':return `Nobody expected ${me} to ${base}.`;
    case 'subf':return `Should ${they?'anyone':S} ${base}, this rule shall apply.`;
    case 'cmd':return `${base}.`;
    case 'neg':return `Don’t ${base}.`;
    case 'inf':return subject?`${S} can ${base}.`:liking?`I might ${base}.`:`I ${unwanted?'don’t ':''}want to ${base}.`;
    case 'ger':return steady?(verb==='be'?`${S} ${am} still${tail}.`:weather?`${S} is still ${ing(verb)}.`:subject?`${S} still ${(many?verb:third(verb))+tail}.`:`I still ${base}.`):`${S} ${am} ${ing(verb)+tail}.`;
    // For French: the plus-que-parfait, and en + present participle.
    case 'pqp':return `You knew that ${S} had ${part(verb)+tail}.`;
    case 'by':return `By ${ing(verb)+tail}, ${S} surprised everyone.`;
    case 'part':return `${S} ${subject&&!many?'has':'have'} ${part(verb)+tail}.`;
   }
  }
 };
}
