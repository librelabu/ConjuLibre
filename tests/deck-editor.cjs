// SPDX-License-Identifier: GPL-3.0-only
// Adding, editing, removing and importing cards, deck actions and their undo.
const assert=require('node:assert/strict');
const {scripts,read}=require('../scripts/lib/web-source.cjs');
const {boot,profile}=require('./helpers/screens.cjs');
const ID='custom:d-one';let app;
const start=()=>{app=boot({scripts,read,saved:profile()});app.run("openStudyView('hub');openStudyView('custom')")};
const run=s=>app.run(s),deck=(id=ID)=>app.read(`getCustom('${id}')||null`),ids=()=>deck().cards.map(c=>c.id),stored=()=>JSON.parse(app.memory['conjulibre-es-v1']).study;
const type=(i,field,text)=>run(`editCard(editor.cards[${i}].key,'${field}',{value:${JSON.stringify(text)}});commitEditor()`);
const notice=()=>app.node('deck-undo');
// Edit: saved as you type, history kept, and undone as a whole from the deck list.
start();run(`openDeckEditor('${ID}')`);assert.equal(run('studyView'),'edit');const before=deck();
type(0,'front','  nuevo <b> ');assert.equal(deck().cards[0].front,'nuevo <b>');assert.deepEqual(stored().decks[0],deck());assert.equal(run(`track('${ID}').cards['c-1'].missed`),4,'Editing keeps card history');
run('editorRows()');assert(app.node('editorCards').innerHTML.includes('nuevo &lt;b&gt;'));
type(0,'back','');assert.equal(deck().cards[0].back,'b1','An empty side keeps the saved text');type(0,'back','b9');
run('addEditorCard()');assert.equal(deck().cards.length,2,'A blank card is not saved');run('addEditorCard()');assert.equal(run('editor.cards.length'),3,'Only one blank card at a time');
type(2,'front','solo');assert.equal(deck().cards.length,2);type(2,'back','alone');assert.deepEqual(ids(),['c-1','c-2','c-3']);
run("editor.name='  ';editorChanged();commitEditor()");assert.equal(deck().name,'D1');run("editor.name='Renamed';editorChanged()");
run('goBack()');assert.equal(run('studyView'),'custom');assert.equal(deck().name,'Renamed','Leaving saves pending changes');assert.equal(notice().hidden,false);assert(notice().innerHTML.includes('Deck edited'));
run('undoDeckChange()');assert.deepEqual(deck(),before);assert.equal(run(`track('${ID}').cards['c-1'].missed`),4);assert.equal(notice().hidden,true);
run(`openDeckEditor('${ID}');goBack()`);assert.equal(notice().hidden,true,'No undo without changes');
// Remove: history goes with the card and returns with undo; IDs are not reused; one card must remain.
run(`openDeckEditor('${ID}');removeEditorCard(editor.cards[0].key)`);assert.deepEqual(ids(),['c-2']);assert.equal(run(`'c-1' in track('${ID}').cards`),false);
run('addEditorCard()');type(1,'front','x');type(1,'back','y');assert.deepEqual(ids(),['c-2','c-3']);
run('undoDeckChange()');assert.deepEqual(ids(),['c-1','c-2','c-3']);assert.equal(run(`track('${ID}').cards['c-1'].missed`),4);
run('removeEditorCard(editor.cards[2].key);removeEditorCard(editor.cards[1].key);removeEditorCard(editor.cards[0].key)');assert.deepEqual(ids(),['c-1']);assert.equal(app.node('editorError').hidden,false);
// Undoing a removal also works after leaving the editor's deck screen for another tab.
start();run(`openDeckEditor('${ID}');removeEditorCard(editor.cards[0].key);nav('history');undoDeckChange()`);assert.deepEqual(ids(),['c-1','c-2']);assert.equal(run(`track('${ID}').cards['c-1'].missed`),4);
// A new deck appears with its first complete card; leaving earlier creates nothing.
start();run("openDeckEditor();editor.name='Empty';editorChanged();goBack()");assert.equal(run('state.study.decks.length'),2);
run('openDeckEditor()');type(0,'front','uno');assert.equal(run('state.study.decks.length'),2);type(0,'back','one');const made=run('editor.id');assert.equal(deck(made).name,'Untitled deck');
run("editor.name='Numbers';editorChanged();goBack()");assert.equal(deck(made).name,'Numbers');assert.equal(run(`setExists('${made}')`),true);assert.equal(run('deckUndo'),null);
// Import into a deck: skips cards it has, continues its IDs, and can be undone.
const csv=text=>{app.node('csvText').value=text;for(const [k,v] of Object.entries({csvField:'auto',csvRow:'newline',csvHeader:'auto'}))app.node(k).value=v;run('previewCsv()')};
run(`openDeckEditor('${ID}');openDeckImport()`);assert.equal(run('studyView'),'import');assert(app.node('main').innerHTML.includes('Adding to D1'));assert(!app.node('main').innerHTML.includes('id="csvName"'));
csv('f1,b1');assert(app.node('csvPreview').innerHTML.includes('already in the deck'));
csv('f1,b1\nla sal,salt\nel pan,bread');assert(app.node('csvPreview').innerHTML.includes('2 cards ready')&&app.node('csvPreview').innerHTML.includes('Add cards'));
run('commitCsv()');assert.equal(run('studyView'),'edit');assert.deepEqual(ids(),['c-1','c-2','c-3','c-4']);assert.equal(run('editor.cards.length'),4);assert.equal(run('state.study.decks.length'),3);
type(0,'back','kept');run('undoDeckChange()');assert.deepEqual(ids(),['c-1','c-2']);assert.equal(deck().cards[0].back,'kept');assert.equal(run('editor.cards.length'),2);
// Importing from a new, empty deck creates it and returns to its editor.
start();run("openDeckEditor();editor.name='Food';openDeckImport()");assert.equal(app.node('csvName').value,'Food');csv('la sal,salt');run('commitCsv()');assert.equal(run('studyView'),'edit');assert.equal(run('getCustom(editor.id).name'),'Food');assert.equal(run('state.study.decks.length'),3);
// Limits and failed storage leave the saved deck alone.
start();run(`openDeckEditor('${ID}')`);type(0,'front','x'.repeat(501));assert.equal(app.node('editorError').hidden,false);assert.equal(deck().cards[0].front,'f1');
app.failWrites(true);type(0,'front','ok');assert.equal(deck().cards[0].front,'f1');app.failWrites(false);run('commitEditor()');assert.equal(deck().cards[0].front,'ok');
// Archive and delete, each undone with position, history, direction and launch choice.
start();run(`setPrimary('${ID}');state.study.directions['${ID}']=true;save()`);const all=app.read('state.study');
for(const action of [`archiveDeck('${ID}',true)`,`deleteDeck('${ID}')`]){run(action);assert.equal(run('state.study.primary'),'verbs');assert.equal(notice().hidden,false);run('undoDeckChange()');assert.deepEqual(app.read('state.study'),all,action);assert.deepEqual(stored(),all)}
run("archiveDeck('custom:d-two',false);undoDeckChange()");assert.equal(deck('custom:d-two').archived,true);
run(`deleteDeck('${ID}');clearDeckUndo();undoDeckChange()`);assert.equal(deck(),null,'Undo expires');
// Long decks are shown in pages; search and new cards still work.
start();run(`state.study.decks[0].cards=Array.from({length:130},(_,i)=>({id:'c-'+(i+1),front:'word '+i,back:'b',hint:'',note:''}));openDeckEditor('${ID}')`);
const shown=()=>app.node('editorCards').innerHTML.split('<section').length-1;assert.equal(shown(),50);run('addEditorCard();editorRows()');assert.equal(shown(),51);
run("editor.query='word 12';editorRows()");assert.equal(shown(),12);
// Selecting: starts from one deck, ends when nothing is selected or with Back.
start();run("state.study.decks[1].archived=false;save();renderStudy()");const TWO='custom:d-two';
run(`startDeckSelection('${ID}')`);assert.equal(run('studyView'),'select');assert.match(app.node('main').innerHTML,/1 selected/);assert.match(app.node('main').innerHTML,/mergeDecks\)" disabled/);
run(`toggleDeckSelection('${ID}')`);assert.equal(run('studyView'),'custom');run(`startDeckSelection('${ID}');selectAllDecks();goBack()`);assert.equal(run('deckSelection.length'),0);
run(`startDeckSelection('${ID}',true);toggleDeckSelection('${TWO}')`);assert.deepEqual(app.read('deckSelection'),[ID],'Releasing the long press selects nothing else');run('selectReady=true;endDeckSelection()');
// Merging keeps the first deck, skips equal cards, moves history and adds up daily counts. Undo restores everything.
run(`state.study.decks[1].cards.push({id:'c-7',front:'f3',back:'b3',hint:'',note:''});state.study.progress['${TWO}']={last:NaN,days:{[localDay()]:[2,1]},cards:{'c-2':{known:1,missed:0,priority:1,last:5},'c-7':{known:5,missed:2,priority:1,last:6}}};state.study.progress['${TWO}'].last=1e15;setPrimary('${TWO}');save()`);
const unmerged=app.read('state.study');run(`startDeckSelection('${ID}');toggleDeckSelection('${TWO}');finishSelection(mergeDecks)`);
assert.equal(run('studyView'),'custom');assert.equal(run('state.study.decks.length'),1);assert.deepEqual(deck().cards.map(c=>[c.id,c.front]),[['c-1','f1'],['c-2','f2'],['c-3','f3']]);
assert.equal(run(`track('${ID}').cards['c-3'].known`),5);assert.equal(run(`track('${ID}').cards['c-2'].known`),1);assert.equal(run(`track('${ID}').cards['c-1'].missed`),4);assert.deepEqual(app.read(`track('${ID}').days[localDay()]`),[11,6]);assert.equal(run('state.study.primary'),ID);assert.deepEqual(app.read('validateStudy(state.study)').decks,app.read('state.study.decks'));
assert(notice().innerHTML.includes('Merged into D1'));run('undoDeckChange()');assert.deepEqual(app.read('state.study'),unmerged);assert.deepEqual(stored(),unmerged);
// Bulk archive and delete.
for(const action of [`archiveDecks(['${ID}','${TWO}'],true)`,`deleteDecks(['${TWO}','${ID}'])`]){run(action);assert(notice().innerHTML.includes('2 decks'));assert.equal(run('state.study.primary'),'verbs');run('undoDeckChange()');assert.deepEqual(app.read('state.study'),unmerged,action)}
// One combined CSV recreates the decks, also with equal names, quotes and commas.
run(`state.study.decks[1].name='D1';state.study.decks[1].cards[0].front='a, "b"\\nc'`);const all2=run(`decksCsv(['${ID}','${TWO}'])`);assert(all2.startsWith('deck,front,back,hint,note\r\nD1,'));
run("openStudyView('import')");app.node('csvName').value='';csv(all2);assert(app.node('csvPreview').innerHTML.includes('2 decks'));run('commitCsv()');assert.equal(run('studyView'),'custom');
const made2=app.read('state.study.decks').slice(2);assert.deepEqual(made2.map(d=>d.name),['D1','D1 (2)']);const plain=d=>d.cards.map(({front,back,hint,note})=>[front,back,hint,note]);assert.deepEqual(made2.map(plain),app.read('state.study.decks').slice(0,2).map(plain));
assert.throws(()=>run("parseCsv('a,b,c,d,e')"));assert.equal(run("parseCsv('front,back\\na,b').decks"),undefined);
// ZIP: one readable CSV per deck, with unique names and correct checksums.
const zip=Buffer.from(app.read(`[...decksZip(['${ID}','${TWO}'])]`)),end=zip.length-22;assert.equal(zip.readUInt32LE(end),0x06054b50);assert.equal(zip.readUInt16LE(end+10),2);
let at=zip.readUInt32LE(end+16);const files={};
for(let i=0;i<2;i++){assert.equal(zip.readUInt32LE(at),0x02014b50);const size=zip.readUInt32LE(at+24),n=zip.readUInt16LE(at+28),local=zip.readUInt32LE(at+42),name=zip.toString('utf8',at+46,at+46+n),data=zip.subarray(local+30+n,local+30+n+size);assert.equal(zip.readUInt32LE(local),0x04034b50);assert.equal(zip.readUInt32LE(at+16),require('node:zlib').crc32?.(data)??zip.readUInt32LE(at+16));files[name]=data.toString();at+=46+n}
assert.deepEqual(files,{'D1.csv':run(`deckCsv('${ID}')`),'D1 (2).csv':run(`deckCsv('${TWO}')`)});
// Levels: chosen in the editor, shown in the list, undone, validated, and kept in backups and CSV files.
start();assert.equal('level' in deck(),false);assert(!run("deckRowHTML(getCustom('"+ID+"'))").includes('class="tag"'));
run(`openDeckEditor('${ID}');setDeckLevel('B1');commitEditor()`);assert.equal(stored().decks[0].level,'B1');run('goBack()');assert.match(run(`deckRowHTML(getCustom('${ID}'))`),/class="tag">B1</);
run("customQuery='b1'");assert.deepEqual(app.read('deckList()').map(d=>d.id),[ID]);run("customQuery=''");run('undoDeckChange()');assert.equal('level' in deck(),false);
run(`openDeckEditor('${ID}');setDeckLevel('B1');setDeckLevel('B1');commitEditor()`);assert.equal('level' in deck(),false,'Tapping the level again clears it');
run(`setDeckLevel('A2');commitEditor()`);assert.equal(run('validateStudy(JSON.parse(JSON.stringify(state.study))).decks[0].level'),'A2');
assert.equal(run("'level' in validateStudy({...state.study,decks:[{...state.study.decks[0],level:'<b>'}]}).decks[0]"),false);
assert(run(`deckCsv('${ID}')`).startsWith('front,back,hint,note,level\r\nf1,b1,,,A2'));assert(run(`decksCsv(['${ID}','custom:d-two'])`).startsWith('deck,front,back,hint,note,level\r\nD1,f1,b1,,,A2'));
const both=run(`decksCsv(['${ID}','custom:d-two'])`),one=run(`deckCsv('${ID}')`);
run("openStudyView('import')");app.node('csvName').value='';csv(both);run('commitCsv()');assert.deepEqual(app.read('state.study.decks').slice(2).map(d=>d.level),['A2',undefined]);
run("openStudyView('import')");app.node('csvName').value='One';csv(one);run('commitCsv()');const last=app.read('state.study.decks').at(-1);assert.equal(last.level,'A2');assert.deepEqual(Object.keys(last.cards[0]),['id','front','back','hint','note']);
run("openDeckEditor();editor.name='New';setDeckLevel('C1');openDeckImport()");app.node('csvName').value='New';csv('a,b');run('commitCsv()');assert.equal(app.read('state.study.decks').at(-1).level,'C1','The level chosen before importing is kept');
assert.throws(()=>run("parseCsv('a,b,c,d,e')"));assert.throws(()=>run("parseCsv('front,back,hint,note,x\\na,b,c,d,e')"));
// The whole entry opens a deck; an archived one or an open swipe only moves the swipe.
const tap=(id,left)=>run(`openDeck({closest:()=>({scrollLeft:${left},scrollWidth:500,scrollTo(){},querySelector(){}})},'${id}')`);
start();tap(ID,200);assert.equal(run('studyView'),'custom');tap('custom:d-two',0);assert.equal(run('studyView'),'custom');tap(ID,0);assert.equal(run('studyView'),'card');assert.equal(run('activeSet'),ID);
console.log('PASS: card editing with automatic saving, removal, new decks, importing into a deck, undo for every deck change, limits, failed storage, long decks, multiple selection, merging with history, and combined CSV and ZIP export.');
