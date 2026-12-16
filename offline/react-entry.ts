import {supabase} from '../src/lib/supabase';
if(!supabase.auth){
 Object.assign(supabase,{auth:{
  getSession:async()=>({data:{session:null},error:null}),
  onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),
  signOut:async()=>({error:null})
 }});
}
void import('../src/main.tsx');
