const {chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const page=await browser.newPage({offline:true,viewport:{width:390,height:844}});
 page.on('pageerror',e=>console.error(e.message));
 await page.goto(require('url').pathToFileURL(__dirname+'/Voyage.html').href);
 await page.waitForSelector('nav',{timeout:5000});
 console.log(await page.evaluate(()=>{
 let count=0,manual=0;
 for(const arabic of [true,false]){
 ar=arabic;
 for(city=0;city<6;city++){
 home();const total=document.querySelectorAll('.wide').length;
 for(let j=0;j<total;j++){
 home();document.querySelectorAll('.wide')[j].click();
 for(let i=0;i<questions.length;i++){
 if(index!==i)throw Error('blocked '+mission.id);
 let n=0;
 while(!document.querySelector('article > button.next')){
 const b=document.querySelector('article button:not(:disabled)');
 if(!b||++n>40)throw Error('blocked '+questions[i].id);
 b.click()
 }
 if(document.querySelector('textarea'))manual++;
 count++;document.querySelector('article > button.next').click()
 }
 }
 }
 }
 return {count,manual,completed:Object.keys(historyMap).length}
 }))
 }finally{await browser.close()}
})()
