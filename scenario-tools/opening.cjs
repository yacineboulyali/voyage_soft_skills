const {chromium}=require(process.env.PW||'playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge'});
 try{
 for(const lang of ['ar','fr']){
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  await p.addInitScript(l=>localStorage.setItem('voyage-language',l),lang);
  await p.goto(process.env.SITE||'https://voyage-de-soft-skills.netlify.app/',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.querySelector('video[data-opening]')?.currentTime>0.1);
  const v=p.locator('video[data-opening]');
  const info=await v.evaluate(e=>[e.videoWidth,e.videoHeight,e.duration,getComputedStyle(e).objectFit,e.getBoundingClientRect().height]);
  console.log(lang,info);
  assert(info[0]>0&&info[3]==='contain'&&info[4]>400);
  if(lang==='ar')await p.locator('[data-skip-intro]').click();
  else await v.evaluate(e=>e.playbackRate=3);
  await v.waitFor({state:'detached',timeout:60000});
  await p.waitForSelector('h3',{timeout:60000});
  assert.equal(await v.count(),0);
  console.log(lang,'map');
  await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
