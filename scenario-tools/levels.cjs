const fs=require('fs');
const levels={};
for(const f of fs.readdirSync('public/situation').filter(n=>n.endsWith('.wav'))){
 const b=fs.readFileSync('public/situation/'+f), rate=b.readUInt32LE(24);
 const start=b.indexOf('data')+8, energy=[];
 for(let i=start;i<b.length;i+=Math.round(rate/50)*2){
 let sum=0,n=0;
 for(let j=i;j<Math.min(b.length-1,i+Math.round(rate/50)*2);j+=2){sum+=b.readInt16LE(j)**2;n++}
 energy.push(Math.sqrt(sum/n));
 }
 const peak=energy.slice().sort((a,b)=>a-b)[Math.floor(energy.length*.94)];
 levels[f]=Buffer.from(energy.map(v=>Math.round(255*Math.min(1,Math.max(0,(v/peak-.035)*1.15)**.65)))).toString('base64')
}
fs.writeFileSync('src/voiceLevels.json',JSON.stringify(levels))
