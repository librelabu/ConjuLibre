// SPDX-License-Identifier: GPL-3.0-only
// Text imports, preview, export and copy.
// Delimited text importer: explicit separators, quoted multiline cells, escaped
// quotes, CRLF and BOM. Values are always treated as plain text.
const CSV_SEPARATORS=[',','\t',';','|'];
function defaultCsvOptions(){return {field:'auto',row:'newline',header:'auto',customField:'',customRow:''}}
function separatorLabel(s){return {',':tr('csv.comma'),'\t':tr('csv.tab'),';':tr('csv.semicolon'),'|':tr('csv.pipe')}[s]||tr('csv.customSeparator')}
function checkedSeparator(s,name){
 if(typeof s!=='string'||!s.length||s.length>16||/[\r\n"\u0000]/.test(s))throw Error(tr('error.separator',{name}));
 return s;
}
function csvRows(text,field,rowSep){
 if(rowSep!==null&&(field.startsWith(rowSep)||rowSep.startsWith(field)))throw Error(tr('error.separatorOverlap'));
 let rows=[],row=[],cell='',quoted=false,closed=false;
 function pushCell(){if(row.length>=6)throw Error(tr('error.columns'));row.push(cell);cell='';closed=false}
 function pushRow(){pushCell();if(row.some(v=>v.trim()))rows.push(row);row=[];const limit=hasDeckColumn(rows)?MAX_TOTAL_CARDS:MAX_DECK_CARDS;if(rows.length>limit+1)throw Error(tr('error.deckCards',{n:limit}))}
 for(let i=0;i<text.length;i++){
  const ch=text[i];
  if(quoted){if(ch==='"'){if(text[i+1]==='"'){cell+='"';i++}else{quoted=false;closed=true}}else cell+=ch;continue}
  if(text.startsWith(field,i)){pushCell();i+=field.length-1;continue}
  if(rowSep===null&&(ch==='\r'||ch==='\n')){if(ch==='\r'&&text[i+1]==='\n')i++;pushRow();continue}
  if(rowSep!==null&&text.startsWith(rowSep,i)){pushRow();i+=rowSep.length-1;continue}
  if(closed)throw Error(tr('error.afterQuote'));
  if(ch==='"'){if(cell.length)throw Error(tr('error.quote'));quoted=true;continue}
  cell+=ch;
 }
 if(quoted)throw Error(tr('error.unclosed'));
 if(cell||row.length||closed)pushRow();
 return rows;
}
// An export of several decks has a header row with a deck column.
function hasDeckColumn(rows){const first=(rows[0]||[]).map(x=>x.trim().toLowerCase());return ['deck','front','back'].every(x=>first.includes(x))}
function hasLevelColumn(rows){const first=(rows[0]||[]).map(x=>x.trim().toLowerCase());return ['level','front','back'].every(x=>first.includes(x))}
function csvCards(rows,headerMode,field){
 if(!rows.length)throw Error(tr('error.noCards'));
 const allowed=['front','back','hint','note'],first=rows[0].map(x=>x.trim().toLowerCase());
 const decks=headerMode!=='no'&&hasDeckColumn(rows);if(decks)allowed.push('deck');
 const level=headerMode!=='no'&&hasLevelColumn(rows);if(level)allowed.push('level');
 if(rows.some(r=>r.length>4+decks+level))throw Error(tr('error.columns'));
 let headers,hasHeader=headerMode==='yes'||headerMode==='auto'&&(first.includes('front')&&first.includes('back')||first.length>=2&&first.every(x=>allowed.includes(x)));
 if(hasHeader){
  headers=first;
  if(new Set(headers).size!==headers.length||headers.some(x=>!allowed.includes(x))||!headers.includes('front')||!headers.includes('back'))throw Error(tr('error.header'));
  rows=rows.slice(1);
 }else{
  if(first.length<2||first.length>4)throw Error(tr('error.fields'));
  headers=allowed.slice(0,first.length);
 }
 if(!rows.length)throw Error(tr('error.headerOnly'));
 if(!decks&&rows.length>MAX_DECK_CARDS)throw Error(tr('error.deckCards',{n:MAX_DECK_CARDS}));
 let cards=[],seen=new Set(),duplicates=0;const levels=new Map();
 for(const [i,r] of rows.entries()){
  const line=i+(hasHeader?2:1);
  if(r.length!==headers.length)throw Error(tr('error.rowFields',{row:line,fields:r.length,expected:headers.length}));
  const value=k=>(r[headers.indexOf(k)]||'').trim();
  const front=value('front'),back=value('back'),hint=value('hint'),note=value('note');
  if(!front||!back||[front,back,hint,note].some(s=>s.length>500))throw Error(tr('error.rowCell',{row:line}));
  const deck=decks?value('deck').slice(0,100).trim():'',cardLevel=level?value('level').toUpperCase():'';
  if(DECK_LEVELS.includes(cardLevel)&&!levels.has(deck))levels.set(deck,cardLevel);
  const key=JSON.stringify([front,back,hint,note,deck]);if(seen.has(key)){duplicates++;continue}seen.add(key);
  cards.push({id:'c-'+(cards.length+1),front,back,hint,note,...(decks?{deck}:{})});
 }
 return {cards,duplicates,field,hasHeader,...(decks?{decks:true}:{}),...(levels.size?{levels}:{})};
}
function parseCsv(text,options={}){
 if(typeof text!=='string'||text.length>MAX_CSV_BYTES||new Blob([text]).size>MAX_CSV_BYTES)throw Error(tr('error.size'));
 text=text.replace(/^\uFEFF/,'');
 const o={...defaultCsvOptions(),...options};
 const rowSep=o.row==='newline'?null:checkedSeparator(o.row==='custom'?o.customRow:o.row,tr('csv.row'));
 if(!['auto','yes','no'].includes(o.header))throw Error(tr('error.headerOption'));
 if(o.field!=='auto'){
  const field=checkedSeparator(o.field==='custom'?o.customField:o.field==='tab'?'\t':o.field,tr('csv.field'));
  return csvCards(csvRows(text,field,rowSep),o.header,field);
 }
 // Never silently guess when two formats both yield valid cards.
 let valid=[],errors=[];
 for(const field of CSV_SEPARATORS){
  if(rowSep!==null&&(field.startsWith(rowSep)||rowSep.startsWith(field)))continue;
  if(!text.includes(field))continue;
  try{valid.push(csvCards(csvRows(text,field,rowSep),o.header,field))}catch(e){errors.push({field,message:e.message})}
 }
 if(valid.length===1)return valid[0];
 if(valid.length>1){
  const withHeader=valid.filter(x=>x.hasHeader);
  if(o.header!=='no'&&withHeader.length===1)return withHeader[0];
  throw Error(tr('error.ambiguous'));
 }
 throw Error(errors[0]?.message||tr('error.noSeparator'));
}
function csvSelect(id,label,choices,value){
 return '<label class="csv-option" for="'+id+'"><span>'+label+'</span><select id="'+id+'" onchange="csvOptionsChanged()">'+choices.map(([v,n])=>'<option value="'+H(v)+'" '+(v===value?'selected':'')+'>'+H(n)+'</option>').join('')+'</select></label>';
}
function readCsvOptions(){
 const get=(id,fallback)=>document.getElementById(id)?.value||fallback;
 return {field:get('csvField','auto'),row:get('csvRow','newline'),header:get('csvHeader','auto'),customField:get('csvCustomField',''),customRow:get('csvCustomRow','')};
}
function csvOptionsChanged(){
 importOptions=readCsvOptions();
 const f=document.getElementById('csvCustomFieldWrap'),r=document.getElementById('csvCustomRowWrap');
 if(f)f.hidden=importOptions.field!=='custom';if(r)r.hidden=importOptions.row!=='custom';
 invalidateCsvPreview();
}
function invalidateCsvPreview(){
 importDraft=null;importError='';
 const preview=document.getElementById('csvPreview');if(preview)preview.innerHTML='';
}
function renderCsvImport(){
 const o=importOptions;
 const target=getCustom(importTarget);
 main.innerHTML=studyBack(target?.name||tr('set.custom'))+'<h1>'+trh('csv.title')+'</h1><p class="muted">'+trh('csv.hint')+'</p><section class="panel">'+(target?'<p>'+trh('csv.addTo',{name:target.name})+'</p>':'<label for="csvName">'+trh('deck.name')+'</label><input class="search" id="csvName" maxlength="100" placeholder="'+trh('csv.namePlaceholder')+'" oninput="invalidateCsvPreview()" value="'+H(importDraft?.name||'')+'">')+'<div class="row"><button class="small" onclick="pickCsv()">'+trh('csv.chooseFile')+'</button><input id="csvFile" type="file" accept=".csv,.tsv,.txt,text/csv,text/plain,text/tab-separated-values" hidden onchange="readCsvFile(this.files[0])"></div><div class="csv-options">'+csvSelect('csvField',tr('csv.field'),[['auto',tr('csv.auto')],[',',tr('csv.comma')],['tab',tr('csv.tab')],[';',tr('csv.semicolon')],['|',tr('csv.pipe')],['custom',tr('csv.custom')]],o.field)+csvSelect('csvRow',tr('csv.row'),[['newline',tr('csv.newline')],[';',tr('csv.semicolon')],['|',tr('csv.pipe')],['custom',tr('csv.custom')]],o.row)+'</div><label class="csv-option csv-custom" id="csvCustomFieldWrap" '+(o.field==='custom'?'':'hidden')+'>'+trh('csv.customField')+'<input id="csvCustomField" class="search" maxlength="16" oninput="csvOptionsChanged()" value="'+H(o.customField)+'" placeholder="e.g. ::"></label><label class="csv-option csv-custom" id="csvCustomRowWrap" '+(o.row==='custom'?'':'hidden')+'>'+trh('csv.customRow')+'<input id="csvCustomRow" class="search" maxlength="16" oninput="csvOptionsChanged()" value="'+H(o.customRow)+'" placeholder="e.g. ||"></label>'+csvSelect('csvHeader',tr('csv.headerRow'),[['auto',tr('csv.auto')],['yes',tr('csv.headerYes')],['no',tr('csv.headerNo')]],o.header)+'<label for="csvText">'+trh('csv.paste')+'</label><textarea class="backuptext" id="csvText" aria-label="'+trh('csv.content')+'" oninput="invalidateCsvPreview()" placeholder="'+trh('csv.example')+'">'+H(importDraft?.source||'')+'</textarea><button class="small primary" onclick="previewCsv()">'+trh('csv.preview')+'</button></section><div id="csvPreview" role="status" aria-live="polite"></div>';
 if(importDraft||importError)renderCsvPreview();
}
function pickCsv(){if(isNativeAndroid()&&typeof window.ConjuLibreFiles?.pickCsv==='function')window.ConjuLibreFiles.pickCsv();else if(isNativeAndroid())alert(tr('error.noPicker'));else document.getElementById('csvFile').click()}
async function readCsvFile(file){if(!file)return;if(file.size>MAX_CSV_BYTES){receiveCsvError(tr('error.size'));return}try{const bytes=await file.arrayBuffer();receiveNativeCsv(new TextDecoder('utf-8',{fatal:true}).decode(bytes),file.name)}catch(e){receiveCsvError(tr('error.utf8'))}}
function receiveCsvError(message){if(page!=='study'||studyView!=='import')return;importDraft=null;importError=String(message);renderCsvPreview(true)}
function receiveNativeCsv(text,name=''){if(page!=='study'||studyView!=='import')return;let n=importTarget?null:document.getElementById('csvName');if(n&&!n.value&&name)n.value=String(name).replace(/\.(csv|tsv|txt)$/i,'').slice(0,100);document.getElementById('csvText').value=text;previewCsv()}
function importName(){return getCustom(importTarget)?.name||document.getElementById('csvName').value.trim()}
// When adding to a deck, leave out cards it already has.
function newCards(parsed){
 const key=c=>JSON.stringify([c.front,c.back,c.hint,c.note]),target=getCustom(importTarget);if(!target)return parsed;
 const have=new Set(target.cards.map(key)),cards=[];
 for(const {deck,...c} of parsed.cards)if(!have.has(key(c))){have.add(key(c));cards.push(c)}
 if(!cards.length)throw Error(tr('csv.nothingNew'));
 return {...parsed,decks:false,cards,duplicates:parsed.duplicates+parsed.cards.length-cards.length};
}
function previewCsv(){
 importError='';let source=document.getElementById('csvText').value,name=importName();importOptions=readCsvOptions();
 try{const parsed=newCards(parseCsv(source,importOptions));if(!parsed.decks&&(!name||name.length>100))throw Error(tr('error.deckName'));importDraft={...parsed,name,source,options:JSON.stringify(importOptions)}}catch(e){importDraft=null;importError=e.message}
 document.activeElement?.blur?.();renderCsvPreview(true);
}
function renderCsvPreview(scroll=false){
 const d=importDraft,box=document.getElementById('csvPreview');if(!box)return;
 box.innerHTML=importError?'<p class="panel csv-error" role="alert">'+H(importError)+'</p>':d?'<section class="panel"><div class="row"><h2>'+trh('csv.ready',{n:d.cards.length})+'</h2><button class="primary" onclick="commitCsv()">'+trh(importTarget?'csv.add':d.decks?'csv.createDecks':'csv.create')+'</button></div><p class="muted">'+(d.decks?trh('set.decks',{n:deckGroups(d).size})+' · ':'')+H(separatorLabel(d.field))+' · '+(d.hasHeader?tr('csv.headerDetected'):tr('csv.headerNo'))+'</p>'+(d.duplicates?'<p class="muted">'+trh('csv.duplicates',{n:d.duplicates})+'</p>':'')+d.cards.slice(0,5).map(c=>'<div class="csv-preview-row"><strong>'+H(c.front)+'</strong><span>'+H(c.back)+'</span></div>').join('')+(d.cards.length>5?'<p class="muted">'+trh('csv.firstFive')+'</p>':'')+'</section>':'';
 if(scroll)box.scrollIntoView?.({block:'start',behavior:'auto'});
}
function deckGroups(draft){
 const groups=new Map();for(const {deck,...c} of draft.cards){const name=deck||draft.name||tr('deck.untitled');groups.set(name,[...(groups.get(name)||[]),c])}
 return groups;
}
// The level of a deck being imported. Rows without a deck name belong to the draft's own name.
function draftLevel(draft,name){return draft.levels?.get(name)||(name===(draft.name||tr('deck.untitled'))?draft.levels?.get('')||importLevel:'')}
function commitDecks(draft){
 const decks=[...deckGroups(draft)].map(([name,cards],i)=>({id:newDeckId()+'-'+i,name,cards,archived:false,created:Date.now()-i,...levelField(draftLevel(draft,name))}));
 try{validateStudy({...state.study,decks:[...state.study.decks,...decks]})}catch(e){importError=e.message;renderCsvPreview(true);return}
 if(updateCustom(data=>{data.decks.push(...decks)})){importDraft=null;importError='';importedDeck='*';customQuery='';showArchived=false;if(!goBack())openStudyView('custom')}
}
function commitCsv(){
 let d=importDraft;if(!d)return;
 if(importName()!==d.name||document.getElementById('csvText').value!==d.source||JSON.stringify(readCsvOptions())!==d.options){previewCsv();return}
 if(d.decks){commitDecks(d);return}
 const target=getCustom(importTarget),id=target?.id||newDeckId();
 if(target&&target.cards.length+d.cards.length>MAX_DECK_CARDS){importError=tr('error.deckCards',{n:MAX_DECK_CARDS});renderCsvPreview(true);return}
 const make=cardIdMaker(new Set([...(target?.cards.map(c=>c.id)||[]),...Object.keys(track(id).cards)])),added=target?d.cards.map(c=>({...c,id:make()})):d.cards;
 const deck=target?{...target,cards:[...target.cards,...added]}:{id,name:d.name,cards:added,archived:false,created:Date.now(),...levelField(draftLevel(d,d.name))};
 const decks=target?state.study.decks.map(x=>x.id===id?deck:x):[...state.study.decks,deck];
 try{validateStudy({...state.study,decks})}catch(e){importError=e.message;renderCsvPreview(true);return}
 if(updateCustom(data=>{data.decks=decks})){
  importDraft=null;importError='';importedDeck=id;customQuery='';showArchived=false;if(!goBack())openStudyView('custom');
  if(target){
   const ids=new Set(added.map(c=>c.id));forgetCurrentCard(id);
   offerDeckUndo('undo.imported',()=>{
    if(!getCustom(id))return;commitEditor();
    if(getCustom(id).cards.every(c=>ids.has(c.id)))return;
    if(!updateCustom(data=>{const x=getCustom(id,data),p=data.progress[id];x.cards=x.cards.filter(c=>!ids.has(c.id));if(p)for(const k of ids)delete p.cards[k]}))return;
    forgetCurrentCard(id);
    if(editor?.id===id){startDeckEditor(id);renderDeckEditor()}else refreshDeckScreens();
   });
  }
 }
}
function csvQuote(v){v=String(v??'');return /[,"\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
// Several decks share one file. Importing it creates the decks again.
function decksCsv(ids){
 const names=new Set(),level=ids.some(id=>getCustom(id)?.level),rows=ids.map(id=>getCustom(id)).filter(Boolean).flatMap(d=>{
  let name=d.name,n=2;while(names.has(name))name=d.name.slice(0,94)+' ('+n+++')';names.add(name);
  return d.cards.map(c=>[name,c.front,c.back,c.hint,c.note,...(level?[d.level]:[])].map(csvQuote).join(','));
 });
 return 'deck,front,back,hint,note'+(level?',level':'')+'\r\n'+rows.join('\r\n')+'\r\n';
}
function deckCsv(id){
 const d=getCustom(id);if(!d)throw Error('Deck not found.');
 const keys=d.cards.some(c=>c.hint||c.note)?['front','back','hint','note']:['front','back'];
 if(d.level)keys.push('level');
 return keys.join(',')+'\r\n'+d.cards.map(c=>keys.map(k=>csvQuote(k==='level'?d.level:c[k])).join(',')).join('\r\n')+'\r\n';
}
function deckCsvFilename(id){return (getCustom(id).name.replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').trim().slice(0,80)||'flashcards')+'.csv'}
function deckExportStatus(id,message){const el=document.getElementById('export-status-'+id);if(el)el.textContent=message}
function openDeckExport(id){
 const d=getCustom(id),box=document.getElementById('export-'+id);if(!d||!box)return;
 if(!box.hidden){box.hidden=true;return}
 box.hidden=false;box.innerHTML='<p class="muted">'+trh('export.hint')+'</p><div class="deck-actions"><button class="small" onclick="saveDeckCsv(\''+id+'\')">'+trh('export.save')+'</button><button class="small" onclick="copyDeckCsv(\''+id+'\')">'+trh('export.copy')+'</button></div><p class="muted" role="status" id="export-status-'+id+'"></p><textarea class="backuptext csv-export-text" id="export-text-'+id+'" aria-label="'+trh('export.label')+'" readonly hidden></textarea>';
 box.scrollIntoView?.({block:'nearest'});
}
function selectDeckCsv(id,text){
 const el=document.getElementById('export-text-'+id);if(!el)return;
 el.hidden=false;el.value=text;el.focus();el.select();el.scrollIntoView?.({block:'nearest'});
 deckExportStatus(id,tr('export.selected'));
}
async function copyDeckCsv(id){
 let text;try{text=deckCsv(id)}catch(e){return}
 if(isNativeAndroid()&&typeof window.ConjuLibreFiles?.copyCsv==='function'&&new Blob([text]).size<=128*1024){window.ConjuLibreFiles.copyCsv(text);return}
 try{if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(text);deckExportStatus(id,tr('export.copied'))}catch(e){selectDeckCsv(id,text)}
}
async function saveDeckCsv(id){
 let text,name;try{text=deckCsv(id);name=deckCsvFilename(id)}catch(e){return}
 if(isNativeAndroid()){
  if(typeof window.ConjuLibreFiles?.exportCsv==='function'){window.ConjuLibreFiles.exportCsv(name,text);return}
  selectDeckCsv(id,text);deckExportStatus(id,tr('export.unavailable'));return;
 }
 downloadCsv(name,text);
}
function saveCsvText(name,text){
 if(isNativeAndroid()&&typeof window.ConjuLibreFiles?.exportCsv==='function')window.ConjuLibreFiles.exportCsv(name,text);else downloadCsv(name,text);
}
function downloadCsv(name,text){downloadBlob(name,new Blob([text],{type:'text/csv;charset=utf-8'}))}
function downloadBlob(name,blob){
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
// A small ZIP writer: files are stored uncompressed, with UTF-8 names.
function crc32(bytes){
 let crc=-1;for(const b of bytes){crc^=b;for(let i=0;i<8;i++)crc=crc>>>1^(crc&1?0xedb88320:0)}
 return ~crc>>>0;
}
function zipFiles(files){
 const encoder=new TextEncoder(),now=new Date(),time=now.getHours()<<11|now.getMinutes()<<5|now.getSeconds()>>1,date=now.getFullYear()-1980<<9|now.getMonth()+1<<5|now.getDate();
 const parts=[],central=[];let offset=0,size=0;
 const record=(signature,fields)=>{const v=new DataView(new ArrayBuffer(4+fields.reduce((n,[bytes])=>n+bytes,0)));v.setUint32(0,signature,true);let at=4;for(const [bytes,value] of fields){if(bytes===2)v.setUint16(at,value,true);else v.setUint32(at,value,true);at+=bytes}return new Uint8Array(v.buffer)};
 for(const [name,text] of files){
  const n=encoder.encode(name),data=encoder.encode(text),common=[[2,20],[2,0x800],[2,0],[2,time],[2,date],[4,crc32(data)],[4,data.length],[4,data.length],[2,n.length],[2,0]];
  const local=record(0x04034b50,common),entry=record(0x02014b50,[[2,20],...common,[2,0],[2,0],[2,0],[4,0],[4,offset]]);
  parts.push(local,n,data);central.push(entry,n);offset+=local.length+n.length+data.length;size+=entry.length+n.length;
 }
 parts.push(...central,record(0x06054b50,[[2,0],[2,0],[2,files.length],[2,files.length],[4,size],[4,offset],[2,0]]));
 const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let at=0;for(const p of parts){out.set(p,at);at+=p.length}
 return out;
}
function decksZip(ids){
 const used=new Set();
 return zipFiles(ids.map(id=>{
  const base=deckCsvFilename(id).slice(0,-4);let name=base,n=2;while(used.has(name.toLowerCase()))name=base+' ('+n+++')';
  used.add(name.toLowerCase());return [name+'.csv',deckCsv(id)];
 }));
}
function saveZip(name,bytes){
 if(!isNativeAndroid()){downloadBlob(name,new Blob([bytes],{type:'application/zip'}));return}
 let text='';for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));
 if(typeof window.ConjuLibreFiles?.exportZip==='function')window.ConjuLibreFiles.exportZip(name,btoa(text));
}
