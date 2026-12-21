// SPDX-License-Identifier: GPL-3.0-only
// Produce a translator-friendly JSON dictionary, preserving stable Spanish infinitive keys.
const fs=require('node:fs'),path=require('node:path');
const {read}=require('../scripts/lib/web-source.cjs');
const words=JSON.parse(read('data/verbs.js').match(/const WORDS=(\[.*?\]);/)[1]);
const glosses=JSON.parse(read('locales/en/verb-glosses.js').match(/const GLOSSES=(\{.*?\});/s)[1]);
process.stdout.write(JSON.stringify(Object.fromEntries(words.map(v=>[v,glosses[v]])),null,2)+'\n');
