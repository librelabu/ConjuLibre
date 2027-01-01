// SPDX-License-Identifier: GPL-3.0-only
// Draw every app icon file from scripts/app-icon.cjs. Needs Chromium or Chrome, or CHROME_BIN pointing to it.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawnSync}=require('node:child_process'),{pathToFileURL}=require('node:url');
const {ICONS,iconSVG}=require('./app-icon.cjs');
const root=path.join(__dirname,'..'),res='app/src/main/res/mipmap-';
const chrome=[process.env.CHROME_BIN,'chromium','google-chrome','chromium-browser'].filter(Boolean).find(bin=>spawnSync(bin,['--version'],{stdio:'ignore'}).status===0);
if(!chrome)throw Error('Install Chromium or set CHROME_BIN to a compatible browser. Existing icons were not changed.');
const MASKABLE={square:true,scale:.9},APPLE={square:true},DENSITIES={mdpi:48,hdpi:72,xhdpi:96,xxhdpi:144,xxxhdpi:192};
const files=Object.keys(ICONS).flatMap(id=>{
 const usual=id==='flat',web=usual?'web/icon-':`web/icons/${id}-`,launcher=usual?'ic_launcher':'ic_launcher_'+id.replace('-','_');
 return [[id,web+'192.png',192],...(usual?[[id,web+'512.png',512]]:[]),[id,web+'maskable.png',512,MASKABLE],[id,usual?'web/apple-touch-icon.png':web+'apple.png',180,APPLE],
  ...Object.entries(DENSITIES).map(([density,size])=>[id,`${res}${density}/${launcher}.png`,size])];
});
files.push(['flat','fastlane/metadata/android/en-US/images/icon.png',512]);
// The browser draws all icons on one page and hands them back as text.
const jobs=files.map(([id,,size,options])=>({size,src:'data:image/svg+xml,'+encodeURIComponent(iconSVG(id,options))}));
const html=`<body><script>
Promise.all(${JSON.stringify(jobs)}.map(async({size,src})=>{
 const image=new Image();image.src=src;await image.decode();
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
 const context=canvas.getContext('2d');context.imageSmoothingQuality='high';context.drawImage(image,0,0,size,size);
 return canvas.toDataURL('image/png').split(',')[1];
})).then(all=>{document.body.textContent='ICONS['+all.join(' ')+']'});
</script></body>`;
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'conjulibre-icons-')),page=path.join(dir,'icons.html');
try{
 fs.writeFileSync(page,html);
 const run=spawnSync(chrome,['--headless','--no-sandbox','--disable-gpu','--virtual-time-budget=20000','--user-data-dir='+path.join(dir,'profile'),'--dump-dom',pathToFileURL(page).href],{encoding:'utf8',timeout:120000,maxBuffer:64*1024*1024});
 const drawn=run.stdout?.match(/ICONS\[([^\]]+)\]<\/body>/)?.[1].split(' ').map(x=>Buffer.from(x,'base64'));
 if(drawn?.length!==files.length)throw Error('The browser did not draw the icons. '+(run.stderr||'').slice(-800));
 files.forEach(([,name,size],i)=>{
  if(drawn[i].readUInt32BE(16)!==size||drawn[i].readUInt32BE(20)!==size)throw Error(name+' has the wrong size');
  fs.mkdirSync(path.dirname(path.join(root,name)),{recursive:true});fs.writeFileSync(path.join(root,name),drawn[i]);
 });
}finally{fs.rmSync(dir,{recursive:true,force:true})}
console.log('Drew '+files.length+' icons. Run scripts/update-web-cache.cjs next.');
