const fs=require('fs');
const scenes=fs.readFileSync('scenario-tools/briefs.txt','utf8').trim().split(/\r?\n/).map((s,i)=>{const [actor,fr,ar,f,a]=s.split('|');return {id:require('../offline/export-ab586b43.json').flatMap(c=>c.missions)[i+1].id,actor:+actor,title:[fr,ar],line:[f,a],key:(actor%2?'m':'f')+(i+1)}});
fs.writeFileSync('src/briefs.json',JSON.stringify(scenes,null,2));
let lines=Object.fromEntries(scenes.map(x=>[x.key,x.line]));
for(const who of ['m','f'])for(const [i,pair] of [
['Un membre de l’équipe conteste ton choix. Que proposes-tu ?','يعترض أحد أعضاء الفريق على قرارك. ماذا تقترح؟'],
['Nous avons un point de départ. Il faut maintenant coordonner nos efforts.','لدينا الآن نقطة انطلاق. علينا تنسيق جهودنا.'],
['Le délai se rapproche. Comment vérifier que la solution fonctionne ?','اقترب الموعد. كيف تتحقق من نجاح الحل؟'],
['Nos avis divergent encore. Comment corriger le tir ?','ما زلنا مختلفين. كيف نصحح المسار؟'],
['Qu’est-ce qui a changé après ton intervention ? Que ferais-tu autrement ?','ماذا تغير بعد تدخلك؟ وما الذي ستفعله بشكل مختلف؟']
].entries())lines[who+'step'+i]=pair;
fs.writeFileSync('scenario-tools/voice.json',JSON.stringify(lines));
fs.writeFileSync('scenario-tools/batch.mjs',fs.readFileSync('scenario-tools/arabic.mjs','utf8').replace("dtype:'q8'","dtype:'q8',session_options:{intraOpNumThreads:2,interOpNumThreads:1}").replace('src/situation.json','scenario-tools/voice.json').replace("startsWith('a')","startsWith('f')").replace(' const {audio',' if(fs.existsSync("public/situation/"+id+"-ar.wav"))continue; const {audio'));
