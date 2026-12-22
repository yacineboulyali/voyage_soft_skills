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
 const result=await p.evaluate(async ({list,lang,contrast,drag})=>{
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
    if(q.type==='matching'||q.type==='fill_blanks'){
      await window.dragCard(q.type);
      if(q.type==='matching'){
        if(!get('[data-exercise] select').value)throw Error('match drop '+q.id);
      }else{
        const word=get('[data-choice]');
        if(!word.disabled)throw Error('word drop '+q.id);
        const slot=[...document.querySelectorAll('[data-exercise] button:not([data-choice])')].find(e=>e.textContent===word.textContent);
        await click(slot);
        if(word.disabled)throw Error('word clear '+q.id);
      }
    }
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
      await window.dragCard('ranking');
      for(const id of q.correctOptionId.split(','))await click(get('[data-rank="'+id+'"]'));
    }else if(q.type==='error_detection'){
      for(const o of q.options.filter(o=>o.isError))await pick(o.id);
    }else if(q.type==='fill_blanks'){
      for(const w of q.correctOptionId.split('|'))await pick(q.options.find(o=>o.text===w).id);
    }else await pick(wrong?q.options.find(o=>o.id!==q.correctOptionId).id:q.correctOptionId);
    await click(get('[data-check]'));
    const next=await wait('[data-continue]');
    if(!get('[data-solution]')?.textContent?.trim()||get('[data-solution]').textContent==='—')throw Error('solution '+q.id);
    if(!(wrong?/Pas tout|ليس تمام/:/Excellent|ممتاز/).test(next.closest('footer').querySelector('h3').innerText))throw Error('incorrect '+q.type+' '+q.id);
    count++; await click(next);
   }
   if(drag)return [count,ref,"completed"];
   for(let n=0;n<200&&get('[data-exercise],[data-reflection]');n++)await tick();
   if(get('[data-exercise],[data-reflection]'))throw Error('stalled');
   return [count,ref,document.body.innerText.includes('NaN')?'NaN':'completed'];
 },{list:process.env.DRAG?list.slice(0,4):list,lang,contrast:!!process.env.CHECK_WRONG,drag:!!process.env.DRAG});
 if(process.env.DRAG){
   const word=p.locator('[data-choice]').first(), target=p.locator('[data-exercise] button').filter({hasText:/^\.\.\.\.$/}).last();
   await target.waitFor();
   await word.scrollIntoViewIfNeeded();
   await p.waitForTimeout(500);
   const a=await word.boundingBox(),b=await target.boundingBox();
   const label=await word.textContent();
   await p.mouse.move(a.x+10,a.y+10);
   await p.mouse.down();
   await p.mouse.move(b.x+20,b.y+20,{steps:15});
   await p.mouse.up();
   await p.waitForTimeout(200);
   assert.equal(await word.isDisabled(),true);
   const placed=p.locator('[data-exercise] button:not([data-choice])').filter({hasText:label}).first();
   await placed.click();
   assert.equal(await word.isDisabled(),false);
   console.log('drag and clear',lang,label);
 }
 return result;
}
const site=process.env.SITE||'https://voyage-de-soft-skills.netlify.app/';
(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--autoplay-policy=no-user-gesture-required']});
 try{
 await Promise.all(['fr','ar'].map(async lang=>{
 const p=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',hasTouch:true,isMobile:true});
 p.setDefaultTimeout(90000);
 const drags={matching:0,fill_blanks:0,ranking:0};
 await p.exposeFunction('dragCard',async type=>{
   const match=type==='matching';
   const rank=type==='ranking';
   const grid=p.locator('[data-exercise] .grid.grid-cols-2.gap-8').first();
   const pool=p.locator('[data-exercise] .grid.grid-cols-1.gap-5').first();
   const from=rank?pool.locator('[data-rank]').last():match?grid.locator('[role=button]').first():p.locator('[data-choice]').first();
   const to=rank?pool.locator(':scope > div:nth-child(2) > div').first():match?grid.locator(':scope > div:nth-child(2) > div').first():p.locator('[data-exercise] button').filter({hasText:/^\.\.\.\.$/}).last();
   await from.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
   await p.waitForTimeout(500);
   const a=await from.boundingBox(),b=await to.boundingBox();
   await p.mouse.move(a.x+a.width/2,a.y+a.height/2);
   await p.mouse.down();
   await p.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:10});
   await p.mouse.up();
   await p.waitForTimeout(180);
   if(rank){
     const placed=to.locator('[role=button]');
     await placed.waitFor({timeout:2500});
     await p.waitForTimeout(400);
     const pos=await placed.boundingBox(),bank=await pool.locator(':scope > div').first().boundingBox();
     await p.mouse.move(pos.x+15,pos.y+10);
     await p.mouse.down();
     await p.mouse.move(bank.x+25,bank.y+bank.height-30,{steps:10});
     await p.mouse.up();
     await placed.waitFor({state:'detached',timeout:2500});
     // Allow the drag sensor to release its click suppression before tapping.
     await p.waitForTimeout(250);
   }
   drags[type]++;
 });
 const errors=[];p.on('pageerror',e=>errors.push(e.message.slice(0,120)));
 await p.addInitScript(l=>localStorage.setItem('voyage-language',l),lang);
 if(process.env.MIX)await p.addInitScript(()=>{
   localStorage.setItem('voyage_audio_settings',JSON.stringify({musicEnabled:true,masterVolume:100,musicVolume:100}));
   window.tracks=[];
   window.Audio=class extends Audio{constructor(src){super(src);if(src?.includes('intro_music'))window.tracks.push(this)}};
 });
 async function checkMix(level){
   if(!process.env.MIX)return;
   await p.waitForFunction(level=>window.tracks.some(a=>!a.paused&&a.currentTime>0&&Math.abs(a.volume-level)<0.0001),level,{timeout:12000});
   const active=await p.evaluate(()=>window.tracks.filter(a=>!a.paused).map(a=>a.playbackRate));
   assert.deepEqual(active,[1]);
   console.log(lang,'music',level);
 }
 async function visit(){
  for(let retry=0;retry<3;retry++){
   try{
    await p.goto(site,{waitUntil:'domcontentloaded'});
    await p.waitForSelector('video[data-opening],h3');
    if(await p.locator('[data-skip-intro]').count())await p.locator('[data-skip-intro]').click();
    await p.waitForSelector('h3');
    return;
   }catch(error){if(retry===2)throw error}
  }
 }
 await visit();
 assert.equal(await p.locator('meta[name=voyage-release]').getAttribute('content'),'intro-13');
 let graded=0,review=0;
 const limit=process.env.DRAG?1:Number(process.env.MISSIONS||30);
 const first=Number(process.env.START||1)-1;
 for(let i=first;i<limit;i++){
 if(i>first)await visit();
 try{
 await checkMix(.18);
 await p.locator('h3').nth(Math.floor(i/5)).locator('../..').locator('div.group').first().evaluate(e=>e.click());
 await p.locator('button:has(h4)').last().evaluate(e=>e.click());
 await p.locator('button.group.relative.overflow-hidden').nth(i%5).evaluate(e=>e.click());
 await p.getByText(/C.est parti|لنبدأ التحدي/i).first().evaluate(e=>e.click());
 const key=i?briefs[i-1].key:'a0';
 const script=i?require('./voice.json'):require('../src/situation.json');
 await p.waitForFunction(({key,lang})=>{
   const frame=document.querySelector('[data-brief]'),a=frame?.querySelector('audio'),c=frame?.querySelector('canvas');
   return frame?.dataset.brief===key && a?.src.endsWith('/'+key+'-'+lang+'.wav') && a.currentTime>0 && c?.dataset.rendered===c?.dataset.pose;
 },{key,lang});
 await checkMix(.02);
 const pose=i?'actor'+briefs[i-1].actor+'1':'1';
 await p.locator('[data-brief]').evaluate(async (frame,pose)=>{
   const c=frame.querySelector('canvas'),a=frame.querySelector('audio');
   if(c.dataset.pose!==pose||c.width<300||!a.duration||a.muted||!a.volume)throw Error('portrait/audio '+pose);
   const start=c.toDataURL();
   for(let n=0;n<20;n++){
     await new Promise(r=>setTimeout(r,80));
     if(c.toDataURL()!==start)return;
   }
   throw Error('static portrait '+pose);
 },pose);
 assert.equal(await p.locator('[data-brief] p').textContent(),script[key][Number(lang==='ar')]);
 assert.equal(await p.locator('[data-brief] li').count(),3);
 await p.getByText(/Lancer la mission|ابدأ المهمة/i).first().evaluate(e=>e.click());
 assert.equal(await p.locator('.sit-phone').count(),0);
 await p.waitForSelector('[data-exercise],[data-reflection]');
 await checkMix(.04);
 const [a,b,state]=await exercises(p,lang,i);assert.equal(state,'completed');graded+=a;review+=b;console.log(lang,i+1,graded,review,drags);
  }catch(e){
 console.log('media',await p.evaluate(()=>{
 const a=document.querySelector('[data-brief] audio');
 return [a?.readyState,a?.error?.message,a?.currentTime,document.querySelector('[data-brief] canvas')?.dataset.rendered];
 }));
 console.log('FAIL',lang,i,e.message.slice(0,180),(await p.locator('body').innerText()).slice(-200));throw e}
 }
 assert.deepEqual(errors,[]);if(first||limit<30)return;assert.equal(graded,261);assert.equal(review,42);
 }));
 }finally{await browser.close();process.exitCode=0}
})().catch(e=>{console.error(e.message);process.exitCode=1})
