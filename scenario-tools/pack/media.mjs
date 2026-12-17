import sharp from 'sharp';
import fs from 'node:fs';
import optimise,{init} from '@jsquash/oxipng/optimise.js';
import {join} from 'node:path';
globalThis.ImageData ??= class {};
await init(fs.readFileSync(new URL('./node_modules/@jsquash/oxipng/codec/pkg/squoosh_oxipng_bg.wasm',import.meta.url)));
const dir='build/voyage-fluide';
let saved=0;
for(const name of fs.readdirSync(dir+'/situation').filter(n=>n.endsWith('.png'))){
 const file=join(dir,'situation',name);
 const original=fs.readFileSync(file);
 const packed=Buffer.from(await optimise(original,{level:1,optimiseAlpha:false}));
 if(packed.length<original.length){
   saved+=original.length-packed.length;
   fs.writeFileSync(file,packed);
 }
}
console.log('WASM bytes saved',saved);
// Only the map guide is used by the local build. Preserve its timing and loop.
const file=join(dir,'assets','intro_caracter.gif');
const image=sharp(file,{animated:true});
const meta=await image.metadata();
const packed=await image.resize({width:480,withoutEnlargement:true})
 .webp({quality:83,effort:1,delay:meta.delay,loop:meta.loop}).toBuffer();
const out=await sharp(packed,{animated:true}).metadata();
const duration=m=>m.delay.reduce((a,b)=>a+b,0);
if(duration(out)!==duration(meta)||out.loop!==meta.loop||!(out.pages>1))throw Error(file);
fs.writeFileSync(join(dir,'assets','intro_caracter.webp'),packed);
