const sharp=require('sharp'),fs=require('fs'),gif=require('gifenc');
(async()=>{
 const dir='public/situation/';
 for(let i=0;i<6;i++)await sharp('scenario-tools/cities.png').extract({left:512*(i%2)+4,top:512*Math.floor(i/2)+4,width:504,height:504}).webp({quality:91}).toFile(dir+'city'+i+'.webp');
 for(let i=0;i<4;i++){
 const frames=[];
 for(let j=0;j<4;j++){
 const px=await sharp('scenario-tools/team.png').extract({left:Math.round(j*313.5)+2,top:Math.round(i*313.5)+6,width:310,height:303}).ensureAlpha().raw().toBuffer();
 for(let p=3;p<px.length;p+=4)px[p]=px[p]>125?255:0;
 await sharp(px,{raw:{width:310,height:303,channels:4}}).png().toFile(dir+'actor'+i+j+'.png');
 const rgba=new Uint8Array(px),palette=gif.quantize(rgba,128,{format:'rgba4444',oneBitAlpha:true});
 frames.push([gif.applyPalette(rgba,palette,'rgba4444'),palette])}
 for(const state of [0,2,3]){
 const enc=gif.GIFEncoder();
 for(const k of [state,1,0,1,state]){
 const [pixels,palette]=frames[k];enc.writeFrame(pixels,310,303,{palette,delay:k===1?610:430,transparent:true,transparentIndex:palette.findIndex(c=>!c[3]),dispose:2})}
 enc.finish();fs.writeFileSync(dir+'actor'+i+state+'.gif',enc.bytes())
 }
 }
})()
