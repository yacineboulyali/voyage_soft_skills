const sharp=require('sharp'),fs=require('fs');
(async()=>{
 const frames=[];
 for(let i=0;i<6;i++){
 const px=await sharp(__dirname+'/actors.png').extract({left:512*(i%3),top:i<3?0:512,width:512,height:512}).resize(360).ensureAlpha().raw().toBuffer();
 for(let p=3;p<px.length;p+=4)px[p]=px[p]>122?255:0;
 frames.push(px);
 await sharp(px,{raw:{width:360,height:360,channels:4}}).png().toFile('public/situation/'+i+'.png');
 }
 for(const [name,seq,delay] of [['amina',[0,1,0,1,2,0],[340,920,350,800,250,420]],['visitor',[4,3,4,3],[520,850,350,740]],['thanks',[4,5],[350,1800]],['coach',[0,2,0,1],[700,1250,450,850]]]){
 const gif=require('gifenc'),enc=gif.GIFEncoder();
 seq.forEach((n,i)=>{const rgba=new Uint8Array(frames[n]);const pal=gif.quantize(rgba,256,{format:'rgba4444',oneBitAlpha:true});const idx=gif.applyPalette(rgba,pal,'rgba4444');enc.writeFrame(idx,360,360,{palette:pal,delay:delay[i],transparent:true,transparentIndex:pal.findIndex(c=>!c[3]),dispose:2})});
 enc.finish();fs.writeFileSync('public/situation/'+name+'.gif',enc.bytes())
 }
})()
