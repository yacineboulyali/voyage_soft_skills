// Run with Node 24 to regenerate the bilingual teacher's review sheet.
const fs=require('node:fs');
const path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync(path.join(__dirname,'../offline/voyage.sqlite'),{readOnly:true});
const enrich=require('../offline/enrich.cjs');
const revised=require('../offline/pedagogy.json');
const rows=[['mission','exercise','id','source_type','assessment','revision','consigne','المطلوب','explication ou critères','الشرح أو المعايير','relance','سؤال المتابعة']];
const read=(table,filter='',...args)=>db.prepare('SELECT content FROM '+table+filter+' ORDER BY sort_order').all(...args).map(r=>JSON.parse(r.content));
let mission=0;
for(const city of read('challenges')){
 for(const m of read('missions',' WHERE challenge_id=?',city.id)){
  mission++;
  for(const [index,source] of read('questions',' WHERE mission_id=?',m.id).entries()){
   const x=enrich(source),rubric=x.rubric;
   const notes=l=>rubric?rubric[l].join(' • '):x.explanation[l];
   rows.push([mission,index+1,x.id,source.type,rubric?'atelier / ورشة':x.type,
    Object.keys(revised[x.id]||{}).join(' + ')||'conservé / محفوظ',x.question_fr,x.question_ar,notes('fr'),notes('ar'),rubric?.transfer.fr||'',rubric?.transfer.ar||'']);
  }
 }
}
db.close();
const quote=v=>'"'+String(v).replaceAll('"','""').replace(/[\r\n]+/g,' ')+'"';
fs.writeFileSync(path.join(__dirname,'pedagogy-review.csv'),'\uFEFF'+rows.map(r=>r.map(quote).join(',')).join('\n')+'\n');
console.log({mission,exercises:rows.length-1,edited:Object.keys(revised).length});
