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
int main(int argc,char**argv){angle=atof(argv[1]);int N=atoi(argv[2]);unsigned char *buf=new unsigned char[N*N*3];
#pragma omp parallel for schedule(dynamic)
for(int y=0;y<N;y++)for(int x=0;x<N;x++){V p=turn({(x-N*.5)*2.3/N,(N*.5-y)*2.3/N,2.1});V c=trace(p,turn({0,0,-1}));int i=(y*N+x)*3;for(double a:{c.x,c.y,c.z})buf[i++]=255*pow(1-exp(-a*1.6),.61);}
printf("P6\n%d %d\n255\n",N,N);fwrite(buf,3,N*N,stdout);}
