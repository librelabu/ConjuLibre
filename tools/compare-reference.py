#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
"""Compare base forms with the separately licensed Wordkers reference CSV.
Usage: python tools/compare-reference.py /path/to/conjugaciones.csv.gz
No network access or downloaded reference files are needed for ordinary app builds.
"""
import collections,csv,gzip,hashlib,json,re,subprocess,sys
from pathlib import Path
src=Path(sys.argv[1])
expected_hash='0f46dcb385ac05b92a238a620babe8c44d7ee81b6e75b0245b6af719808eeb15'
actual_hash=hashlib.sha256(src.read_bytes()).hexdigest()
if actual_hash!=expected_hash:
    print('Note: reference snapshot differs from the original audit:',actual_hash,file=sys.stderr)
with gzip.open(src,'rt',encoding='utf-8') as f:
    rows={(r['infinitivo'],r['modo'],r['tiempo']):r for r in csv.DictReader(f)}
app=json.loads(subprocess.check_output(['node',str(Path(__file__).with_name('dump-forms.cjs'))]))
mapping={'pres':('Indicativo','presente'),'pret':('Indicativo','pretérito perfecto simple'),'impf':('Indicativo','pretérito imperfecto'),'fut':('Indicativo','futuro simple'),'cond':('Indicativo','condicional simple'),'sub':('Subjuntivo','presente'),'subra':('Subjuntivo','pretérito imperfecto (-ra)'),'subse':('Subjuntivo','pretérito imperfecto (-se)'),'subf':('Subjuntivo','futuro simple'),'cmd':('Imperativo','presente'),'neg':('Subjuntivo','presente'),'part':('Participio','participio'),'ger':('Gerundio','gerundio')}
persons=['yo','tu','el_usted','nosotros','vosotros','ellos_ustedes']
missing=[];diff=[];unavailable=[];defective=[];stats=collections.Counter()
def opts(s):
    return set(re.split(r'\s*(?:/| o )\s*',s.strip()))-{''}
for v,d in app.items():
    if (v,'Indicativo','presente') not in rows:
        missing.append(v)
        continue
    for t,(mode,tense) in mapping.items():
        row=rows.get((v,mode,tense))
        if not row:
            continue
        for i,entry in enumerate(d[t]):
            if t in ['cmd','neg'] and i==0: continue
            p='forma' if t in ['part','ger'] else persons[i]
            e=entry['raw'].removeprefix('no ') if t=='neg' else entry['raw']
            if not entry['shown']:
                unavailable.append((v,t,p,row[p],row['defectivas']))
                continue
            ref=row[p]
            if not ref: continue
            stats['compared_slots']+=1
            if p in row['defectivas'].split(): defective.append((v,t,p,e,ref))
            if not opts(e)&opts(ref): diff.append((v,t,p,e,ref))
stats['disagreements']=len(diff)
stats['agree']=stats['compared_slots']-len(diff)
stats['missing_verbs']=len(missing)
stats['disagree_verbs']=len(set(x[0] for x in diff))
print(json.dumps(dict(stats=stats,missing_verbs=missing,differences=diff,reference_defective_slots=defective,masked_slots=len(unavailable)),ensure_ascii=False,indent=2))
