import reflection from '../reflection.json';
import Portrait from './Portrait';
import FieldScene from './FieldScene';
import briefs from '../briefs.json';
import {useEffect,useRef,useState,type ComponentProps} from 'react';
import {X,Volume2,VolumeX,RotateCcw} from 'lucide-react';
import Intro from './CinematicIntroScreen';
import {useSettings} from '../contexts/SettingsContext';
import {useAudio} from '../hooks/useAudio';
import lines from '../situation.json';
import './situation.css';

export default function SituationIntro(props:ComponentProps<typeof Intro>){
 const [started,start]=useState(false);
 const index=briefs.findIndex(b=>b.id===props.mission.id);
 if(index>=0)return <FieldScene index={index} onNext={props.onNext} onClose={props.onClose}/>;
 if(props.mission.id!=='550e8400-e29b-41d4-a716-446655441111')return <Intro {...props}/>;
 return started?<Reception {...props}/>:<Intro {...props} onNext={()=>start(true)}/>;
}

function Reception({onClose,onNext}:ComponentProps<typeof Intro>){
 const {language}=useSettings(),ar=language==='ar';
 const t=(fr:string,arabic:string)=>ar?arabic:fr;
 const {settings,playSound}=useAudio();
 const [muted,mute]=useState(!settings.voicesEnabled);
 const [step,move]=useState(0),[path,setPath]=useState<number[]>([]);

 const sound=useRef<HTMLAudioElement>(null),panel=useRef<HTMLDivElement>(null);
 const promptAt=(i:number)=>reflection.a0[2*i+Number(ar)];
 const heard=path[0]===1,verified=path[1]===2,help=path[2]===0;
 const resolved=verified||help;
 const ids=['a0','v1',heard?'v2':'v3','a4',resolved?'v5':'v6','a7'] as const;
 const id=ids[step],doctor=id.startsWith('a');
 const questions=[
  t('Comment ouvrir le dialogue ?','كيف تبدأ الحوار؟'),
  heard?t('Comment vérifier sa demande ?','كيف تتحقق من طلبه؟'):t('Comment renouer le dialogue ?','كيف تستعيد الحوار؟'),
  t('Comment organiser la suite ?','كيف تنظّم العمل الآن؟')];
 const choices=[
 [t('Je lui demande de patienter encore.','أطلب منه الانتظار قليلاً.'),t('« Je vois que vous attendez. Que puis-je faire pour vous ? »','«أرى أنك تنتظر. كيف أساعدك؟»'),t('Je lui indique la file sans interrompre mon travail.','أشير إلى الصف وأواصل عملي.')],
 [t('Je l’envoie au guichet le plus proche.','أوجّهه إلى أقرب شباك.'),t('Je lui promets un passage immédiat.','أعده بأن يمر فورًا.'),heard?t('Je reformule sa demande et vérifie le guichet avec un collègue.','أعيد صياغة طلبه وأتحقق من الشباك مع زميلي.'):t('Je reconnais son attente, reformule et vérifie avec un collègue.','أقرّ بطول انتظاره وأعيد صياغة طلبه وأتحقق مع زميلي.')],
 [t('Je marque une pause et demande à un collègue de confirmer l’orientation pendant que je réponds.','أتوقف لحظة وأطلب من زميلي تأكيد الوجهة بينما أردّ على الهاتف.'),t('Je réponds au téléphone en continuant à lui parler.','أردّ على الهاتف وأواصل الحديث معه في الوقت نفسه.'),t('Je laisse la file et cherche seul le guichet.','أترك الصف وأبحث عن الشباك وحدي.')]];
 const effects=[
 [t('Son attente se prolonge sans explication.','طال انتظاره دون تفسير.'),t('Il se sent écouté et précise sa demande.','شعر بأنك أنصتَّ إليه فوضّح طلبه.'),t('Le geste seul renforce sa frustration.','زادت حيرته لأن الإشارة وحدها لم تكفِ.')],
 [t('La destination reste incertaine.','لم تتأكد بعد من الوجهة.'),t('Tu ne maîtrises pas le délai promis.','لا تتحكم في مدة الانتظار التي وعدت بها.'),t('Ton collègue confirme la destination et renseigne le visiteur.','أكّد زميلك الوجهة وأرشد المرتفق إليها.')],
 [t('Le relais évite de diviser ton attention.','تقاسم العمل مع زميلك يحافظ على تركيزك.'),t('Deux conversations en même temps augmentent le risque d’oubli.','محادثتان في الوقت نفسه تزيدان احتمال النسيان.'),t('Sans relais, la file reste sans accueil.','بقي الصف دون استقبال لأنك غادرت دون تنسيق.')]];
 const skills=[t('Écoute','الإنصات'),t('Vérification','التحقق'),t('Gestion du stress','تدبير الضغط')];
 const good=[heard,verified,help];


 useEffect(()=>{
  const a=sound.current!;
  a.volume=settings.masterVolume*settings.voiceVolume/10000;
  const play=()=>{if(!muted)a.play().catch(()=>{})};
  if(a.dataset.waitingForPortrait)a.addEventListener('portraitready',play,{once:true});
  else play();
  return ()=>{a.removeEventListener('portraitready',play);a.pause()};
 },[step,muted,language,settings.masterVolume,settings.voiceVolume]);
 useEffect(()=>{panel.current?.scrollTo(0,0)},[step]);
 function go(s:number){playSound('click');move(s)}
 return <div className="sit-shell" dir={ar?'rtl':'ltr'}><div ref={panel} className="sit-phone">
 <header><button aria-label={t('Quitter','خروج')} onClick={onClose}><X/></button><strong>{t('Rabat · Accueil','الرباط · الاستقبال')}</strong>
 <button aria-label={t('Son','الصوت')} aria-pressed={!muted} onClick={()=>mute(!muted)}>{muted?<VolumeX/>:<Volume2/>}</button></header>
 <div className="sit-stage">
 <span>{t('Hôpital Ibn Sina','مستشفى ابن سينا')} · 22:30</span>
 <Portrait pose={doctor?'1':id==='v5'?'5':id==='v2'||id==='v6'?'4':'3'} voice={sound} clip={id+'-'+language+'.wav'}/>
 </div>
 <div className="sit-body">
 <div className="sit-tags">{skills.map((s,i)=><small key={i} data-mark={i<path.length?good[i]?'yes':'try':''}>{i<path.length?(good[i]?'✓ ':'↻ '):''}{s}</small>)}</div>
 <div className="sit-name"><strong>{doctor?t('Dr Amina','د. أمينة'):t('Le visiteur','المرتفق')}</strong>
 <button disabled={muted} aria-label={t('Réécouter','إعادة الاستماع')} onClick={()=>{const a=sound.current!;a.currentTime=0;a.play().catch(()=>{})}}><RotateCcw size={17}/></button></div>
 <audio preload="auto" key={id} ref={sound} src={'/situation/'+id+'-'+language+'.wav'}/>
 <p aria-live="polite">{lines[id][ar?1:0]}</p>
 {step===0&&<><h2>{t('Ta mission','مهمتك')}</h2><p>{t('Tu es Ishaq, stagiaire à l’accueil. Oriente le visiteur sans perdre le fil de ton travail. Trois décisions, puis un bilan.','أنت إسحاق، متدرب في الاستقبال. وجّه المرتفق وحافظ على سير العمل. ستتخذ ثلاثة قرارات ثم تراجع أثرها.')}</p><button className="sit-next" onClick={()=>go(1)}>{t('Prendre mon poste','أبدأ عملي')}</button></>}
 {step>0&&step<5&&<>
 {step>1&&<aside>{effects[step-2][path[step-2]]}</aside>}
 {step<4?<><h2>{step}/3 · {questions[step-1]}</h2>
 {choices[step-1].map((label,i)=><button key={step+'-'+i} className="sit-choice" onClick={()=>{setPath([...path,i]);go(step+1)}}><b>{i+1}</b>{label}</button>)}</>:<button className="sit-next" onClick={()=>go(5)}>{t('Faire le bilan','مراجعة قراراتي')}</button>}
 </>}
 {step===5&&<>
 <h2>{t('Gestes mobilisés','الممارسات التي وظفتها')} · {good.filter(Boolean).length}/3</h2>
 {path.map((v,i)=><aside key={i}><strong>{skills[i]}</strong> · {effects[i][v]} {!good[i]&&<div>{t('À essayer','جرّب')} — {choices[i][[1,2,0][i]]}</div>}</aside>)}
 {path.map((_,i)=><p className="reflection" key={i}><strong>{skills[i]}</strong> · {promptAt(i)}</p>)}
 <textarea aria-label={t('Ma réflexion','تأملي')} placeholder={t('La prochaine fois, je…','في المرة المقبلة سأ…')}/>
 <button className="sit-next" onClick={onNext}>{t('Passer aux exercices','الانتقال إلى التمارين')}</button>
 <button className="sit-choice" onClick={()=>{setPath([]);go(0)}}>{t('Rejouer la scène','إعادة الموقف')}</button></>}
 </div></div></div>
}
