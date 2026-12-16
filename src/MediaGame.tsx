import {BADGE_MAP} from './lib/badges';
import {useAudio} from './hooks/useAudio';
import {useRef} from 'react';

const voices:Record<string,string[]>={
 rabat:['Rabat M1','rabat M2','rabat m3','Rabat m4','Rabat m5'],
 chefchaouen:['chefchaoun mission 1','chefchaoun mission 2','','','chefhchaoun mission 5'],
 fes:['','FES MISSION 2','FES MISSION 3','FES MISSION 4','MISSION 5'],
 marrakech:['MArrakech mission 1','MArrakech mission 2']
};
const guides:Record<string,string>={
 rabat:'Rabat/welcome narration Rabat.gif',chefchaouen:'Chefchaouen/welcome narration Chefchaoun.gif',
 fes:'Fes/welcome-narration-Fes.gif',marrakech:'Marrakech/welcome narration Marrakech.gif'
};
const icons:Record<string,string>={rabat:'Rabat',marrakech:'Marrakech',laayoune:'Laayoune'};
function Badge({id}:{id:string}){
 const b=BADGE_MAP[id];
 return b?<img className="w-14 h-14 object-contain" alt={b.name} src={'/assets/images/badges/'+(b.city==='Fès'?'Fes':b.city)+'/'+b.url}/>:null;
}
function Recording({name,ar}:{name:string,ar:boolean}){
 const {settings,updateSettings}=useAudio();
 return <audio controls preload="none" aria-label={ar?'الاستماع':'Écouter'} className="w-full h-9 mt-2" src={'/audio/'+name+'.mp3'}
 onPlay={e=>{document.querySelectorAll('audio,video').forEach(a=>{if(a!==e.currentTarget)(a as HTMLMediaElement).pause()});if(settings.musicEnabled)updateSettings({musicEnabled:false})}}/>
}
import {useState} from 'react';
import {useSettings} from './contexts/SettingsContext';
import ChallengeScreen from './views/ChallengeScreen';
import data from '../game_content_export.json';
import type {City, Mission, MissionCompletionSummary} from './types';

const key = 'voyage-local-v1';
export default function LocalGame(){
  const {language,setLanguage}=useSettings();
  const ar=language==='ar';
  const [index,select]=useState(0);
  const [active,start]=useState<number|null>(null);
  const [result,finish]=useState<MissionCompletionSummary|null>(null);
  const [scores,save]=useState<Record<string,number>>(()=>JSON.parse(localStorage.getItem(key)||'{}'));
  const city=data[index];
  const video=useRef<HTMLVideoElement>(null);
  const {openSettings,playSound,updateSettings,settings}=useAudio();
  const icon=icons[city.city_id];
  const guide=guides[city.city_id];
  const mission=active===null?null:city.missions[active];
  if(mission && !result) return <div className="h-dvh relative overflow-hidden">
    <ChallengeScreen city={{...city,id:city.city_id,name:city.name_fr,arabicName:city.name_ar} as unknown as City}
      mission={{...mission,challenge_id:city.id,city_id:city.city_id,mission_type:'challenge',cinematic_text:mission.scripts.opening_fr} as Mission}
      onBack={()=>start(null)} onComplete={summary=>{
        const next={...scores,[mission.id]:Math.max(scores[mission.id]||0,summary.successRate)};
        save(next);
        finish(summary);
        localStorage.setItem(key,JSON.stringify(next));
      }}/>
  </div>;
  return <main className="h-dvh overflow-y-auto bg-[#fcf4e4] text-[#482915]">
    <section className="max-w-3xl mx-auto p-5 sm:p-9">
      <header className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <img src="/assets/images/global/logo.png" alt="" className="h-14 w-16 object-contain"/><h1 className="text-2xl font-black">{ar?'رحلة الكفاءات':'Le Voyage des Compétences'}</h1>
        <button className="bg-white rounded-full px-5 py-2 cursor-pointer" onClick={()=>setLanguage(ar?'fr':'ar')}>{ar?'Français':'العربية'}</button>
      <button onClick={openSettings}>{ar?'الصوت':'Audio'}</button>
        <button onClick={()=>{video.current?.parentElement?.closest('dialog')?.showModal();if(settings.musicEnabled)updateSettings({musicEnabled:false});document.querySelectorAll('audio').forEach(a=>a.pause());video.current?.play().catch(()=>{})}}>▶ {ar?'المقدمة':'Introduction'}</button>
      </header>
      <dialog className="m-auto rounded-2xl p-3 max-w-[94vw] backdrop:bg-black/75" onClose={()=>video.current?.pause()}>
       <video ref={video} className="max-h-[75dvh] max-w-full" controls playsInline preload="none" src="/assets/videos/global/splash_vedio.mp4"/>
       <form method="dialog"><button className="p-3">{ar?'إغلاق':'Fermer'}</button></form>
      </dialog>
      {result ? <article className="bg-white rounded-3xl p-8 text-center">
        <div className="flex justify-center"><Badge id={result.missionId}/></div><h2 className="text-xl font-bold">{result.missionTitle}</h2>
        <p className="text-5xl font-black my-6 text-teal-700">{result.successRate}%</p>
        <p>{result.correctCount} / {result.totalQuestions} · {result.totalXp} XP</p>
        <button className="mt-6 bg-teal-800 text-white rounded-full px-6 py-3" onClick={()=>{start(null);finish(null)}}>{ar?'العودة للمهمات':'Retour aux missions'}</button>
      </article> : <>
        <nav className="flex flex-wrap gap-2 mb-5">{data.map((c,i)=>
          <button key={c.id} aria-pressed={i===index} onClick={()=>select(i)} className="cursor-pointer rounded-full px-4 py-2 bg-white aria-pressed:bg-teal-800 aria-pressed:text-white">{ar?c.name_ar:c.name_fr}</button>)}</nav>
        <article key={city.id} style={{backgroundColor:city.color,backgroundImage:city.city_id==="rabat"?"linear-gradient(#063637bc,#063637bc),url(/assets/images/cities_illustrations/Rabat/1775865430897-hz5t79e38xk-compressed.jpg)":undefined,backgroundSize:"cover",display:"flow-root"}} className="rounded-3xl text-white p-6 mb-5">
          <img alt="" className="float-end w-1/3 max-h-40 object-contain" src={guide?'/assets/gifs/cities/'+guide:'/assets/guide_voyage.gif'}/>
          {icon&&<img alt="" className="h-14 w-14 object-contain" src={'/assets/images/cities_icons/'+icon+'/'+icon+'.png'}/>}
          <h2 className="text-3xl font-black mb-2">{ar?city.name_ar:city.name_fr}</h2>
          <p>{ar?city.description_ar:city.description_fr}</p>
        {city.city_id==='rabat'&&<Recording name="rabat_intro_voice" ar={ar}/>}
        </article>
        {city.missions.map((m,i)=> <div key={m.id} className="mb-4 bg-white rounded-2xl p-2"><button onClick={()=>{playSound("click");start(i)}} className="cursor-pointer text-start flex gap-4 items-center bg-white rounded-2xl p-5 mb-3 w-full shadow-sm hover:shadow-md">
          <Badge id={m.id}/><b className="text-teal-700">0{i+1}</b>
          <span className="grow font-bold">{ar?m.title_ar||m.title_fr:m.title_fr}</span>
          <span>{scores[m.id]===undefined?'▶':scores[m.id]+'%'}</span>
        </button>{voices[city.city_id]?.[i]&&<Recording name={voices[city.city_id][i]} ar={ar}/>}</div>)}
        <p className="text-center text-sm mt-6">{ar?'تُحفظ أفضل النتائج على هذا الجهاز':'Mode local · Meilleurs scores enregistrés dans ce navigateur'}</p>
      </>}
    </section>
  </main>
}
