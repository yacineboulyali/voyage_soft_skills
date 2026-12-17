const assert=require('node:assert/strict');
const {prepare,sameSequence,sameSelection}=require('../src/localExercises.mjs');
const {DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync(require('node:path').join(__dirname,'../offline/voyage.sqlite'),{readOnly:true});
const enriched=new Map(db.prepare('SELECT content FROM questions').all().map(({content})=>{
 const q=require('../offline/enrich.cjs')(JSON.parse(content));
 return [q.id,q];
}));
db.close();
const data=require('../offline/questions_clean.json').map(require('../offline/enrich.cjs'));
assert.equal(data.length,303);
for(const lang of ['fr','ar']){
 let tested=0,graded=0,reflection=0;
 for(const raw of data){
  const current=enriched.get(raw.id);
  assert.deepEqual(current.options,raw.options);
  assert.equal(current.correct_answer,raw.correct_answer);
  if(current.rubric)assert(current.rubric.transfer[lang]);
  else assert(current.explanation[lang]?.trim(),raw.id);
  const options=(raw.options?.pairs||[]).map(o=>({text:(lang==='ar'&&o.left_ar)||o.left_fr,match:(lang==='ar'&&o.right_ar)||o.right_fr}));
  const q=prepare({...raw,type:raw.question_type},lang,{options,type:raw.question_type,correctOptionId:raw.correct_answer});
  assert(/[\u0600-\u06ff]/.test(raw.question_ar),raw.id);
  if(lang==='ar'){
   const entries=q.steps?.flatMap(st=>[st.question,...st.options.map(o=>o.text)])||
    q.options.flatMap(o=>[o.text,o.match].filter(Boolean));
   for(const value of entries)assert(!/[a-zà-ÿ]{4,}/.test(value),raw.id+' '+value);
  }
  if(q.reflection){
    assert.equal(q.rubric?.[lang].length,3,raw.id);
    reflection++;continue;
  }
  graded++;
  let expected,domain,unique=false,accepted=0;
  const ids=q.options.map(o=>o.id);
  if(q.steps){
   expected=q.steps.map(s=>s.correct);
   domain=q.steps.map(s=>s.options.map(o=>o.id));
  }else if(q.type==='matching'){
   expected=options.map(o=>o.match);
   domain=expected.map(()=>Array.from(new Set(expected)));
   // For large maps, exercise every single misassignment without a 10^10 loop.
   if(domain.length>6){
     assert(expected.every(Boolean));assert(sameSequence([...expected],expected));
     for(const [i,targets] of domain.entries())for(const t of targets){
       const attempt=[...expected];attempt[i]=t;
       assert.equal(sameSequence(attempt,expected),t===expected[i]);tested++;
     }
     continue;
   }
  }else if(q.type==='ranking'||q.type==='fill_blanks'){
   expected=q.correctOptionId.split(/[,|]/);
   unique=true;
   const choices=q.options.map(o=>q.type==='ranking'?o.id:o.text);
   domain=expected.map(()=>choices);
  }else if(q.type==='error_detection'){
   expected=q.options.filter(o=>o.isError).map(o=>o.id);
   assert(expected.length>0 && expected.length<ids.length);
   for(let mask=0;mask<2**ids.length;mask++){
    const selected=ids.filter((_,i)=>mask & (1<<i)).reverse();
    assert.equal(sameSelection(selected,expected),selected.sort().join() === [...expected].sort().join());
    tested++;
   }
   continue;
  }else{
   expected=[raw.correct_answer];domain=[ids];
  }
  const result=[];
  function visit(i,used,correct){
   if(i===domain.length){
    tested++;
    const match=sameSequence(result,expected);
    if(match!==correct)throw Error(raw.id);
    if(match)accepted++;
    return;
   }
   for(let j=0;j<domain[i].length;j++){
    if(unique && (used & (1<<j)))continue;
    result[i]=domain[i][j];
    visit(i+1,used|(1<<j),correct && result[i]===expected[i]);
   }
  }
  visit(0,0,true);
  assert(accepted>0,raw.id);
 }
 assert.equal(graded,261);assert.equal(reflection,42);
 console.log({lang,graded,reflection,tested});
}
