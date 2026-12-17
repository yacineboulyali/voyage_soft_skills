const {chromium}=require(process.env.PW || 'playwright-core');
const assert=require('node:assert/strict');
const briefs=require('../src/briefs.json');
const source=require('../offline/questions_clean.json').map(require('../offline/enrich.cjs'));
const {prepare}=require('../src/localExercises.mjs');
async function exercises(p,lang,i){
 const id=i?briefs[i-1].id:'550e8400-e29b-41d4-a716-446655441111';
 const list=source.filter(q=>q.mission_id===id).sort((a,b)=>a.sort_order-b.sort_order).map(q=>{
   const options=(q.options?.pairs||[]).map(o=>({text:(lang==='ar'&&o.left_ar)||o.left_fr,match:(lang==='ar'&&o.right_ar)||o.right_fr}));
   return prepare({...q,type:q.question_type},lang,{id:q.id,type:q.question_type,correctOptionId:q.correct_answer,options});
 });
 assert(list.length);
 await p.waitForSelector('[data-exercise],[data-reflection]');
 return await p.evaluate(async ({list,lang,contrast})=>{
   const tick=()=>new Promise(r=>setTimeout(r,10));
   const get=s=>document.querySelector(s);
   const wait=async s=>{for(let j=0;j<150;j++){if(get(s))return get(s);await tick()}throw Error('missing '+s)};
   const click=async el=>{if(!el||el.disabled)throw Error('disabled '+el?.innerText);el.click();await tick()};
   let count=0,ref=0;
   for(const q of list){
    if(q.reflection){
     const section=await wait('[data-reflection="'+q.id+'"]');
     const box=section.querySelector('textarea');
     Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(box,lang==='ar'?'مثال من المهمة':'Exemple de la mission');
     box.dispatchEvent(new Event('input',{bubbles:true}));await tick();
     await click(get('[data-review]'));
     for(const el of section.querySelectorAll('input[type=checkbox]'))await click(el);
     if(section.querySelectorAll('input[type=text]').length!==3 || !section.querySelector('[data-transfer]')?.textContent?.trim())throw Error('evidence '+q.id);
     if(!section.innerText.includes('3/3'))throw Error('review '+q.id);
     const proof=section.querySelector('input[type=text]');
     Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(proof,box.value);
     proof.dispatchEvent(new Event('input',{bubbles:true}));await tick();
     if(!section.innerText.includes('1/3'))throw Error('evidence count');
     await click(get('[data-finish]'));ref++;continue
    }
    await wait('[data-exercise="'+q.id+'"]');
    const wrong=contrast&&count===0&&q.type==='qcm';
    if(wrong){
     await click(get('button[title*="indice"],button[title*="تلميح"]'));
     const modal=await wait('.z-110');
     const key=q.options.find(o=>o.id===q.correctOptionId).text;
     if(modal.innerText.includes(key))throw Error('hint discloses answer');
     await click(modal.querySelector('button'));
    }
    const pick=async id=>click(get('[data-choice="'+id+'"]:not(:disabled)'));
    if(q.steps){
      for(const [j,st] of q.steps.entries()){
       await wait('[data-stage="'+j+'"]');
       await pick(st.correct);
       if(j<q.steps.length-1)await click(get('[data-check]'));
      }
    }else if(q.type==='matching'){
      const sels=[...document.querySelectorAll('[data-exercise] select')];
      q.options.forEach((o,n)=>{sels[n].value=o.match;sels[n].dispatchEvent(new Event('change',{bubbles:true}))});await tick();
    }else if(q.type==='ranking'){
      for(const id of q.correctOptionId.split(','))await click(get('[data-rank="'+id+'"]'));
    }else if(q.type==='error_detection'){
      for(const o of q.options.filter(o=>o.isError))await pick(o.id);
    }else if(q.type==='fill_blanks'){
      for(const w of q.correctOptionId.split('|'))await pick(q.options.find(o=>o.text===w).id);
    }else await pick(wrong?q.options.find(o=>o.id!==q.correctOptionId).id:q.correctOptionId);
    await click(get('[data-check]'));
    const next=await wait('[data-continue]');
    if(!get('[data-solution]')?.textContent?.trim()||get('[data-solution]').textContent==='—')throw Error('solution '+q.id);
    if(/Excellent|ممتاز/i.test(next.closest('footer').innerText)===wrong)throw Error('incorrect '+q.type+' '+q.id);
    count++; await click(next);
   }
   for(let n=0;n<200&&get('[data-exercise],[data-reflection]');n++)await tick();
   if(get('[data-exercise],[data-reflection]'))throw Error('stalled');
   return [count,ref,document.body.innerText.includes('NaN')?'NaN':'completed'];
 },{list,lang,contrast:!!process.env.CHECK_WRONG});
}
const site=process.env.SITE||'https://voyage-de-soft-skills.netlify.app/';
(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--autoplay-policy=no-user-gesture-required']});
 try{
 await Promise.all(['fr','ar'].map(async lang=>{
 const p=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',hasTouch:true,isMobile:true});
 p.setDefaultTimeout(90000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message.slice(0,120)));
 await p.addInitScript(l=>localStorage.setItem('voyage-language',l),lang);
 async function visit(){
  for(let retry=0;retry<3;retry++){
   try{
    await p.goto(site,{waitUntil:'domcontentloaded'});
    await p.waitForSelector('h3');
    return;
   }catch(error){if(retry===2)throw error}
  }
 }
 await visit();
 assert.equal(await p.locator('meta[name=voyage-release]').getAttribute('content'),'scenes-8');
 const seen=new Set(),poses=new Set();let graded=0,review=0;
 const limit=Number(process.env.MISSIONS||30);
 for(let i=0;i<limit;i++){
 if(i)await visit();
 try{
 await p.locator('h3').nth(Math.floor(i/5)).locator('../..').locator('div.group').first().evaluate(e=>e.click());
 await p.locator('button:has(h4)').last().evaluate(e=>e.click());
 await p.locator('button.group.relative.overflow-hidden').nth(i%5).evaluate(e=>e.click());
 await p.getByText(/C.est parti|لنبدأ التحدي/i).first().evaluate(e=>e.click());
 if(!i)await p.getByText(/Lancer la mission|ابدأ المهمة/i).first().evaluate(e=>e.click());
 await p.waitForSelector('.sit-phone');
 const results=await p.evaluate(async({i,lang,keys,intro,quick,previous,script,actor,prompts})=>{
 const get=s=>document.querySelector('.sit-phone '+s);
 const tick=()=>new Promise(r=>setTimeout(r,0));
 const seen=new Set(keys),poses=new Set(previous);
 const check=(v,m)=>{if(!v)throw Error(m)};
 const click=async s=>{get(s).click();await tick()};
 check(get('audio').src.endsWith('/'+intro+'-'+lang+'.wav'),get('audio').src);
 const l=Number(lang==='ar');
 async function media(expected,mood){
 const name=get('.sit-name strong').textContent;
 const who=i?[['Salma','سلمى'],['Idriss','إدريس'],['Mariam','مريم'],['Younès','يونس']][actor]:expected.startsWith('a')?['Dr Amina','د. أمينة']:['Le visiteur','المرتفق'];
 check(name.includes(who[l]),'speaker '+name);
 check(get('audio').src.endsWith('/'+expected+'-'+lang+'.wav'),'voice '+expected);
 check(get('p[aria-live]').textContent===script[expected][l],'caption '+expected);
 const frame=i?'actor'+actor+mood:expected.startsWith('a')?'1':expected==='v5'?'5':['v2','v6'].includes(expected)?'4':'3';
 check(get('canvas').dataset.pose===frame,'frame '+frame);
 if(quick)return;const a=get('audio'),key=a.src.split('/').pop();
 const pose=get('canvas').dataset.pose;
 if(seen.has(key)&&poses.has(pose))return;
 const c=get('canvas');
 for(let j=0;j<1200&&(!a.currentTime||c.dataset.rendered!==pose||!get('p[aria-live]').style.backgroundSize);j++)await new Promise(r=>setTimeout(r,40));
 check(a.currentTime>0&&a.duration>0&&c.dataset.rendered===pose&&c.width>300,'media '+key);
 const snapshot=c.toDataURL();
 for(let attempt=0;attempt<12;attempt++){
   await new Promise(r=>setTimeout(r,100));
   if(snapshot!==c.toDataURL())break;
 }
 check(snapshot.length>10000&&snapshot!==c.toDataURL(),'static '+key);
 seen.add(key);poses.add(pose);
 }
 for(let k=quick?26:0;k<27;k++){
 await media(intro,1);
 if(!i)await click('.sit-next');
 let sum=0,score=0;const path=[];
 for(let s=0;s<3;s++){
 await media(i?(s?intro[0]+'step'+(s===1?(path[0]?0:1):(path[1]?3:2)):intro):['v1',path[0]===1?'v2':'v3','a4'][s],s?(path[s-1]?2:3):1);
 const options=[...document.querySelectorAll('.sit-choice')];
 check(options.length===3&&options.every(e=>e.innerText.trim().length>2),'options '+k);
 const n=Math.floor(k/3**s)%3;
 const id=i?(n+(i-1)*2+s+sum)%3:n;
 path.push(id);sum+=id;
 score+=Number(id===(i?0:[1,2,0][s]));
 options[n].click();await tick();
 }
 if(!i){await media(path[1]===2||path[2]===0?'v5':'v6');await click('.sit-next')}
 await media(i?intro[0]+'step4':'a7',path[2]?2:3);
 check([...document.querySelectorAll('.sit-phone .reflection')].length===3&&[0,2,4].every(j=>get('.sit-body').textContent.includes(prompts[j+l])),'reflection');
 check(get('h2').innerText.includes(score+'/3'),'score '+k);
 check(document.querySelectorAll('.sit-phone aside').length===3,'feedback');
 if(k!==26)await click('.sit-choice');
 }
 await click('.sit-next');
 return [[...seen],[...poses]];
 },{i,lang,script:i?require('./voice.json'):require('../src/situation.json'),actor:briefs[i-1]?.actor,prompts:require('../src/reflection.json')[i?briefs[i-1].key:'a0'],previous:[...poses],quick:!!process.env.QUICK,keys:[...seen],intro:i?briefs[i-1].key:'a0'});
 results[0].forEach(k=>seen.add(k));results[1].forEach(k=>poses.add(k));
 await p.waitForSelector('.sit-phone',{state:'detached'});
 const [a,b,state]=await exercises(p,lang,i);assert.equal(state,'completed');graded+=a;review+=b;console.log(lang,i+1,seen.size,poses.size,graded,review);
 }catch(e){console.log('FAIL',lang,i,e.message.slice(0,180),(await p.locator('body').innerText()).slice(-200));throw e}
 }
 assert.deepEqual(errors,[]);if(limit<30)return;assert.equal(graded,261);assert.equal(review,42);if(!process.env.QUICK){assert.equal(seen.size,47);assert.equal(poses.size,16)};
 }));
 }finally{await browser.close();process.exitCode=0}
})().catch(e=>{console.error(e.message);process.exitCode=1})
