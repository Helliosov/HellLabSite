const $=s=>document.querySelector(s),menu=$('#menu'),links=$('nav');
function toggle(open){links.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);menu.innerText=open?'Close':'Menu'}
menu.onclick=()=>toggle(!links.classList.contains('open'));links.onclick=()=>toggle(false);
document.onkeydown=e=>{if(e.key==='Escape')toggle(false)};
document.querySelectorAll('details').forEach((el,i)=>el.ontoggle=()=>{if(el.open)document.querySelectorAll('.layers b').forEach((b,j)=>b.classList.toggle('active',j===2-i))});
const hero=$(".scene"),glass=$('.glass'),a=$('.glass img'),b=$('#next'),motion=$('.motion'),planes=[$('#dust'),$('#chips')];
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true,w,h,dpr,px=0,py=0,t=0,last=0,raf,seed=53;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const particles=Array.from({length:390},(_,i)=>({x:rand(),y:rand(),z:rand(),u:rand(),v:rand(),s:i<12?2+rand()**3*16:rand()**4*1.25+.12}));
function draw(){
 px+=(tx-px)*.085;py+=(ty-py)*.085;focus+=(aim-focus)*.10;
 const small=w<=760,progress=phase(),fade=smooth(progress*1.6),pin=camera(progress,small);
 const cx=pin.x+(w*(small?.5:.73)-pin.x)*fade,cy=pin.y+(h*(small?.56:.5)-pin.y)*fade,size=glass.offsetWidth;
 glass.style.left=glass.style.top='0';
 glass.style.opacity=1-fade;
 glass.style.transform='translate3d('+cx+'px,'+cy+'px,0) translate(-50%,-50%) scale('+pin.z+') perspective(900px) rotateY('+(-fade*46)+'deg) rotate('+(-4-fade*13)+'deg)';
 planes.forEach((plane,j)=>{
 const c=plane.getContext('2d');c.clearRect(0,0,w,h);
 if(!j)weather(c,progress)
 });
 if(fade>0&&progress<4)sculpt(planes[1].getContext("2d"),progress,fade*(1-smooth(progress-3)),cx,cy,size);
}
function resize(){w=hero.clientWidth;h=hero.clientHeight;dpr=Math.min(w<761?1.55:1.75,devicePixelRatio);planes.forEach(c=>{c.width=w*dpr;c.height=h*dpr;c.getContext('2d').scale(dpr,dpr)});draw()}
function frame(now){if(now-last>30){t+=Math.min(.06,(now-last)/1000);last=now;draw()}raf=requestAnimationFrame(frame)}
function sync(){document.body.classList.toggle("paused",paused);cancelAnimationFrame(raf);motion.setAttribute('aria-pressed',paused);motion.lastElementChild.textContent=paused?'Play motion':'Pause motion';if(!paused&&visible&&!document.querySelector("dialog[open]"))raf=requestAnimationFrame(frame)}
motion.onclick=()=>{paused=!paused;sync()};document.onpointermove=e=>{if(!paused){px=e.clientX/w*2-1;py=e.clientY/h*2-1}};
new IntersectionObserver(es=>{visible=es[0].isIntersecting;sync()}).observe(hero);
const sections=[...document.querySelectorAll('main section')];
function smooth(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
function phase(){
 const y=scrollY, anchors=sections.map((s,i)=>i?s.offsetTop+Math.max(0,s.offsetHeight-document.documentElement.clientHeight)*.28:0);
 let i=0;while(i<4&&y>=anchors[i+1])i++;
 return i===4?4:i+smooth((y-anchors[i])/(anchors[i+1]-anchors[i]))
}
const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),norm=a=>Math.hypot(...a),mul=(a,k)=>a.map(v=>v*k);
const shards=[],tau=2*Math.PI;
function divide(a,b,c,n){
 if(n){let d=mix(a,b,.5),e=mix(b,c,.5),f=mix(c,a,.5);for(let tri of [[a,d,f],[d,b,e],[f,e,c],[d,e,f]])divide(...tri,n-1);return}
 let tri=[a,b,c].map(q=>mul(q,(.69+.31*norm(q))/norm(q))),i=shards.length,ang=i*2.39996,r=.65+rand()*.65;
 let y=rand()*1.54-.77,x=Math.abs(y)<.17?rand()*1.32-.66:(rand()<.5?-1:1)*(.26+rand()*.39);
 const start=[x-y*.22,y+x*.13,rand()*.15],burst=[Math.cos(ang)*r,Math.sin(ang)*r,rand()*1.4-.7];
 const l=i%3,sector=Math.floor(i/3)%28,band=Math.floor(i/84)%2,step=tau/28,A=step*sector,B=A+step,R=.32+band*.36,S=R+.34;
 const disk=(a,r)=>[Math.cos(a)*r,(l-1)*.52,Math.sin(a)*r];
 let layer=Math.floor(i/168)%2?[disk(A,R),disk(A,S),disk(B,S)]:[disk(A,R),disk(B,R),disk(B,S)];
 shards.push({l,tri,start,burst,layer,spin:rand()*tau,scale:.045+rand()*.145})
}
for(let j of [-1,1])for(let i=0;i<4;i++){let p=a=>[Math.cos(a),0,Math.sin(a)];divide([0,j,0],p(i*tau/4),p((i+1)*tau/4),3)}
function sculpt(c,p,fade,cx,cy,size){
 let faces=[],a=t*.24+p*2.5+px*.22,tilt=.42+.14*Math.sin(t*.6),C=Math.cos(a),S=Math.sin(a),U=Math.cos(tilt),V=Math.sin(tilt);
 function rotate([x,y,z]){let X=x*C-z*S,Z=x*S+z*C;return [X,y*U-Z*V,y*V+Z*U]}
 const scale=size*(.35+.042*Math.cos(p*Math.PI)),spread=Math.sin(Math.PI*p)**2;
 for(let {l,tri,start,burst,layer,spin,scale:k} of shards){
 let theta=spin+t*.42+p*2,cloud=rotate(mul(burst,.88+.13*Math.cos(spin+t*1.3+mode*2)+.32*Math.max(0,1-(t-wave)))),q=tri.map((vertex,j)=>{
 let beta=theta+j*tau/3,dx=k*Math.cos(beta),dy=k*.53*Math.sin(beta);
 let chip=[cloud[0]+dx,cloud[1]+dy,cloud[2]+k*Math.sin(beta+spin)],hpoint=[start[0]+dx*.63,start[1]+dy,start[2]],rock=rotate(mul(vertex,1+.065*Math.sin(t*2+vertex[1]*5)+.22*Math.max(0,1-(t-wave)))),plate=rotate(mul(layer[j],1+.19*Math.max(0,1-Math.abs(focus-l))));
 let v=p<1?mix(hpoint,chip,p):p<2?mix(chip,rock,p-1):p<3?mix(rock,plate,p-2):mix(plate,mul(chip,2.4),p-3);
 return v.map((x,j)=>x+burst[j]*spread*.34)
 });
 let [A,B,D]=q, [x,y,z]=B.map((v,i)=>v-A[i]),[u,v,w]=D.map((v,i)=>v-A[i]),normal=[y*w-z*v,z*u-x*w,x*v-y*u],L=norm(normal)||1;
 let shine=Math.abs((normal[0]*.39-normal[1]*.77+normal[2]*.49)/L);
 let points=q.map(([x,y,z])=>[cx+x*scale*4/(4-z),cy+y*scale*4/(4-z)]);
 faces.push({l,points,z:A[2]+B[2]+D[2],shine,spin})
 }
 faces.sort((a,b)=>a.z-b.z);c.save();c.globalAlpha=fade;
 const glow=c.createRadialGradient(cx,cy,0,cx,cy,size*.47);glow.addColorStop(0,'#52dfff');glow.addColorStop(.21,'#046aff95');glow.addColorStop(1,'#052cff00');c.fillStyle=glow;c.fillRect(0,0,w,h);
 for(let {l,points:[A,B,D],z,shine,spin} of faces){
 let strength=Math.max(0,1-Math.abs(3-p)*3),active=Math.max(0,1-Math.abs(l-focus));let light=shine**8+strength*active*.52,alpha=.55+.23*Math.sin(spin)+.12*z;
 let g=c.createLinearGradient(...A,...D);g.addColorStop(0,'hsla(195,100%,'+(42+light*57)+'%,.94)');g.addColorStop(.16,'hsla(216,100%,'+(21+light*72)+'%,.87)');g.addColorStop(1,'hsla(228,92%,'+(8+shine*24)+'%,.85)');
 c.globalAlpha=fade*(1-strength*(1-active)*.64)*Math.min(1,Math.max(.22,alpha+.22));c.beginPath();c.moveTo(...A);c.lineTo(...B);c.lineTo(...D);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='rgba(146,218,255,'+(.23+.73*light)+')';c.lineWidth=.68;c.stroke()
 }c.restore()
}
let tx=0,ty=0,wave=-10,focus=0,aim=0,mode=0,selected=0;
const header=$('header'),navItems=[...links.children],buttons=[...document.querySelectorAll('.layerpick')];
const explanations=[$('#explain').textContent,'Compare each file with the signed release inventory. A mismatch can reveal an altered file even when its name stays the same.','Watch for unexpected changes after launch. A useful check must also account for legitimate updates and different system configurations.'];
buttons.forEach((el,i)=>el.onclick=()=>{
 selected=i;aim=i;wave=t;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));$('#explain').textContent=explanations[i];if(paused){focus=aim;draw()}
});
document.querySelectorAll('details').forEach((el,i)=>el.ontoggle=()=>{if(el.open){wave=t;mode=i;if(paused)draw()}});
function pointer(e){if(paused)return;tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1}
document.onpointermove=pointer;
document.addEventListener('pointerdown',e=>{pointer(e);if(!paused&&!e.target.closest('button,a,summary'))wave=t});
document.addEventListener('touchmove',e=>pointer(e.touches[0]),{passive:true});
const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('enter');observer.unobserve(target)}}),{threshold:.12});
document.querySelectorAll('h1,h2,.row,details,.layerpick,.action').forEach(el=>observer.observe(el));
function track(){
 let i=Math.round(phase());header.classList.toggle('scrolled',scrollY>45);
 header.style.setProperty('--read',100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%');
 navItems.forEach((item,j)=>{if(j+1===i)item.setAttribute('aria-current','location');else item.removeAttribute('aria-current')})
}
addEventListener('scroll',track,{passive:true});track();
const shots=[...document.querySelectorAll('#world img')];
function camera(p,small){
 const n=Math.min(3,Math.floor(p)),u=p-n;
 const dx=(px*.008+.006*Math.sin(t*.42))*w,dy=(py*.006+.005*Math.cos(t*.52))*h;
 let pin;
 shots.forEach((el,i)=>{
 const start=n===i,end=n+1===i;
 if(!start&&!end){el.style.visibility='hidden';return}
 el.style.visibility='visible';el.style.zIndex=end?2:1;
 el.style.opacity=end?smooth((u-.1)/.8):1;
 const r=i===0?1942/809:1672/941,base=Math.max(w/r,h);
 const z=1.055+.022*Math.sin(t*.52)+.135*(start?u:-(1-u)*.13);
 const H=base*z,W=H*r,fx=[.772,.77,.71,.685][i],fy=i===0?.396:.50;
 const X=Math.min(-1,Math.max(w-W+1,w*(small?.5:.734)+dx-W*fx));
 const Y=Math.min(-1,Math.max(h-H+1,h*(small?.455:.416)+dy-H*fy));
 el.style.width=base*r+'px';el.style.height=base+'px';
 el.style.transform='translate3d('+X+'px,'+Y+'px,0) scale('+z+')';
 if(!i)pin={x:X+W*fx,y:Y+H*fy,z:z/1.055};
 });
 return pin||{x:w*(small?.5:.734)+dx,y:h*.49+dy,z:1}
}
function weather(c,p){
 c.save();
 const wind=t*.024+.013*Math.sin(t*.63);
 for(let i=12;i<particles.length;i++){
 const a=particles[i],d=.14+a.z**3;
 const x=((a.x+wind*d+1+.014*Math.sin(t*.75+a.u*12)+px*.018*d)%1)*(w+20)-10;
 const y=((a.y+t*.068*d+.008*Math.cos(a.v*9+t)+1)%1)*(h+18)-9;
 const r=.34+d*d*(w<760?1.55:2.55);
 c.globalAlpha=(.29+.55*a.v)*(.78+.22*Math.sin(t*1.7+a.x*60));
 c.fillStyle='#fff';c.beginPath();c.arc(x,y,r,0,tau);c.fill();
 }
 c.globalCompositeOperation='screen';
 for(let i=0;i<5;i++){
 const x=w*(.5+.09*i+.1*Math.sin(t*.34+i*.52+p)),b=w*(.02+.025*(i%3));
 const g=c.createLinearGradient(x,0,x+b*2,b*.75);
 g.addColorStop(0,'#cdf4ff00');g.addColorStop(.51,'#eafaff');g.addColorStop(1,'#daefff00');
 c.globalAlpha=.065+.05*Math.sin(t*.7+i);c.fillStyle=g;c.fillRect(0,0,w,h)
 }
 for(let i=0;i<105;i++){
 const a=particles[i],y=h*(.77+.22*a.y),x=w*a.x+Math.sin(t*.8+i)*8;
 c.globalAlpha=(.5+.5*Math.sin(t*2+a.z*50))**5*.66;c.fillStyle='#f8feff';
 c.beginPath();c.ellipse(x,y,1+a.v**3*w*.018,.3+a.u*.65,0,0,tau);c.fill()
 }
 c.restore()
}
addEventListener('scroll',()=>{if(paused)draw()},{passive:true});addEventListener('resize',resize);resize();sync();
(()=>{
 const film=$('#film'),video=film.querySelector('video'),reel=$('#reel');
 let timer;
 function stop(){
 clearTimeout(timer);video.pause();film.close();film.style.opacity=1;sync()
 }
 function play(){
 if(!film.showModal||film.open)return;
 film.showModal();cancelAnimationFrame(raf);
 video.muted=true;
 if(!video.getAttribute('src'))video.src='opening.mp4';
 video.currentTime=0;
 video.play().then(()=>{try{sessionStorage.setItem('hl-flight','1')}catch{}}).catch(()=>{if(film.open)stop()});
 }
 video.onended=()=>{film.style.opacity=0;timer=setTimeout(stop,330)};
 video.onerror=()=>{if(film.open)stop()};
 film.querySelector('button').onclick=stop;film.oncancel=e=>{e.preventDefault();stop()};reel.onclick=play;
 let seen=false;try{seen=sessionStorage.getItem('hl-flight')}catch{}
 if(!paused&&!seen&&!location.hash&&scrollY<5)play()
})();
