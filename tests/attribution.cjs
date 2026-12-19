// SPDX-License-Identifier: GPL-3.0-only
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'web/index.html'), 'utf8');
const match = html.match(/<script type="text\/plain" id="distribution-licenses">([\s\S]*?)<\/script>/);
assert(match, 'Offline licence bundle missing');
for (const file of ['LICENSE','LICENSES/CC-BY-3.0.txt','LICENSES/CC-BY-4.0.txt','LICENSES/CC-BY-SA-4.0.txt','LICENSES/OFL-1.1-Nunito.txt']) {
  assert(match[1].includes(fs.readFileSync(path.join(root,file),'utf8')), 'Missing or changed licence: '+file);
}
assert(html.includes('Complete licence notices'));
assert(html.includes("document.getElementById('distribution-licenses').textContent"));
assert(html.includes('ranked using Wordkers corpus-frequency data'));
assert(!html.includes('Ranks 1–1,000: original frequency order'));
assert(!html.includes('The first 1,000 follow the original frequency order'));
assert(html.includes('https://github.com/librelabu/ConjuLibre'));
console.log('PASS: offline licence texts, source access and corrected attribution');
