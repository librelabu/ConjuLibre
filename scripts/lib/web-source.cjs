// SPDX-License-Identifier: GPL-3.0-only
// Read the real classic-script entry points in their declared order.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const web=path.resolve(__dirname,'../../web');
const index=fs.readFileSync(path.join(web,'index.html'),'utf8');
const scripts=[...index.matchAll(/<script src="\.\/([^"]+)"><\/script>/g)].map(m=>m[1]);
function read(name){return fs.readFileSync(path.join(web,name),'utf8')}
function runScripts(context,names=scripts){for(const name of names)vm.runInContext(read(name),context,{filename:name});}
const source=[index,read('styles.css'),...scripts.map(read)].join('\n');
module.exports={web,index,scripts,read,runScripts,source};
