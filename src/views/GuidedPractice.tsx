import {useState} from 'react';

export type Rubric = {fr:string[];ar:string[];target?:string;transfer:{fr:string;ar:string}};
type Props={ar:boolean;title:string;criteria:Rubric;items:string[];position:string;id:string;next:()=>void;back:()=>void};

export default function GuidedPractice({ar,title,criteria,items,position,id,next,back}:Props){
 const t=(fr:string,arabic:string)=>ar?arabic:fr;
 const [draft,write]=useState('');
 const [review,show]=useState(false);
 const [checks,setChecks]=useState<boolean[]>([]);
 const [revision,revise]=useState('');
 const [evidence,setEvidence]=useState<string[]>([]);
 const prompts=ar?criteria.ar:criteria.fr;
 const words=draft.trim().split(/\s+/).filter(Boolean).length;
 const missing=prompts.findIndex((_,i)=>!checks[i]);
 const count=checks.filter(Boolean).length;
 const documented=prompts.filter((_,i)=>checks[i]&&evidence[i]?.trim()).length;
 const target=criteria.target?.split('-').map(Number);
 const lengthHint=target&&words>0&&(words<target[0]||words>target[target.length-1]);
 return <section data-reflection={id} dir={ar?'rtl':'ltr'} className="h-full overflow-y-auto bg-voyage-sand text-duo-eel px-5 pt-7 pb-24">
  <div className="max-w-lg mx-auto space-y-4">
   <p className="font-bold text-voyage-accent">{position} · {t('Atelier · autoévaluation','ورشة · تقييم ذاتي')}</p>
   <h2 className="text-xl font-bold">{title}</h2>
   {items.length>0&&<ul className="list-disc ps-6">{items.map((v,i)=><li key={i}>{v}</li>)}</ul>}
   <p>{t('Écris ta proposition puis vérifie chaque critère. Ce travail ne modifie pas ton score.','اكتب مقترحك ثم راجعه وفق المعايير الثلاثة. لا يغيّر هذا النشاط رصيدك.')}</p>
   <ol className="space-y-2 rounded-2xl bg-white p-4">{prompts.map((v,i)=><li key={i}>
    <label className="flex gap-3 items-start py-1">
     {review?<input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={!!checks[i]} onChange={()=>setChecks(prompts.map((_,j)=>i===j?!checks[j]:!!checks[j]))}/>:<b>{i+1}.</b>}
     {v}
    </label>
    {review && checks[i] && <input type="text" dir="auto" className="w-full rounded-lg border p-2 text-sm"
      aria-label={t('Preuve pour le critère ','دليل المعيار ')+(i+1)}
      placeholder={t('Quel passage de ta réponse le montre ?','ما العبارة من إجابتك التي تدل على ذلك؟')}
      value={evidence[i]||''} onChange={e=>{const value=e.target.value;setEvidence(prev=>prompts.map((_,j)=>i===j?value:prev[j]||''))}}/>}
   </li>)}</ol>
   <textarea aria-label={t('Ma réponse','إجابتي')} dir="auto" value={draft} onChange={e=>{write(e.target.value);if(review){show(false);setChecks([]);setEvidence([])}}} className="w-full min-h-40 rounded-xl p-4 bg-white" />
   <p>{words}{criteria.target?' / '+criteria.target:''} {t('mots','كلمة')}</p>
   {lengthHint&&<p>{t('Longueur indicative. Relis le contenu avant de raccourcir ou de préciser.','الطول إرشادي. راجع المضمون قبل الاختصار أو التفصيل.')}</p>}
   {review?<div aria-live="polite" className="rounded-xl bg-white p-4">
     <strong>{count}/3 · {missing<0?t('Autoévaluation, pas une note.','تقييم ذاتي وليس نقطة.'):t('À approfondir','نقطة تستحق التحسين')}</strong>
     {missing>=0&&<p>{prompts[missing]} — {t('Ajoute un exemple précis tiré de la mission.','أضف مثالًا محددًا من المهمة.')}</p>}
     <p className="my-2">{t('Critères appuyés par un extrait','معايير دعمتها بمقتطف')} · {documented}/3</p>
     <p data-transfer className="font-bold">{ar?criteria.transfer.ar:criteria.transfer.fr}</p>
     <textarea className="mt-3 w-full p-3 border rounded-lg" dir="auto" aria-label={t('Ma révision','مراجعتي')}
       placeholder={t('Écris ici une amélioration concrète.','اكتب هنا تحسينًا عمليًا.')} value={revision} onChange={e=>revise(e.target.value)}/>
    </div>:<button data-review disabled={!words} onClick={()=>{show(true);document.querySelector('[data-reflection]')?.scrollTo(0,0)}} className="btn-voyage-accent w-full disabled:opacity-40">{t('Vérifier mes critères','مراجعة المعايير')}</button>}
   <p className="text-sm">{t('Brouillon temporaire. Copie ton texte avant de quitter.','المسودة مؤقتة. انسخ نصك قبل المغادرة.')}</p>
   <button data-finish onClick={next} className={review?'btn-voyage-accent w-full':'underline'}>{review?t('Continuer','متابعة'):t('Passer cet atelier','تخطّي الورشة')}</button>
   <button onClick={back} className="block">{t('Retour','رجوع')}</button>
  </div>
 </section>
}
