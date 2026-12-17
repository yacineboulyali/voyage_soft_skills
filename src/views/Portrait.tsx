import {useEffect,useRef,type RefObject} from 'react';
import levels from '../voiceLevels.json';

// Mouth center, half width, resting curvature, eye centers and skin tone in source pixels.
const rigs:Record<string,[number,number,number,number,number,number,number,number,string]>={
 '1':[185,165,15,3,165,122,208,120,'#efa974'],
 '3':[209,157,15,-3,186,112,228,105,'#e99a65'],
 '4':[199,155,13,-3,175,112,217,106,'#eaa16d'],
 '5':[188,150,16,4,164,109,204,101,'#f2a875'],
 actor01:[171,138,18,4,149,96,193,94,'#efb284'],
 actor02:[174,137,13,-3,150,96,195,94,'#efb284'],
 actor03:[170,138,18,4,149,96,193,94,'#efb284'],
 actor11:[171,141,17,3,148,98,189,94,'#e39a66'],
 actor12:[175,139,15,-3,149,98,190,93,'#e39a66'],
 actor13:[172,141,17,4,148,98,189,94,'#e39a66'],
 actor21:[172,128,17,4,150,88,189,84,'#c27a45'],
 actor22:[176,128,14,-3,150,88,190,83,'#c27a45'],
 actor23:[172,128,18,4,150,88,190,83,'#c27a45'],
 actor31:[171,138,17,4,148,97,189,93,'#e6a474'],
 actor32:[174,135,14,-3,150,96,190,93,'#e6a474'],
 actor33:[172,138,17,4,148,97,189,93,'#e6a474']
};
type Props={pose:string,voice:RefObject<HTMLAudioElement|null>,clip:string};
export default function Portrait({pose,voice,clip}:Props){
 const canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
 const el=canvas.current!,ctx=el.getContext('2d');
 if(!ctx)return;
 const c=ctx,art=new Image(),reduced=matchMedia('(prefers-reduced-motion: reduce)');

 const samples=atob((levels as Record<string,string>)[clip]||'');
 const [x,y,w,curve,ex,ey,rx,ry,skin]=rigs[pose]; let tint=skin;
 let frame=0,last=0,open=0,accent=0,epoch=0,disposed=false;
 function paint(now:number){
 if(disposed)return;
 if(!epoch)epoch=now;
 const dt=Math.min(80,now-last),t=(now-epoch)/1000;last=now;
 const a=voice.current;
 const pos=(a?.currentTime??0)*50;
 const i=Math.floor(pos), mix=pos-i;
 const target=a&&!a.paused&&!a.ended?
 ((samples.charCodeAt(i)||0)*(1-mix)+(samples.charCodeAt(i+1)||0)*mix)/255:0;
 open+=(target-open)*(1-Math.exp(-dt/(target>open?30:62)));
 accent+=(open-accent)*(1-Math.exp(-dt/175));
 const phase=(t+1.9)%(3.55+x%7*.12)-3.25;
 const blink=Math.cos(Math.min(1,Math.abs(phase)/(phase < 0 ? .085 : .145))*Math.PI/2)**2;
 c.clearRect(0,0,el.width,el.height);
 c.save();
 if(!reduced.matches){
 const entry=Math.exp(-t*13);
 const beat=(a?.currentTime??0)*5.1;
 const tilt=.004*Math.sin(1.5*t)+.018*accent*Math.sin(beat);
 c.translate(x+.75*Math.sin(t*1.2),el.height+entry*5+1.45*Math.sin(2.2*t)+accent*3*Math.sin(beat+.7));
 c.rotate(tilt);
 c.translate(-x,-el.height);
 }
 c.drawImage(art,0,0);
 if(!reduced.matches){
 c.lineJoin='round';c.lineCap='round';
 c.save();c.translate(x,y);
 if(['3','4','5'].includes(pose))c.rotate(-.15);
 // Cover only the ink of the original mouth, leaving the beard and chin intact.
 c.fillStyle=tint;
 const worried=curve<0&&pose!=='3';
 const half=worried?6:10.5;
 c.beginPath();c.roundRect(-w-2,-half,2*w+4,2*half,4);c.fill();
 const width=w*(.83+.15*open),h=open*15;
 c.translate(0,-1.5-h*.26);
 c.strokeStyle='#421d16';c.lineWidth=2.1;
 c.beginPath();c.moveTo(-width,0);c.quadraticCurveTo(0,curve*2-h*.32,width,0);
 if(h>.7){c.quadraticCurveTo(0,curve*2+h*1.6,-width,0);c.closePath();c.fillStyle='#531b18';c.fill();
 c.save();c.clip();c.fillStyle='#d47060';c.beginPath();c.ellipse(0,h*.86+curve,9,4,0,0,Math.PI*2);c.fill();
 c.fillStyle='#fff5dc';c.fillRect(-width,-6,2*width,6+curve);c.restore()}
 c.stroke();c.restore();
 if(blink>.001)for(const [cx,cy] of [[ex,ey],[rx,ry]]){
 c.save();c.translate(cx,cy);
 const k=pose.startsWith('actor0')?10:11;
 c.beginPath();c.ellipse(0,0,k,12,0,0,Math.PI*2);c.clip();
 const lid=12*(1-blink);
 c.fillStyle=skin;c.fillRect(-12,-13,24,13-lid);c.fillRect(-12,lid,24,13);
 c.strokeStyle='#311913';c.lineWidth=2.2;c.beginPath();c.moveTo(-k,-lid);c.quadraticCurveTo(0,-lid+3,k,-lid);c.stroke();c.restore()
 }
 }
 c.restore();
 if(!reduced.matches)frame=requestAnimationFrame(paint);
 }
 function restart(){cancelAnimationFrame(frame);if(art.naturalWidth)paint(performance.now())}
 const audio=voice.current;
 if(audio)audio.dataset.waitingForPortrait='true';
 function ready(){
   if(disposed||!audio)return;
   delete audio.dataset.waitingForPortrait;
   audio.dispatchEvent(new Event('portraitready'));
 }
 art.onerror=ready;
 art.onload=()=>{if(disposed)return;el.width=art.naturalWidth;el.height=art.naturalHeight;
 c.drawImage(art,0,0);
 if(!['3','4','5'].includes(pose)&&!pose.startsWith('actor1')){
 const data=c.getImageData(x-w-7,y-2,4,5).data;
 const rgb=[0,1,2].map(k=>{let v=0;for(let i=k;i<data.length;i+=4)v+=data[i];return Math.round(v/20)});
 if(rgb[0]>155)tint='rgb('+rgb.join(',')+')';
 }
 restart();
 el.dataset.rendered=pose;
 ready()};
 art.fetchPriority='high';
 art.src='/situation/'+pose+'.png';
 const caption=audio?.nextElementSibling as HTMLElement|null;
 const progress=()=>{
   if(!caption||!audio)return;
   const pct=audio.duration?audio.currentTime/audio.duration*100:0;
   caption.style.background='linear-gradient(to '+(caption.closest('[dir=rtl]')?'left':'right')+', #e6af54, #e6af54) '+(caption.closest('[dir=rtl]')?'right':'left')+' bottom / '+pct+'% 2px no-repeat';
 };
 audio?.addEventListener('timeupdate',progress);
 progress();
 const signal=()=>window.dispatchEvent(new CustomEvent('dialogue',{detail:!!audio&&!audio.paused&&!audio.ended&&audio.readyState>=3&&audio.volume>0}));
 const events=['playing','pause','waiting','ended','volumechange'];
 events.forEach(e=>audio?.addEventListener(e,signal));
 reduced.addEventListener('change',restart);
 return ()=>{disposed=true;delete el.dataset.rendered;audio?.removeEventListener('timeupdate',progress);
 events.forEach(e=>audio?.removeEventListener(e,signal));
 window.dispatchEvent(new CustomEvent('dialogue',{detail:false}));
 cancelAnimationFrame(frame);reduced.removeEventListener('change',restart)}
 },[pose,voice,clip]);
 return <canvas data-pose={pose} className="sit-portrait" ref={canvas} aria-hidden="true"/>;
}
