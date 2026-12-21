// SPDX-License-Identifier: GPL-3.0-only
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const {source:html,read}=require('../scripts/lib/web-source.cjs');
const vm=require('node:vm');
const notices=vm.runInNewContext(read('data/licenses.js')+'\nDISTRIBUTION_LICENSES');
assert(notices, 'Offline licence bundle missing');
for (const file of ['LICENSE','LICENSES/CC-BY-3.0.txt','LICENSES/CC-BY-4.0.txt','LICENSES/CC-BY-SA-4.0.txt','LICENSES/OFL-1.1-Nunito.txt']) {
  assert(notices.includes(fs.readFileSync(path.join(root,file),'utf8')), 'Missing or changed licence: '+file);
}
assert(html.includes('Complete licence notices'));
assert(html.includes("DISTRIBUTION_LICENSES"));
assert(html.includes('ranked using Wordkers corpus-frequency data'));
assert(!html.includes('Ranks 1–1,000: original frequency order'));
assert(!html.includes('The first 1,000 follow the original frequency order'));
assert(html.includes('https://github.com/librelabu/ConjuLibre'));
console.log('PASS: offline licence texts, source access and corrected attribution');
