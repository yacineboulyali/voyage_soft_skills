const {generateSW}=require('workbox-build');
const dir='build/voyage-fluide';
generateSW({globDirectory:dir,globPatterns:['index.html','favicon.png','manifest.webmanifest','assets/**/*.{css,js,png,jpg,webp}','situation/*.{webp,png,wav}','audio/**/*'],maximumFileSizeToCacheInBytes:32000000,swDest:dir+'/sw.js',skipWaiting:true,clientsClaim:true,cleanupOutdatedCaches:true,navigateFallback:'/index.html',inlineWorkboxRuntime:true}).then(({count,size,warnings})=>console.log(count,size,warnings))
