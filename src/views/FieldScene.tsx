import reflection from '../reflection.json';
import Portrait from './Portrait';
import {useEffect,useRef,useState} from 'react';
import {X,Volume2,VolumeX,RotateCcw} from 'lucide-react';
import {useSettings} from '../contexts/SettingsContext';
import {useAudio} from '../hooks/useAudio';
import briefs from '../briefs.json';
import decisions from '../decisions.json';
import './situation.css';

type Props={index:number,onClose:()=>void,onNext:()=>void};
export default function FieldScene({index,onClose,onNext}:Props){
 const {language}=useSettings(),l=language==='ar'?1:0;
 const t=(fr:string,ar:string)=>l?ar:fr;
 const {settings,playSound}=useAudio();
 const [muted,mute]=useState(!settings.voicesEnabled);
 const [path,setPath]=useState<number[]>([]);

 const [note,write]=useState('');
 const panel=useRef<HTMLDivElement>(null),speaker=useRef<HTMLAudioElement>(null);
 const b=briefs[index],d=decisions[index],s=path.length;
 const promptAt=(i:number)=>reflection[b.key as keyof typeof reflection][2*i+l];
 const labels=[t('Analyse','التحليل'),t('Concertation','التشاور'),t('Suivi','التتبع')];
 const cues=[
 t('Un membre de l’équipe conteste ton choix. Que proposes-tu ?','يعترض أحد أعضاء الفريق على قرارك. ماذا تقترح؟'),
 t('Nous avons un point de départ. Il faut maintenant coordonner nos efforts.','لدينا الآن نقطة انطلاق. علينا تنسيق جهودنا.'),
 t('Le délai se rapproche. Comment vérifier que la solution fonctionne ?','اقترب الموعد. كيف تتحقق من نجاح الحل؟'),
 t('Nos avis divergent encore. Comment corriger le tir ?','ما زلنا مختلفين. كيف نصحح المسار؟'),
 t('Qu’est-ce qui a changé après ton intervention ? Que ferais-tu autrement ?','ماذا تغير بعد تدخلك؟ وما الذي ستفعله بشكل مختلف؟')];
 const cue=s===1?(path[0]===0?1:0):s===2?(path[1]===0?2:3):4;
 const recording=s?b.key[0]+'step'+cue:b.key;
 const score=path.filter(x=>x===0).length;
 const mood=s===0?0:path[s-1]===0?3:2;

 const options=[
 [d[l],d[l+2],t('Attendre le rapport final pour intervenir','أنتظر التقرير النهائي قبل التدخل')],
 [d[l+4],d[l+8],t('Demander un vote sans préciser les contraintes','أطلب التصويت دون توضيح القيود')],
 [d[l+6],d[l+10],t('Clore le dossier dès que le plan est annoncé','أغلق الملف بمجرد إعلان الخطة')]];
 const effects=[
 [t('Tu identifies un premier repère pour décider.','حددت نقطة تستند إليها في القرار.'),t('Il manque des informations pour justifier ce choix.','تنقصك معلومات لتبرير هذا القرار.'),t('L’équipe attend toujours une première décision.','ما زال الفريق ينتظر قرارا أوليا.')],
 [t('Tu proposes une action à coordonner avec les personnes concernées.','اقترحت خطوة تتطلب التنسيق مع المعنيين.'),t('Une partie des contraintes reste sans réponse.','بقيت بعض القيود دون معالجة.'),t('Le vote ne garantit pas que la solution soit réalisable.','لا يضمن التصويت إمكانية تنفيذ الحل.')],
 [t('Tu peux comparer le résultat à ton objectif.','يمكنك مقارنة النتيجة بالهدف.'),t('Un problème peut passer inaperçu.','قد تبقى مشكلة دون أن يلاحظها أحد.'),t('La mise en œuvre reste à vérifier.','ما زال التنفيذ بحاجة إلى تحقق.')]];
 const rotation=(index*2+s+path.reduce((a,x)=>a+x,0))%3;
 const order=[rotation,(rotation+1)%3,(rotation+2)%3];
 useEffect(()=>{
 const a=speaker.current!;
 a.volume=settings.masterVolume*settings.voiceVolume/10000;
 const play=()=>{if(!muted)a.play().catch(()=>{})};
  if(a.dataset.waitingForPortrait)a.addEventListener('portraitready',play,{once:true});
  else play();
  return ()=>{a.removeEventListener('portraitready',play);a.pause()};
 },[recording,muted,language,settings.masterVolume,settings.voiceVolume]);
 useEffect(()=>{panel.current?.scrollTo(0,0)},[s]);
 function choose(i:number){
  playSound('click');
  const next=path.concat(i);
  if(next.length===3)try{localStorage.setItem('scene-v1-'+b.id,JSON.stringify({decisions:next,score:next.filter(v=>v===0).length}))}catch{}
  setPath(next);
 }
 return <div className="sit-shell" dir={l?'rtl':'ltr'}><div ref={panel} className="sit-phone">
 <header><button aria-label={t('Quitter','خروج')} onClick={onClose}><X/></button><strong>{b.title[l]}</strong>
 <button aria-label={t('Son','الصوت')} aria-pressed={!muted} onClick={()=>mute(!muted)}>{muted?<VolumeX/>:<Volume2/>}</button></header>
 <div className="sit-stage" style={{backgroundImage:'url(/situation/city'+Math.floor((index+1)/5)+'.webp)'}}>
 <span>{t('Mission','مهمة')} {(index+1)%5+1} / 5</span>
 <Portrait pose={'actor'+b.actor+(mood||1)} voice={speaker} clip={recording+'-'+language+'.wav'}/>
 </div>
 <div className="sit-body">
 <div className="sit-tags">{labels.map((label,i)=><small key={i} data-mark={i>=s?'':path[i]===0?'yes':'try'}>{i>=s?'':path[i]===0?'✓ ':'↻ '}{label}</small>)}</div>
 <div className="sit-name"><strong>{t('Guide',b.actor%2?'المرافق':'المرافقة')} · {[t('Salma','سلمى'),t('Idriss','إدريس'),t('Mariam','مريم'),t('Younès','يونس')][b.actor]}</strong>
 <button disabled={muted} aria-label={t('Réécouter','إعادة الاستماع')} onClick={()=>{const a=speaker.current!;a.currentTime=0;a.play().catch(()=>{})}}><RotateCcw size={17}/></button></div>
 <audio preload="auto" key={recording} ref={speaker} src={'/situation/'+recording+'-'+language+'.wav'}/>
 <p aria-live="polite">{s?cues[cue]:b.line[l]}</p>
 {s<3?<>{s>0&&<aside>{effects[s-1][path[s-1]]}<div>{promptAt(s-1)}</div></aside>}
 <h2>{s+1}/3 · {[t('Ishaq, par où commencer ?','يا إسحاق، بماذا تبدأ؟'),t('Comment associer l’équipe ?','كيف تشرك الفريق؟'),t('Quel suivi proposes-tu ?','كيف تتابع النتيجة؟')][s]}</h2>
 {order.map((k,i)=><button key={s+'-'+k} className="sit-choice" onClick={()=>choose(k)}><b>{i+1}</b>{options[s][k]}</button>)}</>:<>
 <h2>{t('Bilan de la situation','حصيلة الموقف')} · {score}/3</h2>
 {path.map((v,i)=><aside key={i}><strong>{labels[i]}</strong> · {options[i][v]}<div>{effects[i][v]}</div>{v!==0&&<div>{t('À essayer','جرّب')} — {options[i][0]}</div>}</aside>)}
 {path.map((_,i)=><p className="reflection" key={i}><strong>{labels[i]}</strong> · {promptAt(i)}</p>)}
 <textarea value={note} onChange={e=>write(e.target.value)} aria-label={t('Ma réflexion','تأملي')} placeholder={t('La prochaine fois, je…','في المرة المقبلة سأ…')}/>
 <button className="sit-next" onClick={onNext}>{t('Passer aux exercices','الانتقال إلى التمارين')}</button>
 <button className="sit-choice" onClick={()=>{write('');setPath([])}}>{t('Rejouer la scène','إعادة الموقف')}</button></>}
 </div></div></div>
}
