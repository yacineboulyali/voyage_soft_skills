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
      <header className="flex items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-black">{ar?'رحلة الكفاءات':'Le Voyage des Compétences'}</h1>
        <button className="bg-white rounded-full px-5 py-2 cursor-pointer" onClick={()=>setLanguage(ar?'fr':'ar')}>{ar?'Français':'العربية'}</button>
      </header>
      {result ? <article className="bg-white rounded-3xl p-8 text-center">
        <h2 className="text-xl font-bold">{result.missionTitle}</h2>
        <p className="text-5xl font-black my-6 text-teal-700">{result.successRate}%</p>
        <p>{result.correctCount} / {result.totalQuestions} · {result.totalXp} XP</p>
        <button className="mt-6 bg-teal-800 text-white rounded-full px-6 py-3" onClick={()=>{start(null);finish(null)}}>{ar?'العودة للمهمات':'Retour aux missions'}</button>
      </article> : <>
        <nav className="flex flex-wrap gap-2 mb-5">{data.map((c,i)=>
          <button key={c.id} aria-pressed={i===index} onClick={()=>select(i)} className="cursor-pointer rounded-full px-4 py-2 bg-white aria-pressed:bg-teal-800 aria-pressed:text-white">{ar?c.name_ar:c.name_fr}</button>)}</nav>
        <article style={{backgroundColor:city.color}} className="rounded-3xl text-white p-6 mb-5">
          <h2 className="text-3xl font-black mb-2">{ar?city.name_ar:city.name_fr}</h2>
          <p>{ar?city.description_ar:city.description_fr}</p>
        </article>
        {city.missions.map((m,i)=><button key={m.id} onClick={()=>start(i)} className="cursor-pointer text-start flex gap-4 items-center bg-white rounded-2xl p-5 mb-3 w-full shadow-sm hover:shadow-md">
          <b className="text-teal-700">0{i+1}</b>
          <span className="grow font-bold">{ar?m.title_ar||m.title_fr:m.title_fr}</span>
          <span>{scores[m.id]===undefined?'▶':scores[m.id]+'%'}</span>
        </button>)}
        <p className="text-center text-sm mt-6">{ar?'تُحفظ أفضل النتائج على هذا الجهاز':'Mode local · Meilleurs scores enregistrés dans ce navigateur'}</p>
      </>}
    </section>
  </main>
}
