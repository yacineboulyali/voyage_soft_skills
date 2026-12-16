const {chromium}=require('../offline/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({channel:'msedge'});try{
const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log(e.message));
await p.goto('http://127.0.0.1:3013/');
await p.getByText(/Non merci/).first().click();
await p.getByText(/Lancer Démo/i).waitFor();await p.getByText(/Continuer en arrière|Tout est prêt/).first().click({timeout:6000}).catch(()=>{});await p.getByText(/Lancer Démo/i).click();
await p.locator('h3').filter({hasText:/^Rabat$/i}).locator('../..').locator('div.group').first().click();
await p.getByText(/Lancer l.aventure/i).click();await p.getByText(/C.est parti/i).click();await p.getByText(/Lancer la mission/i).click();
await p.waitForSelector('.sit-portrait');
console.log(await p.evaluate(async()=>{let deltas=[],t=performance.now(),images=new Set();const el=document.querySelector('canvas.sit-portrait');
for(let n=0;n<150;n++){await new Promise(requestAnimationFrame);const v=performance.now();deltas.push(v-t);t=v;if(n%15===0)images.add(el.toDataURL().length)}
return [deltas.slice(30).sort((a,b)=>a-b)[60],images.size,document.querySelector('.sit-phone audio').currentTime]}));
await p.screenshot({path:'scenario-tools/fluide.png'})
}finally{await b.close()}})()

