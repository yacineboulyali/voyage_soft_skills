// Merge the bilingual teaching edition by UUID without modifying the source database.
const pedagogy=require('./pedagogy.json');
const {questions,terms}=require('./learning.json');
function localize(item){
 if(!item || typeof item!=='object')return item;
 if(Array.isArray(item))return item.map(localize);
 const copy={};
 for(const [key,value] of Object.entries(item))copy[key]=localize(value);
 for(const [key,value] of Object.entries(item)){
   if(key.endsWith('_fr')&&terms[value])copy[key.replace(/_fr$/,'_ar')] ||= terms[value];
 }
 return copy;
}
module.exports=function enrich(row){
 const patch=questions[row.id]||{};
 const type=patch.type||row.type||row.question_type;
 const q={...row,...patch,type,question_type:type};
 if(patch.choices)q.options=row.options.map((o,i)=>({...o,label_fr:patch.choices[i]}));
 if(q.options?.sub_questions){
   q.options={steps:q.options.sub_questions.map(s=>({
    question_fr:s.q,correct:s.correct,
    responses:['a','b','c','d'].filter(k=>s[k]).map(id=>({id,text_fr:s[id]}))
   }))};
 }
 if(type==='fill_blanks'&&q.options?.bank&&!q.options.bank.some(o=>o.text_fr)){
   q.options={bank:q.correct_answer.split('|').map(text_fr=>({text_fr}))};
 }
 q.options=localize(q.options);
 if(patch.type||patch.options){
   q.feedback_positive=q.feedback_negative=q.hint=null;
   q.feedback_positive_ar=q.feedback_positive_fr=q.feedback_negative_ar=q.feedback_negative_fr='';
 }
 const review=pedagogy[q.id];
 // Preserve the original word banks and ordering activities from the research prototype.
 if(type==='fill_blanks'||(type==='ranking'&&review?.type==='matching'))return q;
 if(review){
   Object.assign(q,review);
   // Earlier hints and feedback may refer to a superseded answer or another mission.
   if(review.options||review.correct_answer||review.type){
     q.feedback_positive=q.feedback_negative=null;
   }
   q.hint=null;
   q.explanation=review.explanation||null;
 }
 return q;
};
