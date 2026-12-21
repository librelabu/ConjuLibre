// SPDX-License-Identifier: GPL-3.0-only
// Text imports, preview, export and copy.
// Delimited text importer: explicit separators, quoted multiline cells, escaped
// quotes, CRLF and BOM. Values are always treated as plain text.
const CSV_SEPARATORS=[',','\t',';','|'];
function defaultCsvOptions(){return {field:'auto',row:'newline',header:'auto',customField:'',customRow:''}}
function separatorLabel(s){return {',':'Comma','\t':'Tab',';':'Semicolon','|':'Pipe'}[s]||'Custom separator'}
function checkedSeparator(s,name){
 if(typeof s!=='string'||!s.length||s.length>16||/[\r\n"\u0000]/.test(s))throw Error(name+' must contain 1–16 characters, without quotes or line breaks.');
 return s;
}
function csvRows(text,field,rowSep){
 if(rowSep!==null&&(field.startsWith(rowSep)||rowSep.startsWith(field)))throw Error('Field and card separators must be different and cannot overlap.');
 let rows=[],row=[],cell='',quoted=false,closed=false;
 function pushCell(){if(row.length>=4)throw Error('A card can have at most four columns. Check the field separator or quote text containing it.');row.push(cell);cell='';closed=false}
 function pushRow(){pushCell();if(row.some(v=>v.trim()))rows.push(row);row=[];if(rows.length>MAX_DECK_CARDS+1)throw Error('A deck can have at most '+MAX_DECK_CARDS+' cards.')}
 for(let i=0;i<text.length;i++){
  const ch=text[i];
  if(quoted){if(ch==='"'){if(text[i+1]==='"'){cell+='"';i++}else{quoted=false;closed=true}}else cell+=ch;continue}
  if(text.startsWith(field,i)){pushCell();i+=field.length-1;continue}
  if(rowSep===null&&(ch==='\r'||ch==='\n')){if(ch==='\r'&&text[i+1]==='\n')i++;pushRow();continue}
  if(rowSep!==null&&text.startsWith(rowSep,i)){pushRow();i+=rowSep.length-1;continue}
  if(closed)throw Error('Unexpected text after a quoted field.');
  if(ch==='"'){if(cell.length)throw Error('Unexpected quote. Wrap fields containing quotes in double quotes, and double any literal quote.');quoted=true;continue}
  cell+=ch;
 }
 if(quoted)throw Error('Unclosed quote in imported text.');
 if(cell||row.length||closed)pushRow();
 return rows;
}
function csvCards(rows,headerMode,field){
 if(!rows.length)throw Error('Paste or choose at least one card.');
 const allowed=['front','back','hint','note'],first=rows[0].map(x=>x.trim().toLowerCase());
 let headers,hasHeader=headerMode==='yes'||headerMode==='auto'&&(first.includes('front')&&first.includes('back')||first.length>=2&&first.every(x=>allowed.includes(x)));
 if(hasHeader){
  headers=first;
  if(new Set(headers).size!==headers.length||headers.some(x=>!allowed.includes(x))||!headers.includes('front')||!headers.includes('back'))throw Error('Header names must be front, back and optionally hint, note. If the first row is a card, choose No header.');
  rows=rows.slice(1);
 }else{
  if(first.length<2||first.length>4)throw Error('Each card needs two to four fields: front, back, optional hint and note. Check the separators.');
  headers=allowed.slice(0,first.length);
 }
 if(!rows.length)throw Error('Include at least one card after the header.');
 if(rows.length>MAX_DECK_CARDS)throw Error('A deck can have at most '+MAX_DECK_CARDS+' cards.');
 let cards=[],seen=new Set(),duplicates=0;
 for(const [i,r] of rows.entries()){
  const line=i+(hasHeader?2:1);
  if(r.length!==headers.length)throw Error('Card row '+line+' has '+r.length+' fields; expected '+headers.length+'. Check the separators or quote a field containing a separator.');
  const value=k=>(r[headers.indexOf(k)]||'').trim();
  const front=value('front'),back=value('back'),hint=value('hint'),note=value('note');
  if(!front||!back||[front,back,hint,note].some(s=>s.length>500))throw Error('Row '+line+': front and back are required; each cell must be at most 500 characters.');
  const key=JSON.stringify([front,back,hint,note]);if(seen.has(key)){duplicates++;continue}seen.add(key);
  cards.push({id:'c-'+(cards.length+1),front,back,hint,note});
 }
 return {cards,duplicates,field,hasHeader};
}
function parseCsv(text,options={}){
 if(typeof text!=='string'||text.length>MAX_CSV_BYTES||new Blob([text]).size>MAX_CSV_BYTES)throw Error('Import text must be no larger than 4 MB.');
 text=text.replace(/^\uFEFF/,'');
 const o={...defaultCsvOptions(),...options};
 const rowSep=o.row==='newline'?null:checkedSeparator(o.row==='custom'?o.customRow:o.row,'Card separator');
 if(!['auto','yes','no'].includes(o.header))throw Error('Invalid header option.');
 if(o.field!=='auto'){
  const field=checkedSeparator(o.field==='custom'?o.customField:o.field==='tab'?'\t':o.field,'Field separator');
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
  throw Error('More than one field separator fits this text. Select the separator explicitly.');
 }
 throw Error(errors[0]?.message||'No field separator detected. Choose a separator and paste at least one front/back pair.');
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
 main.innerHTML=studyBack('My Decks')+'<h1>Import cards</h1><p class="muted">Paste text or choose a UTF-8 file. Headers are optional. Fields: front, back, optional hint and note. Up to 2,000 cards and 4 MB per import.</p><section class="panel"><label for="csvName">Deck name</label><input class="search" id="csvName" maxlength="100" placeholder="My vocabulary" oninput="invalidateCsvPreview()" value="'+H(importDraft?.name||'')+'"><div class="row"><button class="small" onclick="pickCsv()">Choose file</button><input id="csvFile" type="file" accept=".csv,.tsv,.txt,text/csv,text/plain,text/tab-separated-values" hidden onchange="readCsvFile(this.files[0])"></div><div class="csv-options">'+csvSelect('csvField','Field separator',[['auto','Auto detect'],[',','Comma'],['tab','Tab'],[';','Semicolon'],['|','Pipe'],['custom','Custom']],o.field)+csvSelect('csvRow','Card separator',[['newline','New line'],[';','Semicolon'],['|','Pipe'],['custom','Custom']],o.row)+'</div><label class="csv-option csv-custom" id="csvCustomFieldWrap" '+(o.field==='custom'?'':'hidden')+'>Custom field separator<input id="csvCustomField" class="search" maxlength="16" oninput="csvOptionsChanged()" value="'+H(o.customField)+'" placeholder="e.g. ::"></label><label class="csv-option csv-custom" id="csvCustomRowWrap" '+(o.row==='custom'?'':'hidden')+'>Custom card separator<input id="csvCustomRow" class="search" maxlength="16" oninput="csvOptionsChanged()" value="'+H(o.customRow)+'" placeholder="e.g. ||"></label>'+csvSelect('csvHeader','Header row',[['auto','Auto detect'],['yes','First row is header'],['no','No header']],o.header)+'<label for="csvText">Paste cards</label><textarea class="backuptext" id="csvText" aria-label="CSV content" oninput="invalidateCsvPreview()" placeholder="la salud,health&#10;la enfermedad,illness">'+H(importDraft?.source||'')+'</textarea><button class="small primary" onclick="previewCsv()">Preview cards</button></section><div id="csvPreview" role="status" aria-live="polite"></div>';
 if(importDraft||importError)renderCsvPreview();
}
function pickCsv(){if(isNativeAndroid()&&typeof window.ConjuLibreFiles?.pickCsv==='function')window.ConjuLibreFiles.pickCsv();else if(isNativeAndroid())alert('Paste text below instead. File picking is unavailable in this Android build.');else document.getElementById('csvFile').click()}
async function readCsvFile(file){if(!file)return;if(file.size>MAX_CSV_BYTES){receiveCsvError('Import text must be no larger than 4 MB.');return}try{const bytes=await file.arrayBuffer();receiveNativeCsv(new TextDecoder('utf-8',{fatal:true}).decode(bytes),file.name)}catch(e){receiveCsvError('Could not read the file as UTF-8 text.')}}
function receiveCsvError(message){if(page!=='study'||studyView!=='import')return;importDraft=null;importError=String(message);renderCsvPreview(true)}
function receiveNativeCsv(text,name=''){if(page!=='study'||studyView!=='import')return;let n=document.getElementById('csvName');if(!n.value&&name)n.value=String(name).replace(/\.(csv|tsv|txt)$/i,'').slice(0,100);document.getElementById('csvText').value=text;previewCsv()}
function previewCsv(){
 importError='';let source=document.getElementById('csvText').value,name=document.getElementById('csvName').value.trim();importOptions=readCsvOptions();
 try{if(!name||name.length>100)throw Error('Enter a deck name of 1–100 characters.');importDraft={...parseCsv(source,importOptions),name,source,options:JSON.stringify(importOptions)}}catch(e){importDraft=null;importError=e.message}
 document.activeElement?.blur?.();renderCsvPreview(true);
}
function renderCsvPreview(scroll=false){
 const d=importDraft,box=document.getElementById('csvPreview');if(!box)return;
 box.innerHTML=importError?'<p class="panel csv-error" role="alert">'+H(importError)+'</p>':d?'<section class="panel"><div class="row"><h2>'+d.cards.length+' cards ready</h2><button class="primary" onclick="commitCsv()">Create deck</button></div><p class="muted">'+H(separatorLabel(d.field))+' · '+(d.hasHeader?'Header detected':'No header')+'</p>'+(d.duplicates?'<p class="muted">'+d.duplicates+' exact duplicate rows skipped.</p>':'')+d.cards.slice(0,5).map(c=>'<div class="csv-preview-row"><strong>'+H(c.front)+'</strong><span>'+H(c.back)+'</span></div>').join('')+(d.cards.length>5?'<p class="muted">Showing the first five cards.</p>':'')+'</section>':'';
 if(scroll)box.scrollIntoView?.({block:'start',behavior:'auto'});
}
function commitCsv(){
 let d=importDraft;if(!d)return;
 if(document.getElementById('csvName').value.trim()!==d.name||document.getElementById('csvText').value!==d.source||JSON.stringify(readCsvOptions())!==d.options){previewCsv();return}
 let id='custom:d-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);while(getCustom(id))id+='x';
 let deck={id,name:d.name,cards:d.cards,archived:false,created:Date.now()};
 try{validateStudy({...state.study,decks:[...state.study.decks,deck]})}catch(e){importError=e.message;renderCsvPreview(true);return}
 if(updateCustom(data=>data.decks.push(deck))){importDraft=null;importError='';customQuery='';showArchived=false;if(!goBack())openStudyView('custom')}
}
function deckCsv(id){
 const d=getCustom(id);if(!d)throw Error('Deck not found.');
 const keys=d.cards.some(c=>c.hint||c.note)?['front','back','hint','note']:['front','back'];
 const quote=v=>{v=String(v??'');return /[,"\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
 return keys.join(',')+'\r\n'+d.cards.map(c=>keys.map(k=>quote(c[k])).join(',')).join('\r\n')+'\r\n';
}
function deckCsvFilename(id){return (getCustom(id).name.replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').trim().slice(0,80)||'flashcards')+'.csv'}
function deckExportStatus(id,message){const el=document.getElementById('export-status-'+id);if(el)el.textContent=message}
function openDeckExport(id){
 const d=getCustom(id),box=document.getElementById('export-'+id);if(!d||!box)return;
 if(!box.hidden){box.hidden=true;return}
 box.hidden=false;box.innerHTML='<p class="muted">Export cards only. Progress and rankings stay on this device.</p><div class="deck-actions"><button class="small" onclick="saveDeckCsv(\''+id+'\')">Save CSV</button><button class="small" onclick="copyDeckCsv(\''+id+'\')">Copy CSV</button></div><p class="muted" role="status" id="export-status-'+id+'"></p><textarea class="backuptext csv-export-text" id="export-text-'+id+'" aria-label="Deck CSV text" readonly hidden></textarea>';
 box.scrollIntoView?.({block:'nearest'});
}
function selectDeckCsv(id,text){
 const el=document.getElementById('export-text-'+id);if(!el)return;
 el.hidden=false;el.value=text;el.focus();el.select();el.scrollIntoView?.({block:'nearest'});
 deckExportStatus(id,'Text selected. Use your device’s Copy command.');
}
async function copyDeckCsv(id){
 let text;try{text=deckCsv(id)}catch(e){return}
 if(isNativeAndroid()&&typeof window.ConjuLibreFiles?.copyCsv==='function'&&new Blob([text]).size<=128*1024){window.ConjuLibreFiles.copyCsv(text);return}
 try{if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(text);deckExportStatus(id,'Copied CSV.')}catch(e){selectDeckCsv(id,text)}
}
async function saveDeckCsv(id){
 let text,name;try{text=deckCsv(id);name=deckCsvFilename(id)}catch(e){return}
 if(isNativeAndroid()){
  if(typeof window.ConjuLibreFiles?.exportCsv==='function'){window.ConjuLibreFiles.exportCsv(name,text);return}
  selectDeckCsv(id,text);deckExportStatus(id,'File export is unavailable in this build. Copy the selected CSV text instead.');return;
 }
 const blob=new Blob([text],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
