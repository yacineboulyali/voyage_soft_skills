import enrich from './offline/enrich.cjs';
import {defineConfig} from 'vite';
import base from './vite.config';
import {DatabaseSync} from 'node:sqlite';
export default defineConfig(async env=>{
 const cfg=await base(env);
 const db=new DatabaseSync('offline/voyage.sqlite',{readOnly:true});
 const read=(table:string,filter='',id?:string)=>db.prepare('SELECT content FROM '+table+filter+' ORDER BY sort_order').all(...(id?[id]:[])).map(r=>JSON.parse(String(r.content)));
 const data=read('challenges').map(c=>({...c,missions:read('missions',' WHERE challenge_id=?',c.id).map(m=>({...m,exercises:read('questions',' WHERE mission_id=?',m.id).map(enrich)}))}));
 db.close();
 return {...cfg,plugins:[{name:'local-sqlite',enforce:'pre' as const,
 load(id:string){if(id.endsWith('/game_content_export.json'))return JSON.stringify(data)},
 transformIndexHtml:{order:'pre' as const,handler(html:string){return html.replace('/src/main.tsx','/offline/react-entry.ts')}}
 },...cfg.plugins]};
});
