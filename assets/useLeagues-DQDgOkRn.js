import{a as m}from"./vendor-utils-UN7QkPZn.js";import{s as o}from"./index-C8tISSlK.js";import{q as D,r as R}from"./main-DWwlKMDX.js";/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */function U(n){const[L,_]=m.useState([]),[b,f]=m.useState(!0),i=m.useCallback(async()=>{f(!0);try{const{data:r,error:a}=await o.from("leagues").select(`
          *,
          league_members (
            user_id,
            points_earned,
            cities_completed,
            badges_earned,
            app_users (
              id,
              full_name,
              avatar_url,
              xp,
              gender
            )
          )
        `);if(a){if(a.message.includes("relationship")){console.warn("⚠️ Base de données : Relation manquante entre league_members et app_users. Utilisation du fallback.");const{data:t,error:s}=await o.from("leagues").select("*");if(s)throw s;_((t||[]).map(u=>({...u,players:[],timeLeft:"Chargement...",isJoined:!1})));return}throw a}const c=(r||[]).map(t=>{var h;const s=(t.league_members||[]).filter(e=>e.app_users).map(e=>({id:e.app_users.id,name:e.app_users.full_name||"Explorateur",avatar:e.app_users.avatar_url||(e.app_users.gender==="F"?D:R),xp:e.points_earned||0,rank:0,isCurrentUser:e.app_users.id===n,citiesCompleted:e.cities_completed||0,badgesEarned:e.badges_earned||0,timePlayed:1200+Math.floor(Math.random()*3600)})).sort((e,l)=>l.xp-e.xp).map((e,l)=>({...e,rank:l+1})),u=t.ends_at?new Date(t.ends_at):null,d=new Date,p=u?u.getTime()-d.getTime():0;let g="Fini",w=0;if(p>0){w=Math.floor(p/1e3);const e=Math.floor(p/(1e3*60*60)),l=Math.floor(p%(1e3*60*60)/(1e3*60));g=`${e}h ${l}m`}const q=n?s.some(e=>e.id===n):!1;return{id:t.id,name:t.name,tier:t.tier||"bronze",players:s,timeLeft:g,timeLeftSeconds:w,myRank:((h=s.find(e=>e.isCurrentUser))==null?void 0:h.rank)||0,creator_id:t.creator_id,isJoined:q,created_at:t.created_at,ends_at:t.ends_at}});_(c)}catch(r){console.error("Error fetching leagues:",r)}finally{f(!1)}},[n]),y=async(r,a,c)=>{const{data:t,error:s}=await o.from("leagues").update({name:a,tier:c}).eq("id",r).select().single();if(s)throw s;return await i(),t},E=async(r,a,c=0,t=0,s=0)=>{if(!n)throw new Error("Tu dois être connecté pour créer une compétition.");const{data:u,error:d}=await o.from("leagues").insert({name:r,tier:a,creator_id:n,ends_at:new Date(Date.now()+1440*60*1e3).toISOString()}).select().single();if(d)throw d;return await o.from("league_members").insert({league_id:u.id,user_id:n,points_earned:c,cities_completed:t,badges_earned:s}),await i(),u},A=async(r,a=0,c=0,t=0)=>{if(!n)throw new Error("Tu dois être connecté pour rejoindre une compétition.");const{error:s}=await o.from("league_members").upsert({league_id:r,user_id:n,points_earned:a,cities_completed:c,badges_earned:t});if(s)throw s;await i()},M=async r=>{if(!n)return;const{error:a}=await o.from("league_members").delete().eq("league_id",r).eq("user_id",n);if(a)throw a;await i()},x=async r=>{const{error:a}=await o.from("leagues").delete().eq("id",r);if(a)throw a;await i()},k=async()=>{const{data:r,error:a}=await o.from("leagues").select("*");if(a)throw a;return r};return m.useEffect(()=>{i()},[i]),{leagues:L,loading:b,fetchLeagues:i,createLeague:E,updateLeague:y,joinLeague:A,leaveLeague:M,deleteLeague:x,fetchAllLeagues:k}}export{U as u};
