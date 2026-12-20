import Portrait from './Portrait';
import briefs from '../briefs.json';
import lines from '../situation.json';
import reflection from '../reflection.json';
import './situation.css';
import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { X, Play, Volume2, SkipForward, MapPin, Sparkles } from 'lucide-react';
import { type City, type Mission } from '../types';
import { useAudio } from '../hooks/useAudio';
import { getCityTheme, optimizeSupabaseUrl } from '../lib/city-theme';
import GameButton from '../components/GameButton';
import { useSettings } from '../contexts/SettingsContext';

interface CinematicIntroScreenProps {
  city: City;
  mission: Mission;
  onNext: () => void;
  onClose: () => void;
}

const PANEAU_URL = '/assets/images/global/paneau.png';

export default function CinematicIntroScreen({ city, mission, onNext, onClose }: CinematicIntroScreenProps) {
  const { language } = useSettings();
  const { playSound, settings } = useAudio();
  const theme = getCityTheme(city);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const speaker = useRef<HTMLAudioElement>(null);
  const index = briefs.findIndex(b=>b.id===mission.id);
  const brief = briefs[index];
  const key = brief?.key || 'a0';
  const clip = key+'-'+language+'.wav';
  const isAr = language === 'ar';
  const cinematicText = isAr ? (mission.cinematic_text_ar || mission.description_ar || mission.description_fr) : (mission.cinematic_text || mission.description_fr || "Préparez-vous pour une nouvelle aventure passionnante !");

  const lang = Number(isAr);
  const guide = brief ? [['Salma','سلمى'],['Idriss','إدريس'],['Mariam','مريم'],['Younès','يونس']][brief.actor] : ['Dr Amina','د. أمينة'];
  const prompts=reflection[key as keyof typeof reflection];
  const skills=brief ? [['Analyse','التحليل'],['Concertation','التشاور'],['Suivi','التتبع']] : [['Écoute','الإنصات'],['Vérification','التحقق'],['Gestion du stress','تدبير الضغط']];
  useEffect(()=>{
    const audio=speaker.current!;
    audio.volume=settings.masterVolume*settings.voiceVolume/10000;
    const play=()=>{if(settings.voicesEnabled)audio.play().catch(()=>setIsAudioPlaying(false))};
    if(audio.dataset.waitingForPortrait)audio.addEventListener('portraitready',play,{once:true});
    else play();
    return ()=>{audio.removeEventListener('portraitready',play);audio.pause()};
  },[clip,settings.voicesEnabled,settings.masterVolume,settings.voiceVolume]);

  const toggleAudio = () => {
    const audioObj=speaker.current;
    if (!audioObj) return;
    if (isAudioPlaying) {
      audioObj.pause();
    } else {
      audioObj.play().catch(()=>setIsAudioPlaying(false));
    }
  };

  return (
    <div className="h-screen w-full bg-slate-50 text-slate-900 overflow-hidden flex flex-col relative font-sans">
      {/* Background Ambience with subtle parallax-like scale */}
      <motion.div
        initial={{ scale: 1.15, opacity: 0 }}
        animate={{ scale: 1.05, opacity: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="absolute inset-0 z-0 overflow-hidden"
      >
        <img
          src={optimizeSupabaseUrl(city.image, 1080, 60)}
          className="w-full h-full object-cover opacity-10 blur-[2px]"
          alt=""
        />
        <div className="absolute inset-0 bg-linear-to-b from-white/90 via-white/40 to-slate-50" />
      </motion.div>

      {/* Header - Stays at top */}
      <header className={`relative z-20 p-6 flex flex-col gap-4 items-center shrink-0 ${isAr ? 'flex-row-reverse' : ''}`}>
        <div className={`w-full flex justify-between items-center ${isAr ? 'flex-row-reverse' : ''}`}>
          <motion.button
            initial={{ x: isAr ? 20 : -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            onClick={() => { playSound('click'); onClose(); }}
            className="p-3 bg-white hover:bg-slate-50 rounded-2xl transition-all border border-slate-200 shadow-md text-slate-600 animate-pressable"
          >
            <X size={22} className={isAr ? 'scale-x-[-1]' : ''} />
          </motion.button>

          <motion.div
            initial={{ x: isAr ? -20 : 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
          >
            {clip ? (
              <button
                onClick={toggleAudio}
                aria-label={isAr ? (isAudioPlaying?'إيقاف مؤقت':'تشغيل الصوت') : (isAudioPlaying?'Pause':'Écouter')}
                className="p-3 bg-white hover:bg-slate-50 rounded-2xl transition-all border border-slate-200 shadow-md text-slate-600 animate-pressable"
              >
                {isAudioPlaying ? (
                  <Volume2 size={22} className="text-voyage-accent animate-pulse" />
                ) : (
                  <Volume2 size={22} className="opacity-40" />
                )}
              </button>
            ) : <div className="w-12" />}
          </motion.div>
        </div>

        <motion.div
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center gap-2 px-4 py-1.5 bg-white rounded-full border border-slate-200 shadow-sm">
            <MapPin size={12} style={{ color: theme.color }} />
            <span className={`text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ${isAr ? 'arabic-font text-[11px]' : ''}`}>
              {isAr ? (city.arabicName || city.name) : city.name}
            </span>
          </div>
        </motion.div>
      </header>

      {/* Main Content - Scrollable area */}
      <main className="grow relative z-10 overflow-y-auto px-8 custom-scrollbar">
        <div className="min-h-full flex flex-col items-center justify-center py-12">
          {/* GIF Character */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative mb-8 w-full max-w-md overflow-hidden rounded-3xl bg-[#fff8e9] text-[#552d19] shadow-md"
            dir={isAr?'rtl':'ltr'}
            data-brief={key}
          >
            <div className="sit-stage" style={brief?{backgroundImage:'url(/situation/city'+Math.floor((index+1)/5)+'.webp)'}:{}}>
              <Portrait pose={brief?'actor'+brief.actor+'1':'1'} voice={speaker} clip={clip}/>
              <span>{guide[lang]}</span>
            </div>
            <div className="p-4">
              <audio key={clip} ref={speaker} src={'/situation/'+clip} preload="auto"
                onPlaying={()=>setIsAudioPlaying(true)} onPause={()=>setIsAudioPlaying(false)}
                onEnded={()=>setIsAudioPlaying(false)} onError={()=>setIsAudioPlaying(false)}/>
              <p aria-live="polite" className="pb-2 leading-relaxed">{(brief?.line||lines.a0)[lang]}</p>
              <ul className="mt-2 space-y-2 text-sm">
                {skills.map((skill,i)=><li key={i}><strong className="text-[#00766e]">{skill[lang]}</strong> · {prompts[2*i+lang]}</li>)}
              </ul>
            </div>
          </motion.div>

          {/* Narrative Content Card */}
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 1 }}
            className="w-full space-y-8 flex flex-col items-center max-w-2xl"
          >
            {/* Title Section */}
            <div className="text-center space-y-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 }}
                className="inline-block px-3 py-1 bg-voyage-accent/20 border border-voyage-accent/30 rounded-md mb-2"
              >
                <span className={`text-[10px] font-black text-voyage-accent uppercase tracking-[0.3em] ${isAr ? 'arabic-font text-[11px] tracking-normal' : ''}`}>
                  {isAr?'المهمة':'Mission'} {(index+1)%5+1} / 5
                </span>
              </motion.div>

              <h1 className={`text-3xl sm:text-4xl font-headline font-black tracking-tight leading-tight italic bg-clip-text text-transparent bg-linear-to-b from-slate-900 to-slate-700 mb-2 ${isAr ? 'arabic-font text-3xl not-italic' : ''}`}>
                {isAr ? (mission.title_ar || mission.title_fr) : mission.title_fr}
              </h1>

              <motion.h2
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className={`${isAr ? 'arabic-font text-2xl font-black' : 'text-xs font-black uppercase tracking-widest'} text-voyage-accent/80 mb-4`}
              >
                {isAr ? "مهمة جديدة في انتظارك" : "Une nouvelle mission vous attend"}
              </motion.h2>

              <div className="flex justify-center">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: 80 }}
                  transition={{ delay: 1, duration: 0.8 }}
                  className="h-1 bg-voyage-accent rounded-full shadow-[0_0_15px_rgba(212,164,62,0.6)]"
                />
              </div>
            </div>

            {/* Scrollable Text Area */}
            <div className="relative w-full" dir={isAr ? 'rtl' : 'ltr'}>
              <div className="absolute -inset-6 bg-white/3 backdrop-blur-md rounded-[40px] border border-white/5 shadow-2xl" />

              <div className="relative px-2 py-4">
                <div className="px-4 text-center">
                  <p className={`text-base sm:text-lg font-medium leading-[1.8] text-slate-600 tracking-wide ${isAr ? 'arabic-font text-right text-lg font-bold' : ''}`}>
                    {cinematicText}
                  </p>
                </div>

                {/* Scroll Indicator (visual only) */}
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 opacity-30 animate-bounce">
                  <SkipForward size={14} className="rotate-90 text-slate-400" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Spacer for bottom margin to account for fixed footer */}
          <div className="h-64 shrink-0" />
        </div>
      </main>

      {/* Footer / CTA - Fixed at bottom */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 p-8 pb-14 flex flex-col items-center gap-6 bg-linear-to-t from-slate-50 via-slate-50/90 to-transparent pointer-events-none">
        <GameButton
          variant="primary"
          size="lg"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.2 }}
          onClick={() => { playSound('click'); onNext(); }}
          className={`pointer-events-auto px-12 group flex items-center gap-2 ${isAr ? 'flex-row-reverse' : ''}`}
        >
          <div className="absolute inset-0 bg-linear-to-r from-transparent via-slate-950/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
          <span className={`relative z-10 ${isAr ? 'arabic-font text-xl font-black' : ''}`}>
            {isAr ? "ابدأ المهمة" : "Lancer la mission"}
          </span>
          <Play size={24} className={`relative z-10 group-hover:translate-x-1 transition-transform fill-current ${isAr ? 'rotate-180 group-hover:-translate-x-1' : ''}`} />
        </GameButton>

        <div className={`flex items-center gap-3 text-slate-300 text-[10px] font-black uppercase tracking-[0.3em] ${isAr ? 'flex-row-reverse' : ''}`}>
          <div className="h-px w-8 bg-slate-200" />
          <Sparkles size={12} className="text-voyage-accent" />
          <span className={isAr ? 'arabic-font text-[11px] tracking-normal' : ''}>
            {isAr ? "الرحلة مستمرة" : "Le Voyage Continue"}
          </span>
          <div className="h-px w-8 bg-slate-200" />
        </div>
      </footer>

      {/* Particle Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-1/4 left-1/4 w-1.5 h-1.5 bg-voyage-accent rounded-full blur-[1px] animate-pulse" />
        <div className="absolute top-1/3 right-1/4 w-1 h-1 bg-voyage-accent rounded-full blur-[1px] animate-pulse delay-300" />
        <div className="absolute bottom-1/3 left-1/3 w-2 h-2 bg-voyage-accent rounded-full blur-[2px] animate-pulse delay-700" />
        <div className="absolute bottom-1/4 right-1/3 w-1 h-1 bg-voyage-accent rounded-full blur-[1px] animate-pulse delay-1000" />
      </div>
    </div>
  );
}
