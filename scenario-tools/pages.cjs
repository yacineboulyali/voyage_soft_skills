const fs=require('node:fs'),{generateSW}=require('workbox-build');
const base='/voyage_soft_skills/',dir='build/pages/voyage_soft_skills';
for(const f of fs.readdirSync(dir+'/assets').filter(x=>/\.(js|css)$/.test(x))){
 const p=dir+'/assets/'+f;
 const s=fs.readFileSync(p,'utf8').replace(/(["'`(])\/(assets|audio|situation)\//g,(_,a,b)=>a+base+b+'/');
 fs.writeFileSync(p,s);
}
const manifest=dir+'/manifest.webmanifest',m=JSON.parse(fs.readFileSync(manifest));
m.start_url=m.scope=base;m.lang='fr';m.icons=[{src:base+'favicon.png',type:'image/png',sizes:'any'}];
fs.writeFileSync(manifest,JSON.stringify(m));
fs.writeFileSync(dir+'/.nojekyll','');
generateSW({globDirectory:dir,globPatterns:['index.html','favicon.png','manifest.webmanifest','assets/**/*.{css,js,gif,mp4,png,jpg}','situation/**/*','audio/**/*'],maximumFileSizeToCacheInBytes:32000000,swDest:dir+'/sw.js',skipWaiting:true,clientsClaim:true,cleanupOutdatedCaches:true,navigateFallback:base+'index.html',inlineWorkboxRuntime:true}).then(({count,size,warnings})=>console.log(count,size,warnings))
