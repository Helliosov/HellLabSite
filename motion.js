const $=s=>document.querySelector(s),menu=$('#menu'),links=$('nav');
function toggle(open){links.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);menu.innerText=open?'Close':'Menu'}
menu.onclick=()=>toggle(!links.classList.contains('open'));links.onclick=()=>toggle(false);
document.onkeydown=e=>{if(e.key==='Escape')toggle(false)};
document.querySelectorAll('details').forEach((el,i)=>el.ontoggle=()=>{if(el.open)document.querySelectorAll('.layers b').forEach((b,j)=>b.classList.toggle('active',j===2-i))});
const hero=$(".scene"),glass=$('.glass'),a=$('.glass img'),b=$('#next'),motion=$('.motion'),planes=[$('#dust'),$('#chips')];
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true,w,h,dpr,px=0,py=0,t=0,last=0,raf,seed=53;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const particles=Array.from({length:2350},(_,i)=>({x:rand(),y:rand(),z:rand(),u:rand(),v:rand(),s:i<65?2+rand()**3*16:rand()**4*1.25+.12}));
const images=[];
function load(i){if(i<0||i>42||images[i])return;let im=images[i]=new Image;im.src='glass/'+i+'.webp'}
function ready(i){return images[i]?.naturalWidth>0}
function draw(){
 const small=w<=760,cx=w*(small?.5:.73),cy=h*(small?.53:.5),size=glass.offsetWidth,progress=phase(),fade=smooth(Math.min(progress,4-progress)*1.6);glass.style.opacity=1-fade;
 let f=paused?10:Math.max(0,Math.min(41.999,10+Math.sin(t*.56)*7+px*3+Math.sin(progress*1.57)*14)),k=Math.floor(f);
 for(let i=-2;i<4;i++)load(k+i);
 if(ready(k)&&ready(k+1)){if(a.src!==images[k].src)a.src=images[k].src;if(b.src!==images[k+1].src)b.src=images[k+1].src;b.style.opacity=f-k}
 glass.style.transform='translate(-50%,-50%) translate('+px*12+'px,'+(Math.sin(t*.9)*9+py*10+0)+'px) rotate('+(-4+Math.sin(t*.45)*3-fade*13)+'deg)';
 planes.forEach((plane,j)=>{
 const c=plane.getContext('2d');c.clearRect(0,0,w,h);
 for(let i=0;i<particles.length;i++){
 const p=particles[i],angle=p.x*6.283+t*.027*(.3+p.z),r=(.45+p.y**2*.65)*size;
 const X=Math.cos(angle)*r,Y=Math.sin(angle)*r*(.46+p.v*.19)+(p.u-.5)*size*.36;
 let x=cx+X*.9+Y*.43+px*p.z*28,y=cy-X*.43+Y*.9+py*p.z*23+Math.sin(progress)*p.z*50;
 if(i>1730){x=p.x*w;y=p.y*h+Math.sin(t*.4+p.u*6)*8}
 if(j!==Number(i<65&&p.z>.7)||x<0||x>w||y<0||y>h)continue;
 const opacity=Math.min(1,Math.max(.05,small?1:(x/w-.31)*4))*(.45+.45*p.u+.1*Math.sin(t+p.v*9));
 c.globalAlpha=opacity;
 if(i>=65){c.fillStyle=p.z>.68?'#99daff':'#276dff';c.fillRect(x,y,p.s,p.s);continue}
 const s=p.s*(small?.54:1);c.save();c.translate(x,y);c.rotate(p.u*6+t*(p.v-.5)*.8);
 const g=c.createLinearGradient(-s,0,s*.7,s*.38);g.addColorStop(0,'#83deff');g.addColorStop(.21,'#1059e9');g.addColorStop(.5,'#041439');g.addColorStop(.92,'#367aff');g.addColorStop(1,'#c8f5ff');
 c.fillStyle=g;c.beginPath();c.moveTo(-s,0);c.lineTo(s*.76,-s*p.v);c.lineTo(s*.42,s*.6);c.closePath();c.fill();
 c.fillStyle='#92cdff';c.beginPath();c.moveTo(-s,0);c.lineTo(s*.76,-s*p.v);c.lineTo(s*.21,-s*p.v*.53);c.fill();c.restore()
 }})
 if(fade>0)sculpt(planes[1].getContext("2d"),progress,fade,cx,cy,size)
}
function resize(){w=hero.clientWidth;h=hero.clientHeight;dpr=Math.min(2,devicePixelRatio);planes.forEach(c=>{c.width=w*dpr;c.height=h*dpr;c.getContext('2d').scale(dpr,dpr)});draw()}
function frame(now){if(now-last>30){t+=Math.min(.06,(now-last)/1000);last=now;draw()}raf=requestAnimationFrame(frame)}
function sync(){cancelAnimationFrame(raf);motion.setAttribute('aria-pressed',paused);motion.lastElementChild.textContent=paused?'Play motion':'Pause motion';if(!paused&&visible)raf=requestAnimationFrame(frame)}
motion.onclick=()=>{paused=!paused;sync()};document.onpointermove=e=>{if(!paused){px=e.clientX/w*2-1;py=e.clientY/h*2-1}};
new IntersectionObserver(es=>{visible=es[0].isIntersecting;sync()}).observe(hero);
const sections=[...document.querySelectorAll('main section')];
function smooth(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
function phase(){
 const y=scrollY, anchors=sections.map((s,i)=>i?s.offsetTop+Math.max(0,s.offsetHeight-innerHeight)*.28:0);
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
 shards.push({tri,start,burst,layer,spin:rand()*tau,scale:.045+rand()*.145})
}
for(let j of [-1,1])for(let i=0;i<4;i++){let p=a=>[Math.cos(a),0,Math.sin(a)];divide([0,j,0],p(i*tau/4),p((i+1)*tau/4),3)}
function sculpt(c,p,fade,cx,cy,size){
 let faces=[],a=t*.24+p*2.5+px*.22,tilt=.42+.14*Math.sin(t*.6),C=Math.cos(a),S=Math.sin(a),U=Math.cos(tilt),V=Math.sin(tilt);
 function rotate([x,y,z]){let X=x*C-z*S,Z=x*S+z*C;return [X,y*U-Z*V,y*V+Z*U]}
 const scale=size*(.35+.042*Math.cos(p*Math.PI)),spread=Math.sin(Math.PI*p)**2;
 for(let {tri,start,burst,layer,spin,scale:k} of shards){
 let theta=spin+t*.42+p*2,cloud=rotate(burst),q=tri.map((vertex,j)=>{
 let beta=theta+j*tau/3,dx=k*Math.cos(beta),dy=k*.53*Math.sin(beta);
 let chip=[cloud[0]+dx,cloud[1]+dy,cloud[2]+k*Math.sin(beta+spin)],hpoint=[start[0]+dx*.63,start[1]+dy,start[2]],rock=rotate(vertex),plate=rotate(layer[j]);
 let v=p<1?mix(hpoint,chip,p):p<2?mix(chip,rock,p-1):p<3?mix(rock,plate,p-2):mix(plate,hpoint,p-3);
 return v.map((x,j)=>x+burst[j]*spread*.34)
 });
 let [A,B,D]=q, [x,y,z]=B.map((v,i)=>v-A[i]),[u,v,w]=D.map((v,i)=>v-A[i]),normal=[y*w-z*v,z*u-x*w,x*v-y*u],L=norm(normal)||1;
 let shine=Math.abs((normal[0]*.39-normal[1]*.77+normal[2]*.49)/L);
 let points=q.map(([x,y,z])=>[cx+x*scale*4/(4-z),cy+y*scale*4/(4-z)]);
 faces.push({points,z:A[2]+B[2]+D[2],shine,spin})
 }
 faces.sort((a,b)=>a.z-b.z);c.save();c.globalAlpha=fade;
 const glow=c.createRadialGradient(cx,cy,0,cx,cy,size*.47);glow.addColorStop(0,'#52dfff');glow.addColorStop(.21,'#046aff95');glow.addColorStop(1,'#052cff00');c.fillStyle=glow;c.fillRect(0,0,w,h);
 for(let {points:[A,B,D],z,shine,spin} of faces){
 let light=shine**8,alpha=.55+.23*Math.sin(spin)+.12*z;
 let g=c.createLinearGradient(...A,...D);g.addColorStop(0,'hsla(195,100%,'+(42+light*57)+'%,.94)');g.addColorStop(.16,'hsla(216,100%,'+(21+light*72)+'%,.87)');g.addColorStop(1,'hsla(228,92%,'+(8+shine*24)+'%,.85)');
 c.globalAlpha=fade*Math.min(1,Math.max(.22,alpha+.22));c.beginPath();c.moveTo(...A);c.lineTo(...B);c.lineTo(...D);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='rgba(146,218,255,'+(.23+.73*light)+')';c.lineWidth=.68;c.stroke()
 }c.restore()
}
addEventListener('scroll',()=>{if(paused)draw()},{passive:true});addEventListener('resize',resize);resize();sync();
