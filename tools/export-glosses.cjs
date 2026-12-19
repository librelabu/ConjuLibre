// SPDX-License-Identifier: GPL-3.0-only
// Produce a translator-friendly JSON dictionary, preserving stable Spanish infinitive keys.
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../web/index.html'),'utf8');
const words=JSON.parse(html.match(/const WORDS=(\[.*?\]);/)[1]);
const glosses=JSON.parse(html.match(/const GLOSSES=(\{.*?\});/s)[1]);
process.stdout.write(JSON.stringify(Object.fromEntries(words.map(v=>[v,glosses[v]])),null,2)+'\n');
