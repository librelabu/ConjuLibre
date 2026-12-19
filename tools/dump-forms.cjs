// SPDX-License-Identifier: GPL-3.0-only
// Export the actual rule-engine forms for an independent dataset comparison.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const s=fs.readFileSync(path.join(__dirname,'../web/index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const end=s.indexOf('const WORDS='),data=s.match(/const WORDS=\[.*?\];/)[0],context=vm.createContext({});
vm.runInContext(s.slice(0,end)+data+';globalThis.audit={WORDS,T,STUDY_T,form,raw,expected,isIrreg,info,PRON};',context);
const a=context.audit,out={};
for(const [index,v] of a.WORDS.entries()){
 out[v]={rank:index+1,pronominal:a.PRON.has(v),irregular:a.isIrreg(v),
 ...Object.fromEntries([...a.STUDY_T.map(x=>x[0]),'ger','part'].map(t=>[t,Array.from({length:t==='ger'||t==='part'?1:6},(_,i)=>({shown:a.form(v,t,i),raw:a.raw(v,t,i)}))]))};
}
process.stdout.write(JSON.stringify(out));
