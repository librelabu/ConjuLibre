// SPDX-License-Identifier: GPL-3.0-only
// Produce a portable, offline HTML snapshot from the same modular production source.
// The Android and PWA builds use the normal web/ directory; no build step is required.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {web,index,scripts,read}=require('./lib/web-source.cjs');
function dataURL(name,mime){return 'data:'+mime+';base64,'+fs.readFileSync(path.join(web,name)).toString('base64')}
function buildStandalone(){
 const css=read('styles.css').replace(/url\(\.\/(assets\/fonts\/[^)]+\.woff)\)/g,(_,name)=>'url('+dataURL(name,'font/woff')+')');
 let html=index.replace('<link rel="stylesheet" href="./styles.css">',()=>'<style>\n'+css+'\n</style>')
   .replace(/<link rel="manifest"[^>]+>\n?/,'')
   .replace(/(href=")\.\/([^"]+\.png)(")/g,(_,a,name,b)=>a+dataURL(name,'image/png')+b);
 for(const name of scripts){
  let code=read(name);
  if(name==='data/tour-images.js')code=code.replace(/"\.\/(assets\/tour\/[^"]+\.png)"/g,(_,file)=>JSON.stringify(dataURL(file,'image/png')));
  if(name==='js/app-icon.js')code=code.replace(/":"\.\/(icon[^"]*\.png)"/g,(_,file)=>'":'+JSON.stringify(dataURL(file,'image/png')));
  assert(!/<\/script/i.test(code),'Script cannot safely be embedded: '+name);
  html=html.replace('<script src="./'+name+'"></script>',()=>'<script>\n'+code+'</script>');
 }
 assert(!/<script src=|href="\.\/|url\(\.\/|src": "\.\/assets\//.test(html),'Standalone contains unresolved runtime assets');
 return html;
}
if(require.main===module){
 const out=process.argv[2];if(!out)throw Error('Usage: node scripts/build-standalone.cjs /path/to/ConjuLibre.html');
 const dest=path.resolve(out);
 if(dest===web||dest.startsWith(web+path.sep))throw Error('Choose an output outside web/ (do not overwrite production source).');
 fs.writeFileSync(dest,buildStandalone(),{flag:'wx'});
 console.log('Created '+dest);
}
module.exports={buildStandalone};
