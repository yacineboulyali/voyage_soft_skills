import sqlite from './vite.sqlite';
import { defineConfig } from 'vite';
import path from 'node:path';
export default defineConfig(async env=>{
 const cfg=await sqlite(env);
 return {...cfg,define:{'import.meta.env.VITE_SUPABASE_URL':'""','import.meta.env.VITE_SUPABASE_ANON_KEY':'""'},cacheDir:'node_modules/.vite-media',resolve:{...cfg.resolve,alias:{...cfg.resolve?.alias,'./views/CinematicIntroScreen':path.resolve('src/views/SituationIntro.tsx'),'./LocalGame':path.resolve('src/OriginalLocal.tsx')}},
 plugins:[{name:'local-music',enforce:'pre' as const,transform(code:string,id:string){
 if(id.endsWith('/hooks/useSupabase.ts'))return code.replace(/let displayImage = city.illustration_url;[\s\S]*?return \{\s*id: city.id,/, "const displayImage = city.city_id === 'rabat' ? '/assets/images/cities_illustrations/Rabat/1775865430897-hz5t79e38xk-compressed.jpg' : city.illustration_url; return { id: city.id,")
 if(id.endsWith('/views/MapJourneyScreen.tsx'))return code.replace('/assets/intro_caracter.gif','/assets/intro_caracter.webp').replace('/assets/audios/cities/Rabat/','/audio/')
 if(id.endsWith('/contexts/AudioContext.tsx'))return code.replace('/audio/background-theme.mp3','/audio/intro_music.mp3').replace('musicEnabled: true','musicEnabled: false')
 }},...cfg.plugins]};
});
