const fs=require('fs'),ort=require('onnxruntime-node');
const root=__dirname+'/node_modules/.cache/Xenova/mms-tts-ara/';
const vocab=require(root+'tokenizer.json').model.vocab;
(async()=>{
const session=await ort.InferenceSession.create(root+'onnx/model_quantized.onnx',{intraOpNumThreads:1,interOpNumThreads:1});
for(const [id,[fr,ar]] of Object.entries(require('./voice.json')).reverse()){
 if(!id.startsWith("fstep") && fs.existsSync('public/situation/'+id+'-ar.wav'))continue;
 const input=[0];for(const c of ar)if(vocab[c]!=null)input.push(vocab[c],0);
 const tensor=a=>new ort.Tensor('int64',BigInt64Array.from(a,BigInt),[1,a.length]);
 console.time(id);
 const result=await session.run({input_ids:tensor(input),attention_mask:tensor(input.map(()=>1))});
 const audio=result.waveform.data,sampling_rate=16000;
 console.timeEnd(id);
 const rate=Math.round(sampling_rate*(id.startsWith('f')?1.09:0.97));
 const b=Buffer.alloc(44+audio.length*2);
 b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(b.length-44,40);
 audio.forEach((x,i)=>b.writeInt16LE(Math.round(Math.max(-1,Math.min(1,x))*30000),44+i*2));fs.writeFileSync('public/situation/'+id+'-ar.wav',b);console.log(id,audio.length/rate);
}
})()

