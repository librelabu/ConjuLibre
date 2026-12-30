// SPDX-License-Identifier: GPL-3.0-only
const APP_VERSION='1.6.0';
// Local profile, daily activity and verb review scheduling.
const main=document.getElementById('main'),STORE='conjulibre-es-v1';const VERB_LIMITS=[50,100,200,300,500,1000,1500,2000];const defaults={pronunciation:true,deckMode:'normal',reviewTenses:[],familyId:'tener',savedVerbs:[],haptics:true,motion:true,appLanguage:'system',cardLanguage:'system',librarySort:'popularity',verbForm:'both',verbPrompt:'both',limit:200,type:'all',tenses:['pres','pret','impf'],people:[...STUDY_PEOPLE],strength:3,common:1,overrides:{},theme:'system',density:'compact',goal:50};
let state={settings:{...defaults},history:{},total:0,correct:0,daily:{date:'',count:0}};let storageOK=true,hadSavedState=false;try{let x=localStorage.getItem(STORE);if(x){hadSavedState=true;let parsed=JSON.parse(x);state={...state,...parsed,settings:{...defaults,appLanguage:'en',cardLanguage:'en',...parsed.settings}}}}catch(e){storageOK=false}
function localDay(d=new Date()){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function normalizeReview(h){if(!Number.isFinite(h.dueAt)||h.dueAt<0)delete h.dueAt;if(!Number.isInteger(h.streak)||h.streak<0||h.streak>8)delete h.streak;if(!Number.isFinite(h.intervalDays)||h.intervalDays<0||h.intervalDays>90)delete h.intervalDays;if(h.forms&&typeof h.forms==='object'&&!Array.isArray(h.forms)){h.forms=Object.fromEntries(Object.entries(h.forms).filter(([k,f])=>/^[0-5]$/.test(k)&&f&&Number.isSafeInteger(f.known)&&f.known>=0&&Number.isSafeInteger(f.missed)&&f.missed>=0&&f.known+f.missed>0&&typeof f.lastKnown==='boolean'&&Number.isFinite(f.last)&&f.last>=0));}else delete h.forms;return h}
function normalizeState(){let s=state.settings;for(const k of ['appLanguage','cardLanguage'])if(!validLanguage(s[k]))s[k]='system';normalizeThemes(s);s.people=normalizePeople(s.people);if(!['normal','saved','weak','family','tenses'].includes(s.deckMode))s.deckMode='normal';s.reviewTenses=Array.isArray(s.reviewTenses)?[...new Set(s.reviewTenses.filter(t=>STUDY_IDS.has(t)))].slice(0,5):[];if(s.deckMode==='tenses'&&!s.reviewTenses.length)s.deckMode='normal';if(!Object.hasOwn(familyById,s.familyId))s.familyId='tener';s.savedVerbs=Array.isArray(s.savedVerbs)?[...new Set(s.savedVerbs.filter(v=>typeof v==='string'&&(WORDS.includes(v)||isPronominal(v)&&WORDS.includes(baseVerb(v)))))]:[];if(!['both','plain','pronominal'].includes(s.verbForm))s.verbForm='both';if(!['both','spanish','english'].includes(s.verbPrompt))s.verbPrompt='both';s.haptics=s.haptics!==false;s.motion=s.motion!==false;s.pronunciation=s.pronunciation!==false;for(let h of Object.values(state.history||{}))if(h&&typeof h==='object')normalizeReview(h);if(!VERB_LIMITS.includes(s.limit))s.limit=defaults.limit;if(!['alphabetical','popularity'].includes(s.librarySort))s.librarySort='popularity';let old=Array.isArray(s.tenses)?s.tenses:defaults.tenses;s.tenses=[...new Set(old.filter(t=>STUDY_IDS.has(t)))];if(old.length&&!s.tenses.length)s.tenses=[...defaults.tenses];if(!GOALS.includes(s.goal))s.goal=defaults.goal;let d=state.daily;if(!d||typeof d.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d.date)||!Number.isSafeInteger(d.count)||d.count<0)state.daily={date:localDay(),count:0};normalizeActivity();}
function dayOffset(n=0){let d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return localDay(d)}
function validDay(k){return typeof k==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(k)}
function validCount(n){return Number.isSafeInteger(n)&&n>=0}
function normalizeActivity(){
 let a=state.activity,today=localDay(),cutoff=dayOffset(-29),days={};
 let since=validDay(a?.since)&&a.since<=today?a.since:today;
 if(a?.days&&typeof a.days==='object')for(let [date,row] of Object.entries(a.days)){
  if(!validDay(date)||date<cutoff||date>today||!validCount(row?.count))continue;
  let tenses={},left=row.count;
  for(let t of STUDY_IDS){let p=row.tenses?.[t];if(Array.isArray(p)&&p.length===2&&p.every(validCount)&&p[0]+p[1]<=left){tenses[t]=[...p];left-=p[0]+p[1]}}
  days[date]={count:row.count,goal:GOALS.includes(row.goal)?row.goal:null,tenses};
 }
 let d=state.daily;if(validDay(d.date)&&d.date>=cutoff&&d.date<=today&&!days[d.date])days[d.date]={count:d.count,goal:d.date===today?state.settings.goal:null,tenses:{}};
 state.activity={since,days};
}
function activityDay(date=state.daily.date){
 return state.activity.days[date]||(state.activity.days[date]={count:date===state.daily.date?state.daily.count:0,goal:date===localDay()?state.settings.goal:null,tenses:{}});
}
function syncDay(){
 let today=localDay();
 if(state.daily.date!==today){
  let old=state.daily,date=old.date;if(validDay(date)&&date<=today){let row=activityDay(date);row.count=old.count}
  state.daily={date:today,count:state.activity.days[today]?.count||0};
  let cutoff=dayOffset(-29);for(let date of Object.keys(state.activity.days))if(date<cutoff)delete state.activity.days[date];
  activityDay(today).goal=state.settings.goal;save();
 }else{let row=activityDay(today);row.count=state.daily.count;row.goal=state.settings.goal}
}
function recordActivity(t,ok){
 let row=activityDay();row.count=state.daily.count;row.goal=state.settings.goal;
 let p=row.tenses[t]||(row.tenses[t]=[0,0]);p[ok?0:1]++;
}
function undoActivity(date,t,ok){
 let row=state.activity.days[date];if(!row)return;
 row.count=Math.max(0,row.count-1);let p=row.tenses[t];if(p){p[ok?0:1]=Math.max(0,p[ok?0:1]-1);if(!p[0]&&!p[1])delete row.tenses[t]}
}
function goalBarHTML(n,goal,label){return `<div class="goaltrack" role="progressbar" aria-label="${H(label)}" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${Math.min(n,goal)}" aria-valuetext="${trh('goal.valueText',{n,goal})}"><div class="goalfill" style="width:${Math.max(0,Math.min(100,n/goal*100))}%"></div></div>`}
function goalHTML(){let goal=state.settings.goal,n=state.daily.count,done=n>=goal;return `<section class="goalpanel ${done?'complete':''}" aria-label="${trh('goal.label')}">${goalBarHTML(n,goal,tr('goal.reviewed'))}<div class="row"><b>${done?tr('goal.complete'):tr('goal.title')}</b><span class="goalcount">${n} <span>/ ${goal}</span></span></div>${studySelectorHTML()}</section>`}
normalizeState();syncDay();save();
function save(){try{localStorage.setItem(STORE,JSON.stringify(state));storageOK=true;return true}catch(e){storageOK=false;return false}}
const titleV=v=>v+(PRON.has(v)?'se':'');const H=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function diff(actual,base){if(!actual)return '—';if(actual===base)return H(actual);let a=Array.from(actual),b=Array.from(base),m=a.length,n=b.length,dp=Array.from({length:m+1},()=>Array(n+1).fill(0));for(let i=m-1;i>=0;i--)for(let j=n-1;j>=0;j--)dp[i][j]=a[i]===b[j]?1+dp[i+1][j+1]:Math.max(dp[i+1][j],dp[i][j+1]);let match=new Set,i=0,j=0;while(i<m&&j<n){if(a[i]===b[j]){match.add(i);i++;j++}else if(dp[i+1][j]>=dp[i][j+1])i++;else j++}if(match.size===m){let k=0;while(k<m&&a[k]===b[k])k++;match.delete(Math.min(m-1,k));}return a.map((x,k)=>match.has(k)?H(x):'<span class="diff">'+H(x)+'</span>').join('')}
const verbs=WORDS.flatMap((v,i)=>{const entry=id=>({v:id,rank:i+1,ir:isIrreg(id),...verbSense(id),pronominal:isPronominal(id)});return PRONOMINAL_VARIANTS.has(v)?[entry(v),entry(v+'se')]:[entry(v)]});const byVerb=Object.fromEntries(verbs.map(x=>[x.v,x]));const byT=Object.fromEntries(T.map(x=>[x[0],x]));
let page='study',selected=null,query='',listType='all',visible=80,card=null,revealed=false,recent=[],pairs=[],session=0;
function weakPair(key){let h=state.history[key];return !!(h&&h.missed>0&&h.priority>1)}
function rebuild(){let s=state.settings;pairs=[];let pool=s.deckMode==='saved'?verbs.filter(x=>s.savedVerbs.includes(x.v)):s.deckMode==='weak'?verbs:s.deckMode==='family'?verbs.filter(x=>familyById[s.familyId].verbs.includes(baseVerb(x.v))):verbs.filter(x=>x.rank<=s.limit);for(let x of pool){if(s.verbForm==='plain'&&x.pronominal||s.verbForm==='pronominal'&&!x.pronominal)continue;if(s.type==='ir'&&!x.ir||s.type==='reg'&&x.ir)continue;for(let t of (s.deckMode==='tenses'?s.reviewTenses:s.tenses)){if(!STUDY_IDS.has(t)||s.deckMode==='weak'&&!weakPair(x.v+'|'+t))continue;let pp=s.people.filter(p=>STUDY_PEOPLE_IDS.has(p)&&form(x.v,t,PI[p]));if(pp.length)pairs.push({v:x.v,t,pp,rank:x.rank,key:x.v+'|'+t})}}}
function weight(p){let h=state.history[p.key]||{priority:1};let s=state.settings;let manual=(s.overrides[p.key]||'auto');if(manual==='off')return 0;let w=Math.pow(h.priority,s.strength/3)*(manual==='high'?3:manual==='low'?.33:1);if(s.strength>0&&manual!=='high'&&Number.isFinite(h.dueAt))w*=h.dueAt<=Date.now()?1+s.strength*.22:Math.pow(.25,s.strength/3);if(s.common&&['normal','tenses'].includes(s.deckMode))w*=1+(1-p.rank/s.limit)*s.common;return w}
function choosePerson(p){let list=p.pp;if(card?.key===p.key&&list.length>1){let other=list.filter(person=>PI[person]!==PI[card.person]);if(other.length)list=other;else list=list.filter(person=>person!==card.person)}if(state.settings.strength===0)return list[Math.floor(Math.random()*list.length)];let groups=[...new Set(list.map(person=>PI[person]))],forms=state.history[p.key]?.forms||{};let weights=groups.map(i=>{let h=forms[i];return !h?2.5:!h.lastKnown?3:Math.max(.5,1.3/(1+h.known*.45))});let x=Math.random()*weights.reduce((a,b)=>a+b,0),i=0;while(i<groups.length-1&&(x-=weights[i])>0)i++;let opts=list.filter(person=>PI[person]===groups[i]);return opts[Math.floor(Math.random()*opts.length)]}
function next(){let candidates=pairs.filter(p=>weight(p)>0);if(!candidates.length){card=null;revealed=false;return}let fresh=candidates.filter(p=>!recent.includes(p.key));if(!fresh.length)fresh=candidates.filter(p=>p.key!==card?.key);if(!fresh.length)fresh=candidates;let sum=0;let weights=fresh.map(p=>{let w=weight(p);sum+=w;return w});let r=Math.random()*sum,i=0;while(i<fresh.length-1&&(r-=weights[i])>0)i++;let p=fresh[i];let person=choosePerson(p);card={...p,person};revealed=false;recent.push(p.key);if(recent.length>3)recent.shift()}
let pendingUndo=null,undoTimer=null,voiceTimer=null;
const REVIEW_INTERVALS=[1,2,4,7,14,30,60,90];
function scheduleReview(h,ok,person,now){let before=h.forms?.[person]||{known:0,missed:0};let forms={...(h.forms||{}),[person]:{known:before.known+(ok?1:0),missed:before.missed+(ok?0:1),lastKnown:ok,last:now}};let streak=ok?Math.min(8,(h.streak||0)+1):0,intervalDays=ok?REVIEW_INTERVALS[streak-1]:0;return {...h,priority:Math.max(.15,Math.min(12,h.priority*(ok?.64:1.9))),known:h.known+(ok?1:0),missed:h.missed+(ok?0:1),last:now,forms,streak,intervalDays,dueAt:now+intervalDays*86400000}}
function clearUndo(){pendingUndo=null;if(undoTimer!==null&&typeof clearTimeout==='function')clearTimeout(undoTimer);undoTimer=null;document.getElementById('undoRatingToast')?.remove?.()}
function undoHTML(){return pendingUndo&&Date.now()<pendingUndo.expires?`<div id="undoRatingToast" class="undo-toast"><button onclick="undoRating()" aria-label="${trh('undo.label')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6-5 5 5 5M4 11h10a5 5 0 0 1 0 10"/></svg>${trh('undo.last')}</button></div>`:''}
// On short screens, or with large text, the undo button would cover the ratings. Show it over the deck selector instead.
function placeUndo(){
 const toast=document.getElementById('undoRatingToast'),controls=main.querySelector?.('.focus-controls'),panel=main.querySelector?.('.goalpanel');
 if(!toast||!controls||!panel)return;
 const ratingsBottom=controls.getBoundingClientRect().bottom+window.scrollY-parseFloat(getComputedStyle(controls).paddingBottom);
 if(ratingsBottom>toast.getBoundingClientRect().top)panel.append(toast);
}
function undoRating(){let u=pendingUndo;if(u?.kind==='generic')return undoGeneric(u);if(!u||Date.now()>=u.expires||page!=='study'||state.settings.deckMode!==u.mode){clearUndo();return}clearUndo();stopPronunciation();if(u.history===null)delete state.history[u.card.key];else state.history[u.card.key]=u.history;syncDay();if(state.daily.date===u.date)state.daily.count=Math.max(0,state.daily.count-1);undoActivity(u.date,u.card.t,u.ok);state.total=Math.max(0,state.total-1);if(u.ok)state.correct=Math.max(0,state.correct-1);session=Math.max(0,session-1);recent=u.recent;rebuild();card=u.card;revealed=true;save();renderStudy()}
function rate(ok){if(activeSet!=='verbs'||studyView!=='card'||!card||page!=='study'||!revealed)return;stopPronunciation();haptic(ok);clearUndo();syncDay();let now=Date.now(),before=state.history[card.key];pendingUndo={card:{...card,pp:[...card.pp]},history:before?JSON.parse(JSON.stringify(before)):null,ok:!!ok,date:state.daily.date,mode:state.settings.deckMode,recent:[...recent],expires:now+6500};let h=before||{priority:1,known:0,missed:0};state.history[card.key]=scheduleReview(h,ok,PI[card.person],now);state.daily.count++;recordActivity(card.t,ok);state.total++;if(ok)state.correct++;session++;save();if(state.settings.deckMode==='weak')rebuild();next();renderStudy();animateNewCard();if(typeof setTimeout==='function')undoTimer=setTimeout(clearUndo,6500)}
