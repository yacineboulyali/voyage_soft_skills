import briefs from './briefs.json';
import App from './App';
import {supabase} from './lib/supabase';
import data from '../game_content_export.json';

const voices:Record<string,string[]> = {
 rabat:['Rabat M1','rabat M2','rabat m3','Rabat m4','Rabat m5'],
 chefchaouen:['chefchaoun mission 1','chefchaoun mission 2','','','chefhchaoun mission 5'],
 fes:['','FES MISSION 2','FES MISSION 3','FES MISSION 4','MISSION 5'],
 marrakech:['MArrakech mission 1','MArrakech mission 2']
};
const guides:Record<string,string>={rabat:'Rabat/welcome narration Rabat.gif',chefchaouen:'Chefchaouen/welcome narration Chefchaoun.gif',fes:'Fes/welcome-narration-Fes.gif',marrakech:'Marrakech/welcome narration Marrakech.gif'};
const icons:Record<string,string>={rabat:'Rabat',marrakech:'Marrakech',laayoune:'Laayoune'};
type Row=Record<string,any>;
const tables:Record<string,Row[]>={challenges:[],missions:[],app_settings:[{key:'global_free_exploration',value:true}]};
const mentors=[
'Dr Amina Fassi|د. أمينة الفاسي','Fatima Zerhouni|فاطمة زرهوني','Pr Youssef Benjelloun|أ. يوسف بنجلون','Salma|سلمى','Mohamed Azhari|محمد أزهري',
'Aziz Moussaoui|عزيز الموساوي','Khadija Moussaoui|خديجة الموساوي','Omar|عمر','Zineb|زينب','Équipe du festival|فريق المهرجان',
'Maître Idris|المعلم إدريس','Saïd|سعيد','Pr Latifa|أ. لطيفة','Youssef|يوسف','Lalla Ghita|لالة غيثة',
'Hicham|هشام','Rachida|رشيدة','Hassan|حسن','Zineb|زينب','Le Wali|الوالي',
'Commandant Rachid|القائد رشيد','Aicha|عائشة','Dr Mourad|د. مراد','Brahim|إبراهيم','Le Gouverneur|العامل',
'Capitaine Aziz|الربان عزيز','Dr Malika|د. مليكة','Younès|يونس','Fatima-Zahra|فاطمة الزهراء','Aziz|عزيز'
];
data.forEach((c,i)=>{
 const icon=icons[c.city_id],guide=guides[c.city_id];
 tables.challenges.push({...c,city_name_fr:c.name_fr,city_name_ar:c.name_ar,city_color:c.color,sort_order:i,
 icon_name:icon?location.origin+'/assets/images/cities_icons/'+icon+'/'+icon+'.png':({chefchaouen:'mountain',fes:'castle',dakhla:'waves'} as Record<string,string>)[c.city_id],
 learning_outcomes:c.learning_outcomes_fr,pedagogical_theories:c.pedagogical_theories_fr,
 illustration_url:'/situation/city'+i+'.webp'});
 c.missions.forEach((m,j)=>{
 const brief=briefs.find(b=>b.id===m.id);
 const [mentorFr,mentorAr]=mentors[i*5+j].split("|");
 const voice=voices[c.city_id]?.[j];
 tables.missions.push({...m,title_ar:m.title_ar||brief?.title[1],city_id:c.id,challenge_id:c.id,mission_type:m.type,sort_order:j,
 mentor_name:mentorFr,mentor_name_ar:mentorAr,mentor_role:m.mentor.role_fr,script_opening:m.scripts.opening_fr||brief?.line[0],script_opening_ar:m.scripts.opening_ar||brief?.line[1],
 cinematic_text:m.cinematic.text_fr,cinematic_text_ar:m.cinematic.text_ar,
 cinematic_audio_url:voice?'/audio/'+voice+'.mp3':'',cinematic_gif_url:guide?'/assets/gifs/cities/'+guide:'/assets/guide_voyage.gif'});
 });
});
function from(table:string){
 let rows=tables[table]||[],single=false;
 const query:any={
 select:()=>query,order:()=>query,abortSignal:()=>query,
 eq(k:string,v:any){rows=rows.filter(r=>r[k]===v);return query},
 or(s:string){rows=rows.filter(r=>s.split(',').some(part=>{const [k,,v]=part.split('.');return r[k]===v}));return query},
 limit(n:number){rows=rows.slice(0,n);return query},
 single(){single=true;return query},maybeSingle(){return query.single()},
 then(resolve:Function){return Promise.resolve({data:single?rows[0]??null:rows,error:null,count:rows.length}).then(r=>resolve(r))},
 insert:()=>query,update:()=>query,upsert:()=>query
 };
 return query;
}
if(!import.meta.env.VITE_SUPABASE_URL||!import.meta.env.VITE_SUPABASE_ANON_KEY){
 Object.assign(supabase,{from});
 Object.assign(supabase.auth,{getUser:async()=>({data:{user:null}})});
}
export default App;
