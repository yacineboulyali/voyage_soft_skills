const fs=require('node:fs'), {DatabaseSync}=require('node:sqlite');
process.chdir(__dirname);
const old=require('./export-ab586b43.json'), current=require('../game_content_export.json');
const db=new DatabaseSync(':memory:');
db.exec(`CREATE TABLE challenges(id TEXT PRIMARY KEY,city_id TEXT UNIQUE,sort_order INTEGER,content TEXT);
CREATE TABLE missions(id TEXT PRIMARY KEY,challenge_id TEXT REFERENCES challenges(id),sort_order INTEGER,content TEXT);
CREATE TABLE questions(id TEXT PRIMARY KEY,mission_id TEXT REFERENCES missions(id),sort_order INTEGER,question_type TEXT,question_fr TEXT,question_ar TEXT,options TEXT,correct_answer TEXT,explanation_fr TEXT,explanation_ar TEXT,content TEXT);`);
const rows=[];
const insert=(table,...values)=>db.prepare('INSERT INTO '+table+' VALUES ('+values.map(()=>'?').join(',')+')').run(...values);
old.forEach((c,i)=>{
 const latest=current.find(x=>x.id===c.id);
 const {missions,...city}=latest;
 insert('challenges',c.id,c.city_id,i,JSON.stringify(city));
 c.missions.forEach((m,j)=>{
  const {exercises,...mission}=missions.find(x=>x.id===m.id)||m;
  insert('missions',m.id,c.id,j,JSON.stringify(mission));
  m.exercises.forEach((prior,k)=>{
   const q=exercises.find(x=>x.id===prior.id)||prior;
   if(q.question_fr!==prior.question_fr||q.correct_answer!==prior.correct_answer)throw Error(q.id);
   const {type,feedback_positive,feedback_negative,hint,explanation,presentation,scores,audio_url_fr,...rest}=q;
   const row={...rest,mission_id:m.id,sort_order:k,question_type:type,audio_url:audio_url_fr,score_decision:scores.decision,score_equipe:scores.equipe,score_stress:scores.stress,xp_reward:scores.xp};
   for(const [name,obj] of Object.entries({feedback_positive,feedback_negative,hint,explanation,presentation}))
     for(const lang of ['fr','ar'])row[name+'_'+lang]=obj[lang];
   rows.push(row);
   insert('questions',q.id,m.id,k,type,q.question_fr,q.question_ar,JSON.stringify(q.options),q.correct_answer,explanation.fr,explanation.ar,JSON.stringify(q));
  });
 });
});
if(rows.length!==303||rows.filter(x=>x.question_ar).length!==142||db.prepare('pragma foreign_key_check').all().length)throw Error('Invalid export');
const write=(name,data)=>fs.writeFileSync(name,data,{flag:'wx'});
const read=name=>fs.readFileSync(name,'utf8');
const file='voyage.sqlite';
if(fs.existsSync(file)) throw Error('Output already exists');
db.exec("VACUUM INTO 'voyage.sqlite'");
write('questions_clean.json',JSON.stringify(rows,null,2));
write('Voyage.html',read('template.html').replace('/*engine*/',()=>read('node_modules/sql.js/dist/sql-asm.js')).replace('/*data*/',()=>JSON.stringify(fs.readFileSync(file).toString('base64'))));
