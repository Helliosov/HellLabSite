const snippets=['fn verify(build) {','  digest = hash(bytes);','  return digest == expected;','} // integrity','section .text','  mov rax, [rcx]','  test rax, rax','  jz .exit','0x4C  41  42  00','> trace --frame','const region = code[i];','if (signed) {','  inspect(image);','} // runtime'];
const $=s=>document.querySelector(s),menu=$('#menu'),links=$('nav');
function toggle(open){links.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);menu.innerText=open?'Close':'Menu'}
menu.onclick=()=>toggle(!links.classList.contains('open'));links.onclick=()=>toggle(false);
document.onkeydown=e=>{if(e.key==='Escape')toggle(false)};
document.querySelectorAll('details').forEach((el,i)=>el.ontoggle=()=>{if(el.open)document.querySelectorAll('.layers b').forEach((b,j)=>b.classList.toggle('active',j===2-i))});
const hero=$(".scene"),glass=$('.glass'),a=$('.glass img'),b=$('#next'),motion=$('.motion'),planes=[$('#dust'),$('#chips')];
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true,w,h,dpr,px=0,py=0,t=0,last=0,raf,seed=53;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const particles=Array.from({length:1800},(_,i)=>({x:rand(),y:rand(),z:rand(),u:rand(),v:rand(),s:i<65?2+rand()**3*16:rand()**4*1.25+.12}));
const images=[];
function load(i){if(i<0||i>42||images[i])return;let im=images[i]=new Image;im.src='glass/'+i+'.webp'}
function ready(i){return images[i]?.naturalWidth>0}
function draw(){
 px+=(tx-px)*.085;py+=(ty-py)*.085;focus+=(aim-focus)*.10;
 const small=w<=760,cx=w*(small?.5:.73),cy=h*(small?.56:.5),size=glass.offsetWidth,progress=phase(),fade=smooth(Math.min(progress,4-progress)*1.6);glass.style.opacity=1-fade;
 let f=paused?10:Math.max(0,Math.min(41.999,10+Math.sin(t*.56)*7+px*3+Math.sin(progress*1.57)*14)),k=Math.floor(f);
 for(let i=-2;i<4;i++)load(k+i);
 if(ready(k)&&ready(k+1)){if(a.src!==images[k].src)a.src=images[k].src;if(b.src!==images[k+1].src)b.src=images[k+1].src;b.style.opacity=f-k}
 glass.style.transform='translate(-50%,-50%) translate('+px*12+'px,'+(Math.sin(t*.9)*9+py*10+0)+'px) rotate('+(-4+Math.sin(t*.45)*3-fade*13)+'deg)';
 planes.forEach((plane,j)=>{
 const c=plane.getContext('2d');c.clearRect(0,0,w,h);if(!j)field(c,cx,cy,size,progress,false);
 if(!j)telemetry(c,cx,cy,size,progress);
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
 if(fade>0)sculpt(planes[1].getContext("2d"),progress,fade,cx,cy,size);field(planes[1].getContext("2d"),cx,cy,size,progress,true)
}
function resize(){w=hero.clientWidth;h=hero.clientHeight;dpr=Math.min(w<761?1.55:1.75,devicePixelRatio);planes.forEach(c=>{c.width=w*dpr;c.height=h*dpr;c.getContext('2d').scale(dpr,dpr)});draw()}
function frame(now){if(now-last>30){t+=Math.min(.06,(now-last)/1000);last=now;draw()}raf=requestAnimationFrame(frame)}
function sync(){document.body.classList.toggle("paused",paused);cancelAnimationFrame(raf);motion.setAttribute('aria-pressed',paused);motion.lastElementChild.textContent=paused?'Play motion':'Pause motion';if(!paused&&visible)raf=requestAnimationFrame(frame)}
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
 let v=p<1?mix(hpoint,chip,p):p<2?mix(chip,rock,p-1):p<3?mix(rock,plate,p-2):mix(plate,hpoint,p-3);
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
function field(c,cx,cy,size,p,front){
 const mobile=w<=760,hit=Math.max(0,1-(t-wave)/1.5),bend=Math.sin(t*.39+p*1.6)*.08+py*.09;
 c.save();c.globalAlpha=1;c.globalCompositeOperation='lighter';
 if(!front){
 let g=c.createLinearGradient(0,0,w,0);
 g.addColorStop(0,mobile?'#1760ff':'#04102e');g.addColorStop(.38,mobile?'#387eff':'#082870');g.addColorStop(.63,'#337aff');g.addColorStop(.83,'#50cfff');g.addColorStop(1,'#2342ee');
 c.strokeStyle=g;
 let n=mobile?32:59;
 for(let i=0;i<n;i++){
 let u=i/n-.5,off=u*size,drift=Math.sin(u*5+t*.53)*size*.038;
 c.beginPath();c.moveTo(-2,cy+size*(.62+u*.32));c.bezierCurveTo(cx-size*.65,cy+size*(.43+bend)+off*.46+drift,cx-size*.26,cy+size*(.37-bend)+off*.05,cx,cy+size*.08+off*.18);
 c.bezierCurveTo(cx+size*.25,cy-size*(.21+bend)+off*.45,cx+size*.39,cy-size*.54+drift+off*.1,w+5,cy-size*.33+off*.39);
 c.globalAlpha=(i%7===0?.34:.084)*(1-.68*Math.sin(p*.785))*(.7+.3*Math.cos(t*1.5+i*.32));c.lineWidth=i%8?.7:3;c.stroke()
 }
 }
 const rot=-.45+.2*Math.sin(p*1.5+t*.18)+px*.08,rx=size*(.56+.04*Math.sin(t*.65)+hit*.08),ry=rx*(.21+.08*Math.sin(p*2+t*.32));
 c.translate(cx,cy);c.rotate(rot);
 const begin=front?0:Math.PI;
 for(let i=0;i<5;i++){
 let f=i*.013+1,dy=ry*f+Math.sin(i+t*.42)*size*.019;
 c.beginPath();c.ellipse(0,0,rx*f,dy,0,begin,begin+Math.PI);c.strokeStyle=i===2?'#9aeaff':'#3e86ff';c.globalAlpha=(i===2?.49:.18)*(1-.55*Math.sin(p*.785));c.lineWidth=i===2?1:.6;c.stroke();
 let ang=(t*(.45+i*.08)+i*2.7+p*1.5)%tau;
 if(ang<begin||ang>begin+Math.PI)continue;
 for(let j=0;j<20;j++){let v=ang-j*.013;if(v<begin)break;c.globalAlpha=(1-j/20)*.87;c.beginPath();c.ellipse(0,0,rx*f,dy,0,v-.014,v);c.strokeStyle=j<4?'#b5faff':'#348dff';c.lineWidth=1.6;c.stroke()}
 let x=rx*f*Math.cos(ang),y=dy*Math.sin(ang);let halo=c.createRadialGradient(x,y,0,x,y,18);halo.addColorStop(0,'#e1ffff');halo.addColorStop(.17,'#338cff');halo.addColorStop(1,'#0033ff00');c.globalAlpha=.95;c.fillStyle=halo;c.fillRect(x-18,y-18,36,36)
 }
 if(hit>0){c.globalAlpha=hit*.78;c.lineWidth=1.6;c.strokeStyle='#7edfff';c.beginPath();c.ellipse(0,0,size*(.85-.73*hit),size*(.45-.4*hit),0,begin,begin+Math.PI);c.stroke()}
 c.restore()
}
addEventListener('scroll',()=>{if(paused)draw()},{passive:true});addEventListener('resize',resize);resize();sync();

// Opening titles. Project a stream of source fragments through a rotating camera.

function telemetry(c,x,y,s,p){
 c.save();c.translate(x,y);
 const r=Math.min(s*.47,w*(w<=760?.413:.245),h*.408),n=Math.round(p);
 c.font='10px monospace';
 for(let i=0;i<4;i++){
 c.save();c.scale(i%2?-1:1,i<2?-1:1);c.strokeStyle='#79cfff85';c.lineWidth=1;
 c.beginPath();c.moveTo(r-14,r);c.lineTo(r,r);c.lineTo(r,r-14);c.stroke();c.restore()
 }
 c.fillStyle='#97ddff';c.fillText('0'+(n+1)+' / '+['ORIGIN','COMPILE','TRACE','VERIFY','LINK'][n],-r+7,-r+16);
 for(let i=0;i<6;i++){
 let k=(i+Math.floor(t*1.6)+n*3)%snippets.length;
 c.globalAlpha=.16+.55*(i/6)**3;
 c.fillText(snippets[k],r-143,r-74+i*12-((t*1.6)%1)*12)
 }
 c.restore()
}
(()=>{
 const film=$('#film'),screen=film.querySelector('canvas'),ctx=screen.getContext('2d'),reel=$('#reel');
 const stream=Array.from({length:190},(_,i)=>[rand()*6.283,.19+rand()*.65,rand(),snippets[i%snippets.length]]);
 const cloud=Array.from({length:1250},()=>{let x=rand()-.5,y=rand()-.5;if(Math.abs(y)>.105)x=Math.sign(x)*(.25+Math.abs(x)*.44);return [x*.8-y*.24,y,rand()*6.283,rand()]});
 let start,id;
 const ramp=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
 function stop(){cancelAnimationFrame(id);film.close();film.style.opacity=1;sync()}
 function render(now){
 if(!film.open)return;
 const u=(now-start)/1000;if(u>6.1)return stop();
 const W=innerWidth,H=innerHeight,S=Math.min(W*.84,H*.69),D=Math.min(1.5,devicePixelRatio);
 if(screen.width!==Math.floor(W*D)||screen.height!==Math.floor(H*D)){screen.width=W*D;screen.height=H*D}
 const c=ctx;c.setTransform(D,0,0,D,0,0);c.fillStyle='#010309';c.fillRect(0,0,W,H);
 const join=ramp((u-1.6)/1.8),shine=ramp((u-3.1)/.75),out=ramp((u-5.22)/.87);
 film.style.opacity=1-out;
 c.save();c.translate(W/2,H*(.5-.07*shine));
 const glow=c.createRadialGradient(0,0,0,0,0,S);
 glow.addColorStop(0,'#12459f');glow.addColorStop(1,'#00133700');c.fillStyle=glow;c.globalAlpha=.42+.55*Math.sin(join*Math.PI);c.fillRect(-W,-H,2*W,2*H);
 c.font='12px monospace';
 for(const [angle,r,z,line] of stream){
 let depth=1-((z+u*.32+.09*u*u)%1),scale=.54/(depth+.045),a=angle+u*.21+join*1.6;
 c.save();c.rotate(a);c.translate(S*r*scale,0);c.scale(scale,scale);
 c.globalAlpha=(1-depth)*(.56-.52*join);c.fillStyle=z>.75?'#a1faff':'#479dff';c.fillRect(0,0,12+u*5,1);c.rotate(-a*.86);c.fillText(line,0,14);c.restore()
 }
 c.globalAlpha=shine;
 if(a.naturalWidth)c.drawImage(a,-S*.43,-S*.43,S*.86,S*.86);
 c.font='10px monospace';
 for(const [x,y,angle,z] of cloud){
 let q=ramp((u-1.34-z*.86)/1.35),v=angle+u*1.6,rad=(1-q)*S*(.4+z);
 c.globalAlpha=q*(1-shine);c.fillStyle=z>.68?'#c3faff':'#449eff';
 c.fillText(z>.5?'1':'0',x*S*.55+Math.cos(v)*rad,y*S*.55+Math.sin(v)*rad)
 }
 let beam=(u-3.42)*S*.91;
 c.globalAlpha=Math.exp(-Math.pow((u-3.42)*3,2));c.shadowColor='#228aff';c.shadowBlur=22;c.fillStyle='#a4faff';c.fillRect(-W,beam,2*W,2);c.shadowBlur=0;
 c.shadowColor="#000";c.shadowBlur=12;c.textAlign="center";c.globalAlpha=1-ramp((u-1.22)/.54);c.fillStyle='#e2faff';c.font='bold '+Math.min(W*.047,24)+'px monospace';c.fillText('> helllab --init'.slice(0,Math.floor(u*17))+'_',0,0);
 c.globalAlpha=ramp((u-3.65)/.7);c.font='bold '+Math.min(W*.06,36)+'px Arial';c.fillText('H E L L L A B',0,S*.43);
 c.restore();c.fillStyle='#000';c.fillRect(0,0,W,H*.105);c.fillRect(0,H*.895,W,H*.105);
 c.fillStyle='#91ceff';c.font='11px monospace';c.fillText('HL  //  '+(u<1.6?'01   SOURCE':u<3.5?'02   ASSEMBLY':'03   IDENTITY'),W*.05,H*.06);
 c.fillText('00:00:0'+Math.floor(u)+':'+String(Math.floor(u%1*24)).padStart(2,'0'),W*.05,H*.95);
 c.fillRect(0,H*.895,W*u/6.1,1);id=requestAnimationFrame(render)
 }
 function play(){
 if(!film.showModal||!ctx)return;
 film.showModal();cancelAnimationFrame(raf);start=performance.now();id=requestAnimationFrame(render);
 try{sessionStorage.setItem('hl-film','1')}catch{}
 }
 film.querySelector('button').onclick=stop;film.oncancel=e=>{e.preventDefault();stop()};reel.onclick=play;
 let seen=false;try{seen=sessionStorage.getItem('hl-film')}catch{}
 if(!paused&&!seen&&!location.hash&&scrollY<5)play()
})();
