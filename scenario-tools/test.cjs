const {chromium}=require('../offline/node_modules/playwright-core');
const fs=require('fs');
const briefs=require('../src/briefs.json');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 for(const locale of ['fr','ar']){
 const p=await b.newPage({viewport:{width:locale==='fr'?360:390,height:locale==='fr'?740:844},isMobile:true,hasTouch:true});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message)&&console.log(e.message));
 await p.addInitScript(lang=>localStorage.setItem('voyage-language',lang),locale);
 await p.route('**/offline/react-entry.ts*',r=>r.fulfill({contentType:'text/javascript',body:`import '/scenario-tools/fixture.jsx';`}));
 await p.goto('http://127.0.0.1:3011/');
 await p.waitForFunction(()=>!!window.scene,null,{timeout:20000});
 const result=await p.evaluate(async briefs=>{
 const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 const get=s=>document.querySelector(s);
 let count=0;
 for(const [i,b] of briefs.entries()){
 window.scene(b.id);await frame();
 for(const correct of [true,false]){
 for(let s=0;s<3;s++){
 const phone=get('.sit-phone');
 if(!phone||phone.scrollWidth>phone.clientWidth+1)throw Error('overflow '+i);
 const answers=[...document.querySelectorAll('.sit-choice')];
 if(answers.length!==3||answers.some(n=>n.innerText.length<3))throw Error('choice '+i);
 const selected=correct?(3-(i*2+s)%3)%3:(4-(i*2+s+s)%3)%3;
 answers[selected].click();await frame();
 }
 if(!get('h2').innerText.includes(correct?'3/3':'0/3'))throw Error('score '+i);
 get(correct?'.sit-choice':'.sit-next').click();await frame();count++;
 }
 if(window.done!==b.id)throw Error('next '+i)
 }
 return count
 },briefs);
 console.log(locale,result,errors.slice(0,3));assert.equal(errors.length,0);
 await p.close()
 }
 }finally{await b.close()}
})()
