const {chromium}=require('../offline/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({channel:'msedge'});try{
const p=await b.newPage({viewport:{width:390,height:844},isMobile:true});
p.on('pageerror',e=>console.log(e.message));
await p.route('**/offline/react-entry.ts*',r=>r.fulfill({contentType:'text/javascript',body:"import '/scenario-tools/portrait-check.jsx'"}));
await p.goto('http://127.0.0.1:3012/');
await p.waitForFunction(()=>document.querySelector('canvas')?.width===360);
await p.waitForTimeout(700);
const data=await p.evaluate(()=>{const el=document.createElement('canvas');el.width=720;el.height=500;const c=el.getContext('2d');c.fillStyle='white';c.fillRect(0,0,720,500);document.querySelectorAll('canvas').forEach((n,i)=>c.drawImage(n,60,60,180,125,i%4*180,Math.floor(i/4)*125,180,125));return el.toDataURL().split(',')[1]});
require('fs').writeFileSync('scenario-tools/render-check.png',Buffer.from(data,'base64'));
await p.evaluate(()=>window.single());
console.log(await p.evaluate(async()=>{const samples=[];let t=performance.now();for(let n=0;n<110;n++){await new Promise(requestAnimationFrame);const v=performance.now();samples.push(v-t);t=v}return samples.slice(10).sort((a,b)=>a-b).filter((_,i)=>[49,94].includes(i))}))
}finally{await b.close()}})()
