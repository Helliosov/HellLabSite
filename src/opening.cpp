#include <cmath>
#include <algorithm>
#include <cstdio>
#include <cstdlib>
using namespace std;
struct V{double x,y,z;
V operator+(V a)const{return{x+a.x,y+a.y,z+a.z};}
V operator*(double k)const{return{x*k,y*k,z*k};}
double dot(V a){return x*a.x+y*a.y+z*a.z;}
V unit(){return *this*(1/sqrt(dot(*this)+1e-20));}};
double sq(double x){return x*x;}
double box(double x,double y){return sqrt(sq(max(x,0.))+sq(max(y,0.)))+min(0.,max(x,y));}
double sdf(V p){
double x=abs(p.x-.185*p.y), y=abs(p.y);
double a=box(abs(x-.465)-.112,y-.728)-.115,b=box(x-.42,y-.108)-.077;
double k=max(.09-abs(a-b),0.);
return box(min(a,b)-k*k/.36+.055,abs(p.z)-.145)-.055;
}
void rot(double &x,double &y,double a){double u=x*cos(a)-y*sin(a);y=x*sin(a)+y*cos(a);x=u;}
double angle;
V turn(V p){rot(p.x,p.y,.05);rot(p.y,p.z,.34);rot(p.x,p.z,angle);return p;}
V env(V v,V p){
double x=v.x+.25*p.x,y=v.y+.19*p.y,z=v.z;
double a=abs(y+.37*x-.18*z),b=abs(x-.29*y+.46*z);
double w=exp(-sq((a-.64)/.045))*3+exp(-sq((b-.48)/.02))*2+exp(-sq((a-.71)/.009))*4;
double t=exp(-sq((a-.49)/.20))+exp(-sq((b-.6)/.13));
return V{.002,.005,.022}+V{.009,.09,1.05}*t+V{.62,1.,1.4}*w+V{.09,.5,1.4}*exp(-sq((b-.13)/.055));
}
V trace(V p,V d){
V col{}; double f=1;int side=1;
for(int j=0;j<7;j++){
bool hit=false;
for(int i=0;i<80;i++){double s=sdf(p)*side;if(s<.00012){hit=true;break;}p=p+d*(s*.87);if(p.dot(p)>12)break;}
if(!hit){if(j)col=col+env(d,p)*f;break;}
double e=.0001,s=sdf(p);V n=V{sdf(p+V{e,0,0})-s,sdf(p+V{0,e,0})-s,sdf(p+V{0,0,e})-s}.unit()*side;
double c=clamp(-n.dot(d),0.,1.),eta=side>0?.68:1/.68,q=1-eta*eta*(1-c*c);
V refl=d+n*(2*c);
double R=.11+.89*pow(1-c,4);
if(q<0){d=refl;col=col+env(d,p)*(.18*f);f*=.87;}
else{col=col+env(refl,p)*(R*f*1.9);d=d*eta+n*(eta*c-sqrt(q));side=-side;f*=(1-R)*.64;}
p=p+n*(-side*0.0+(q<0?.0006:-.0006));
}
return col;}
const int W=1280,H=720;
unsigned char buf[H][W][3];
double ease(double x){x=clamp(x,0.,1.);return x*x*(3-2*x);}
double gauss(double a){return exp(-a*a);}
const double pi=M_PI;
double fract(double x){return x-floor(x);}
int main(int argc,char**argv){
for(int frame=argc>1?atoi(argv[1]):0;frame<(argc>1?atoi(argv[1])+1:192);frame++){
 double t=frame/24.,u=ease(t/7.6),z=31*pow(1-u,1.22)+4.25,roll=.78*(1-u)*cos(t*.87),off=.67*(1-u)*cos(t*1.35);
 angle=-.32-4.9*(1-ease((t-2)/5.8));
 #pragma omp parallel for schedule(dynamic,4)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
 double x=(i+.5-W*.5)/675,y=(H*.5-j-.5)/675;
 rot(x,y,roll);x-=off/z;
 double a=x*x+y*y+.00000001,b=x*off;
 double dist=(sqrt(b*b+a*(4.84-off*off))-b)/a,depth=z-dist,theta=atan2(y*dist,off+x*dist);
 double q=fract(depth*.5),v=fract(theta*12/pi),l=.62+.18*cos(theta*4)+.09*sin(theta*17)+.11*q;
 if(v<.015||q<.018)l*=.34;
 if(v>.945)l+=.24;
 if(q>.9)l*=.67;
 V sky{.88,.951,1},c=V{.75,.91,1}*l;
 double neon=gauss((v-.09)*46)+.45*gauss((v-.09)*9)+gauss((q-.11)*74);
 c=c+V{.45,.87,1.3}*neon;
 if(cos(6*theta)>.93)c=V{.06,.21,.42}*(.85+.22*sin(42*theta)) +V{.55,1,1.35}*gauss(sin(theta*6)*18);
 if(depth<0)c=sky;
 double hit=dist;
 for(int k=min(17,int(z/2));k>=0;k--){
 double d=z-2*k;if(d<=0||d>dist)continue;
 double X=x*d+off,Y=y*d,r=hypot(X,Y);
 if(r<1.46)continue;
 double ang=atan2(Y,X)+t*(k%2?-.38:.34)+k*.79;
 double m=fract(ang*8/pi),edge=1.57+.065*cos(8*ang);
 if(r<edge)continue;
 double h=r-edge,pol=.5+.3*cos(ang*3)+.12*sin(ang*14);
 V metal=V{.58,.78,.96}*(pol+.32*sin(h*31)+.16*cos(h*69))+V{.16,.19,.24};
 if(h<.048||h>.42)metal=V{.04,.13,.26}*(1+pol);
 if(m<.01)metal=metal*.42;
 double e=gauss((h-.07)*75)+gauss((h-.41)*110)+.39*gauss((h-.08)*13);
 if(h>.19&&h<.34&&m>.28&&m<.72)metal=V{.04,.16,.34}+V{.38,.83,1.4}*(fract(m*22)>.5?.77:.04);
 c=metal+V{.55,1,1.55}*e+V{1,1,1}*(gauss((h-.12)*95)+gauss((h-.38)*110));
 hit=d;break;
 }
 double fog=1-exp(-hit*.073);c=c*(1-fog)+sky*fog;
 double X=off+x*z,Y=y*z;
 if(X*X+Y*Y<1.9&&hit>z-1.15){
 V d=V{x,y,-1}.unit(),p=V{off,0,z}+d*((z-1.4)/(-d.z));
 V g=trace(turn(p),turn(d));
 if(g.z>0){double f=exp(-.075*(z-4.25));c=c*(1-f)+V{1-exp(-g.x*2),1-exp(-g.y*2),1-exp(-g.z*2)}*f;}
 }
 double glow=gauss((y-.24)*78)*gauss((x+.41)*2)*.22+.24*gauss((y-.28)*6)*gauss((x+.39)*3);
 c=c*(1-.09*(x*x+y*y))+V{glow,glow,glow};
 int n=0;for(double val:{c.x,c.y,c.z})buf[j][i][n++]=255*pow(clamp(val,0.,1.),.72);
 }
 fwrite(buf,1,sizeof buf,stdout);
}}
