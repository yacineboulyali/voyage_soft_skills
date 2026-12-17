import {useState} from 'react';

export type Rubric = {fr:string[];ar:string[];target?:string};
type Props={ar:boolean;title:string;criteria:Rubric;items:string[];position:string;id:string;next:()=>void;back:()=>void};

export default function GuidedPractice({ar,title,criteria,items,position,id,next,back}:Props){
 const t=(fr:string,arabic:string)=>ar?arabic:fr;
 const [draft,write]=useState('');
 const [review,show]=useState(false);
 const [checks,setChecks]=useState<boolean[]>([]);
 const prompts=ar?criteria.ar:criteria.fr;
 const words=draft.trim().split(/\s+/).filter(Boolean).length;
 const missing=prompts.findIndex((_,i)=>!checks[i]);
 const count=checks.filter(Boolean).length;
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
   </li>)}</ol>
   <textarea aria-label={t('Ma réponse','إجابتي')} dir="auto" value={draft} onChange={e=>{write(e.target.value);if(review){show(false);setChecks([])}}} className="w-full min-h-40 rounded-xl p-4 bg-white" />
   <p>{words}{criteria.target?' / '+criteria.target:''} {t('mots','كلمة')}</p>
   {review?<div aria-live="polite" className="rounded-xl bg-white p-4">
     <strong>{count}/3 · {missing<0?t('Relis ton texte avant de terminer.','راجع النص مرة أخيرة قبل الإنهاء.'):t('À approfondir','نقطة تستحق التحسين')}</strong>
     {missing>=0&&<p>{prompts[missing]} — {t('Ajoute un exemple précis tiré de la mission.','أضف مثالًا محددًا من المهمة.')}</p>}
    </div>:<button data-review disabled={!words} onClick={()=>show(true)} className="btn-voyage-accent w-full disabled:opacity-40">{t('Vérifier mes critères','مراجعة المعايير')}</button>}
   <p className="text-sm">{t('Brouillon temporaire. Copie ton texte avant de quitter.','المسودة مؤقتة. انسخ نصك قبل المغادرة.')}</p>
   <button data-finish onClick={next} className={review?'btn-voyage-accent w-full':'underline'}>{review?t('Continuer','متابعة'):t('Passer cet atelier','تخطّي الورشة')}</button>
   <button onClick={back} className="block">{t('Retour','رجوع')}</button>
  </div>
 </section>
}
