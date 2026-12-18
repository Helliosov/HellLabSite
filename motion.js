const $=s=>document.querySelector(s),menu=$('#menu'),links=$('nav');
function toggle(open){links.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);menu.innerText=open?'Close':'Menu'}
menu.onclick=()=>toggle(!links.classList.contains('open'));links.onclick=()=>toggle(false);
document.onkeydown=e=>{if(e.key==='Escape')toggle(false)};
document.querySelectorAll('details').forEach((el,i)=>el.ontoggle=()=>{if(el.open)document.querySelectorAll('.layers b').forEach((b,j)=>b.classList.toggle('active',j===2-i))});
const hero=$('.hero'),glass=$('.glass'),a=$('.glass img'),b=$('#next'),motion=$('.motion'),planes=[$('#dust'),$('#chips')];
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true,w,h,dpr,px=0,py=0,t=0,last=0,raf,seed=53;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const particles=Array.from({length:2350},(_,i)=>({x:rand(),y:rand(),z:rand(),u:rand(),v:rand(),s:i<65?2+rand()**3*16:rand()**4*1.25+.12}));
const images=[];
function load(i){if(i<0||i>42||images[i])return;let im=images[i]=new Image;im.src='glass/'+i+'.webp'}
function ready(i){return images[i]?.naturalWidth>0}
function draw(){
 const small=w<=760,cx=w*(small?.52:.73),cy=h*(small?.29:.5),size=glass.offsetWidth,progress=scrollY/h;
 let f=paused?10:Math.max(0,Math.min(41.999,10+Math.sin(t*.56)*7+px*3+progress*34)),k=Math.floor(f);
 for(let i=-2;i<4;i++)load(k+i);
 if(ready(k)&&ready(k+1)){if(a.src!==images[k].src)a.src=images[k].src;if(b.src!==images[k+1].src)b.src=images[k+1].src;b.style.opacity=f-k}
 glass.style.transform='translate(-50%,-50%) translate('+px*12+'px,'+(Math.sin(t*.9)*9+py*10+progress*45)+'px) rotate('+(-4+Math.sin(t*.45)*3-progress*17)+'deg)';
 planes.forEach((plane,j)=>{
 const c=plane.getContext('2d');c.clearRect(0,0,w,h);
 for(let i=0;i<particles.length;i++){
 const p=particles[i],angle=p.x*6.283+t*.027*(.3+p.z),r=(.45+p.y**2*.65)*size;
 const X=Math.cos(angle)*r,Y=Math.sin(angle)*r*(.46+p.v*.19)+(p.u-.5)*size*.36;
 let x=cx+X*.9+Y*.43+px*p.z*28,y=cy-X*.43+Y*.9+py*p.z*23+progress*p.z*135;
 if(i>1730){x=p.x*w;y=p.y*h+Math.sin(t*.4+p.u*6)*8}
 if(j!==Number(i<65&&p.z>.7)||x<0||x>w||y<0||y>h)continue;
 const opacity=Math.min(1,Math.max(.05,small?(1-y/h*1.55)*2:(x/w-.31)*4))*(.45+.45*p.u+.1*Math.sin(t+p.v*9));
 c.globalAlpha=opacity;
 if(i>=65){c.fillStyle=p.z>.68?'#99daff':'#276dff';c.fillRect(x,y,p.s,p.s);continue}
 const s=p.s*(small?.54:1);c.save();c.translate(x,y);c.rotate(p.u*6+t*(p.v-.5)*.8);
 const g=c.createLinearGradient(-s,0,s*.7,s*.38);g.addColorStop(0,'#83deff');g.addColorStop(.21,'#1059e9');g.addColorStop(.5,'#041439');g.addColorStop(.92,'#367aff');g.addColorStop(1,'#c8f5ff');
 c.fillStyle=g;c.beginPath();c.moveTo(-s,0);c.lineTo(s*.76,-s*p.v);c.lineTo(s*.42,s*.6);c.closePath();c.fill();
 c.fillStyle='#92cdff';c.beginPath();c.moveTo(-s,0);c.lineTo(s*.76,-s*p.v);c.lineTo(s*.21,-s*p.v*.53);c.fill();c.restore()
 }})
}
function resize(){w=hero.clientWidth;h=hero.clientHeight;dpr=Math.min(2,devicePixelRatio);planes.forEach(c=>{c.width=w*dpr;c.height=h*dpr;c.getContext('2d').scale(dpr,dpr)});draw()}
function frame(now){if(now-last>30){t+=Math.min(.06,(now-last)/1000);last=now;draw()}raf=requestAnimationFrame(frame)}
function sync(){cancelAnimationFrame(raf);motion.setAttribute('aria-pressed',paused);motion.lastElementChild.textContent=paused?'Play motion':'Pause motion';if(!paused&&visible)raf=requestAnimationFrame(frame)}
motion.onclick=()=>{paused=!paused;sync()};hero.onpointermove=e=>{if(!paused){px=e.clientX/w*2-1;py=e.clientY/h*2-1}};
new IntersectionObserver(es=>{visible=es[0].isIntersecting;sync()}).observe(hero);
addEventListener('resize',resize);resize();sync();
