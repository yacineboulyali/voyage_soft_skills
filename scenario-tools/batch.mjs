import {pipeline,env} from '@huggingface/transformers';
import fs from 'node:fs';
env.cacheDir='./scenario-tools/node_modules/.cache';
const tts=await pipeline('text-to-speech','Xenova/mms-tts-ara',{dtype:'q8',session_options:{intraOpNumThreads:2,interOpNumThreads:1}});
for(const [id,[fr,ar]] of Object.entries(JSON.parse(fs.readFileSync('scenario-tools/voice.json')))){
 if(fs.existsSync("public/situation/"+id+"-ar.wav"))continue; const {audio,sampling_rate}=await tts(ar);
 const rate=Math.round(sampling_rate*(id.startsWith('f')?1.09:0.97));
 const b=Buffer.alloc(44+audio.length*2);
 b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(b.length-44,40);
 audio.forEach((x,i)=>b.writeInt16LE(Math.round(Math.max(-1,Math.min(1,x))*30000),44+i*2));fs.writeFileSync('public/situation/'+id+'-ar.wav',b);console.log(id,audio.length/rate);
}
