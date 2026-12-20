// Interpret only explicit answer keys. Keep incomplete records visible for reflection.
export function prepare(q, language, mapped) {
  const ar = language === 'ar';
  const label = o => (ar && (o.text_ar || o.label_ar)) || o.text_fr || o.label_fr || o.text_ar || o.label_ar || '';
  const options = items => items.map((o,i)=>({
    id: String(o.id || i+1), text:label(o), label:String.fromCharCode(65+i), isError:!!o.is_error
  }));
  const row = {...mapped, hint:q.hint?.[language],
    feedbackPositive:q.feedback_positive?.[language],
    feedbackNegative:q.feedback_negative?.[language],
    explanation_fr:q.explanation?.fr, explanation_ar:q.explanation?.ar,
    fallback:ar && !q.question_ar};
  const reflection = () => ({...row, reflection:true});
  if(q.rubric)return {...reflection(),rubric:q.rubric};
  const raw=q.options;
  const key=q.correct_answer?.trim() || '';
  const parts=key.split(/[,|]/).map(x=>x.trim()).filter(Boolean);
  if(raw?.steps || raw?.sub_questions){
    const stages=raw.steps || raw.sub_questions.map(x=>({
      question_fr:x.q,correct:x.correct,
      responses:['a','b','c','d'].filter(k=>x[k]).map(k=>({id:k,text_fr:x[k]}))
    }));
    row.steps=stages.map(s=>({
      question:(ar && s.question_ar)||s.question_fr||s.question,
      correct:s.correct||s.correct_response_id,
      options:options(s.responses||s.options||[])
    }));
    if(!row.steps.length || row.steps.some(s=>!s.question || !s.options.some(o=>o.id===s.correct) || s.options.some(o=>!o.text)))return reflection();
    row.type='scenario-cascade';
    row.options=row.steps[0].options;
    row.correctOptionId=row.steps[0].correct;
    return row;
  }
  if(raw?.pairs){
    row.type='matching';
    return row.options.length && row.options.every(o=>o.text&&o.match)? row : reflection();
  }
  if(q.type==='vrai_faux'){
    row.options=['vrai','faux'].map((id,i)=>({id,text:(ar?['صحيح','خطأ']:['Vrai','Faux'])[i],label:i?'F':'V'}));
    return row;
  }
  if(q.type==='fill_blanks'){
    const bank=raw?.bank||raw||[];
    if(!parts.length)return reflection();
    // Some exports retain only the ordered key, without bank labels.
    const source=bank.some(o=>label(o))?bank:parts.map(text_fr=>({text_fr}));
    const words=parts.map(word=>source.find(o=>(o.text_fr||o.label_fr)===word));
    if(words.some(o=>!o))return reflection();
    row.correctOptionId=words.map(label).join('|');
    row.options=options(source).filter(o=>o.text);
    const presentation=q.presentation?.[language]||q.presentation?.fr||'';
    const template=presentation.replace(/_{3,}|\.{3,}/g,'[1]');
    row.content=[template.match(/\[\d+\]/g)?.length===parts.length?template:parts.map((_,i)=>'['+(i+1)+']').join(' ')];
    mix(row.options,q.id);
    return row;
  }
  row.options=options(raw?.errors||raw?.order||raw||[]);
  if(raw?.errors)mix(row.options,q.id);
  if(!row.options.length || row.options.some(o=>!o.text))return reflection();
  if(q.type==='ranking'){
    const ids=parts.length?parts:raw.order?.map(o=>String(o.id));
    if(!ids || ids.length!==row.options.length || !row.options.every(o=>ids.includes(o.id)))return reflection();
    row.correctOptionId=ids.join(',');
    mix(row.options,q.id);
    return row;
  }
  if(q.type==='error_detection'){
    if(!row.options.some(o=>o.isError))row.options.forEach(o=>o.isError=parts.includes(o.id));
    return row.options.some(o=>o.isError)?row:reflection();
  }
  if(!row.options.some(o=>o.id===key))return reflection();
  if(['short_answer','team_roles'].includes(q.type))row.type='multiple-choice';
  return row;
}


export function sameSequence(actual,expected){
  if(!expected.length || actual.length!==expected.length)return false;
  for(let i=0;i<expected.length;i++)if(actual[i]!==expected[i])return false;
  return true;
}

export function sameSelection(actual,expected){
  return expected.length>0 && actual.length===expected.length && expected.every(id=>actual.includes(id));
}

// Keep a stable order during re-renders without exposing the key in reverse.
function mix(values,id){
  let seed=String(id).split('').reduce((v,c)=>Math.imul(v,31)+c.charCodeAt(0)|0,7);
  for(let i=values.length-1;i>0;i--){
    seed=Math.imul(seed,1664525)+1013904223|0;
    const j=(seed>>>0)%(i+1);
    [values[i],values[j]]=[values[j],values[i]];
  }
}
