const {chromium}=require(process.env.PW||'playwright-core');
const fs=require('node:fs');
const files=['situation','audio'].flatMap(folder=>fs.readdirSync('public/'+folder).map(name=>'/'+folder+'/'+name));
files.push('/assets/intro_caracter.webp');
(async()=>{
 const b=await chromium.launch({channel:'msedge'});
 try{
 const p=await b.newPage({serviceWorkers:'block'});
 await p.goto(process.env.SITE||'https://voyage-de-soft-skills.netlify.app/',{waitUntil:'domcontentloaded'});
 const result=await p.evaluate(async files=>{
 const ctx=new AudioContext(),errors=[];
 let sound=0,image=0,animated=0;
 async function next(){
 while(files.length){
 const path=files.pop();
 try{
 const response=await fetch(path);
 if(!response.ok)throw Error(String(response.status));
 const data=await response.arrayBuffer();
 if(/\.(wav|mp3)$/i.test(path)){
 const a=await ctx.decodeAudioData(data);
 if(!a.duration||!a.getChannelData(0).some(x=>Math.abs(x)>.0001))throw Error('silent');
 sound++;
 }else{
 const decoder=new ImageDecoder({data,type:response.headers.get('Content-Type').split(';')[0]});
 await decoder.tracks.ready;
 const frames=decoder.tracks.selectedTrack.frameCount;
 for(let i=0;i<frames;i++){
 const {image}=await decoder.decode({frameIndex:i});
 image.close();
 }
 decoder.close();
 if(frames>1)animated++;
 image++;
 }
 }catch(e){errors.push([path,e.message.slice(0,100)])}
 }
 }
 await Promise.all(Array.from({length:4},next));
 await ctx.close();return {errors,image,sound,animated};
 },files);
 console.log(result);
 if(result.errors.length)process.exitCode=1;
 }finally{await b.close()}
})();
