// SPDX-License-Identifier: GPL-3.0-only
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {web,scripts,read}=require('../scripts/lib/web-source.cjs');
const {boot,profile}=require('./helpers/screens.cjs'),{ICONS}=require('../scripts/app-icon.cjs');
const root=path.join(web,'..'),file=(...p)=>fs.readFileSync(path.join(root,...p),'utf8');
const app=boot({scripts,read,saved:profile()}),ids=Object.keys(app.read('APP_ICONS'));
const saved=a=>JSON.parse(a.memory['conjulibre-es-v1']),link=rel=>app.node(`link[rel="${rel}"]`).href;
assert.deepEqual([...ids].sort(),Object.keys(ICONS).sort());
// Existing users start with the usual icon and can choose any other; it is remembered.
assert.equal(app.run('state.settings.appIcon'),'flat');
app.run("page='settings';renderSettings()");for(const id of ids)assert(app.node('main').innerHTML.includes(`setAppIcon('${id}')`),id);
for(const id of ids){
 app.run(`setAppIcon('${id}')`);assert.equal(saved(app).settings.appIcon,id);assert.equal(boot({scripts,read,saved:saved(app)}).run('state.settings.appIcon'),id);
 assert(app.node('main').innerHTML.includes(`aria-pressed="true" onclick="setAppIcon('${id}')"`));
 for(const rel of ['manifest','apple-touch-icon','icon'])assert(fs.existsSync(path.join(web,link(rel))),id+' '+rel);
 const manifest=JSON.parse(read(link('manifest'))),usual=JSON.parse(read('manifest.webmanifest'));
 for(const icon of manifest.icons)assert.equal(fs.readFileSync(path.join(web,icon.src)).readUInt32BE(16),parseInt(icon.sizes),icon.src);
 assert.deepEqual({...manifest,icons:0},{...usual,icons:0},'Only the icon differs');
}
for(const bad of ['nope','',null,{},'constructor','../x']){
 app.run(`setAppIcon(${JSON.stringify(bad)})`);assert.equal(app.run('state.settings.appIcon'),ids.at(-1));
 const old=profile();old.settings.appIcon=bad;assert.equal(boot({scripts,read,saved:old}).run('state.settings.appIcon'),'flat');
}
// Android: one launcher entry per icon, in the same order as the IDs, and only the first is on.
const phone=boot({scripts,read,saved:profile(),android:true,inject:'window.shown=[];window.ConjuLibreIcon={show:id=>window.shown.push(id)}'});
phone.run("setAppIcon('fr-aqua')");assert.deepEqual(phone.read('window.shown'),['flat','fr-aqua']);
const java=file('app/src/main/java/org/conjulibre/app/AppActivity.java'),list=name=>[...java.match(new RegExp(`String\\[\\] ${name} = \\{([^}]+)\\}`))[1].matchAll(/"([^"]+)"/g)].map(m=>m[1]);
const manifest=file('app/src/main/AndroidManifest.xml'),aliases=[...manifest.matchAll(/<activity-alias android:name="\.(\w+)"[^>]*?android:enabled="(\w+)"[^>]*?android:icon="@mipmap\/(\w+)"/g)];
assert.deepEqual(list('ids'),Object.keys(ICONS));assert.deepEqual(aliases.map(a=>a[1]),list('entries'));assert.equal(aliases[0][1],'MainActivity','Icons already on a home screen open this name');
assert.deepEqual(aliases.map(a=>a[2]),ids.map((_,i)=>String(i===0)));assert.deepEqual(aliases.map(a=>a[3]),list('ids').map(id=>id==='flat'?'ic_launcher':'ic_launcher_'+id.replace('-','_')));
for(const [,,,icon] of aliases)for(const density of ['mdpi','hdpi','xhdpi','xxhdpi','xxxhdpi'])assert(fs.existsSync(path.join(root,'app/src/main/res/mipmap-'+density,icon+'.png')));
assert(!/android\.permission\.INTERNET/.test(manifest));
console.log('PASS: eight app icons, saved choice, fallback for older data, web manifests and Android launcher entries.');
