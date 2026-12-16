
 import React from 'react';
 import {createRoot} from 'react-dom/client';
 import '/src/index.css';
 import {supabase} from '/src/lib/supabase.ts';
 import {SettingsProvider} from '/src/contexts/SettingsContext.tsx';
 import {AudioProvider} from '/src/contexts/AudioContext.tsx';
 import Situation from '/src/views/SituationIntro.tsx';
 Object.assign(supabase,{auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})}});
 const h=React.createElement,root=createRoot(document.getElementById('root'));
 window.scene=id=>root.render(h(SettingsProvider,null,h(AudioProvider,null,h(Situation,{mission:{id},key:id,onNext:()=>window.done=id,onClose:()=>{}}))));
