/* Mapa de etapas: un relieve visto desde arriba en diagonal. Cada columna se pinta de cerca a lejos y los cerros tapan lo que queda detras. */
'use strict';
const PAR=[['Parcelas',.2,.87],['Oficina',.56,.82],['Valle',.84,.67],['Embalse',.36,.53],['Cuesta',.74,.37],['Observatorio',.42,.2]];
let mapa=null;
const dado=(a,b)=>{let q=Math.imul(a+57,374761393)^Math.imul(b+131,668265263);q=Math.imul(q^q>>>13,1274126177);return((q^q>>>16)>>>0)/4294967296};
const vr=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);const a=dado(i,j),b=dado(i,j+1);return(a+(dado(i+1,j)-a)*u)*(1-v)+(b+(dado(i+1,j+1)-b)*u)*v};
/* altura en 0..1 del cerro sin camino, y luego del camino mismo */
const LAGO=[.12,.475,.2,.062];
const enLago=(u,v)=>{const a=(u-LAGO[0])/LAGO[2],b=(v-LAGO[1])/LAGO[3];return a*a+b*b+(vr(u*14,v*22)-.5)*.5};
function alto(u,v){const sube=ease(.6,.08,v),cr=1-Math.abs(vr(u*4.200+3,v*7+1)*2-1),f=vr(u*11,v*17+5)*.6+vr(u*23,v*31)*.4;let h=.05*f+sube*(.42+.34*cr+.2*f)*(.72+.28*Math.abs(u-.42)*2);const p=Math.hypot((u-PAR[5][1])/.2,(v-PAR[5][2])/.11);h=lerp(h,1.020,ease(1,.25,p));const l=enLago(u,v);return l<1.500?lerp(.02,h,ease(1,1.500,l)):h}
const alCam=t=>[.02,.03,.05,.14,.5,1.020].reduce((o,q,i,A)=>i<5&&t>=i?lerp(q,A[i+1],clamp(t-i)):o,0);
const pMapa=(u,v,al,h)=>[u*W,h*(.21+v*.79)-al*h*.145];
/* serpentea mas a medida que sube */
function curvaMapa(){const pt=[];for(let i=0;i<PAR.length-1;i++){const a=PAR[i],b=PAR[i+1];for(let t=0;t<1;t+=.0125){const e=t*t*(3-2*t),s=Math.sin(t*Math.PI*(i<2?2:i<4?4:6))*(i<2?.012:.026)*Math.sin(t*Math.PI);pt.push([lerp(a[1],b[1],e),lerp(a[2],b[2],t)+s,i+t])}}pt.push([PAR[5][1],PAR[5][2]+.02,5]);return pt}
const caminoMapa=h=>curvaMapa().map(([u,v,t])=>[...pMapa(u,v,alCam(t),h),t]);
function hazMapa(h){const c=document.createElement('canvas');c.width=W;c.height=h;const g=c.getContext('2d'),im=g.createImageData(W,h),d=new Uint32Array(im.data.buffer),N=Math.round(h*1.300),A=new Float32Array(W*N),dc=new Float32Array(W*N).fill(99),cv3=x=>rampa(x),esc=W/200;
 const R_t=Object.fromEntries(Object.entries({ciu:'#7f79a8',cal:'#66608f',ve1:'#6fae48',ve2:'#8dc455',ve3:'#559a48',tri:'#d8c25c',sec:'#c98f62',se2:'#b57a56',cer:'#9c6a68',ce2:'#87597a',nie:'#f2eefa',agu:'#3f86cc',ag2:'#5aa2de',ori:'#e0c08a',cam:'#5d5a7c',ber:'#d3a874',tie:'#c79a6a',lin:'#ffc93d'}).map(([k,v])=>[k,cv3(v)]));
 for(let j=0;j<N;j++)for(let x=0;x<W;x++)A[j*W+x]=alto(x/W,j/N);
 /* el camino aplana una franja y marca su distancia */
 const pt=curvaMapa(),fr=9*esc,tt=new Float32Array(W*N);for(const[u,v,t]of pt){const x0=u*W,y0=v*N,ha=alCam(t),ry=fr*N/h;for(let j=Math.max(0,Math.floor(y0-ry));j<=Math.min(N-1,y0+ry);j++)for(let x=Math.max(0,Math.floor(x0-fr));x<=Math.min(W-1,x0+fr);x++){const q=Math.hypot(x-x0,(j-y0)*h/N*1.250)/esc,I=j*W+x;if(q<dc[I]){dc[I]=q;tt[I]=t}}}
 for(let I=0;I<W*N;I++)if(dc[I]<9)A[I]=lerp(alCam(tt[I]),A[I],ease(4.500,9,dc[I]));
 /* cielo de amanecer detras */
 for(let y=0;y<h;y++)for(let x=0;x<W;x++){const q=clamp(y/h/.24+BAY[(y&3)*4+(x&3)]*.16-.08);d[y*W+x]=u32(mixA(rgb('#5a63b8'),rgb('#ffc9a0'),Math.floor(q*7)/7))}
 const K=h*.145,yb=new Int32Array(W).fill(h);
 for(let j=N-1;j>=0;j--){const v=j/N;for(let x=0;x<W;x++){const I=j*W+x,a=A[I],sy=Math.max(0,Math.round(h*(.21+v*.79)-a*K));if(sy>=yb[x])continue;const u=x/W,dx=(A[j*W+Math.min(W-1,x+1)]-A[j*W+Math.max(0,x-1)])*K/2,dy=(A[Math.min(N-1,j+1)*W+x]-A[Math.max(0,j-1)*W+x])*K/2,l=1/Math.hypot(dx,dy,.62),lu=(-dx*.62+dy*-.30+.62*.72)*l,b=BAY[(sy&3)*4+(x&3)]-.5;
   const vv=v+(vr(u*9,v*13)-.5)*.07,lg=enLago(u,v),q=dc[I];let r,n=lu+b*.09<.2?0:lu+b*.09<.5?1:lu+b*.09<.84?2:3;
   if(q<4.600){const tc=tt[I]>4.150;r=q<3.300?(tc?R_t.tie:R_t.cam):R_t.ber;if(q<3.300)n=tc&&Math.abs(q-1.800)<.500?1:2;if(!tc&&q<.62&&Math.floor(tt[I]*22)%2===0){r=R_t.lin;n=2}if(q>=3.300)n=2}
   else if(lg<1){const o=Math.sin(x*.5/esc+v*N*.9/esc+vr(u*20,v*40)*7);r=lg>.84?R_t.ori:o>.86?R_t.ag2:R_t.agu;n=lg>.84?2:o>.95?4:lg>.62?3:2}
   else if(vv>.735){const cu=((u*9.200)%1+1)%1,cw=((v*17)%1+1)%1;r=cu<.13||cw<.17?R_t.cal:R_t.ciu}
   else if(vv>.5){const p=vr(Math.floor(u*8+v*5)*1.700,Math.floor(v*16-u*2)*2.300);r=p<.3?R_t.ve1:p<.58?R_t.ve2:p<.82?R_t.ve3:R_t.tri;if(Math.floor((u*8-v*22)*7)%3===0&&n>0)n--}
   else if(vv>.29)r=vr(u*16,v*24)>.5?R_t.sec:R_t.se2;else r=vr(u*10,v*18)>.45?R_t.cer:R_t.ce2;
   if(q>5&&lg>1.200&&a>.64+vr(u*18,v*26)*.2&&dy<.9*esc)r=R_t.nie;
   for(let y=sy;y<yb[x];y++){const cara2=y-sy>1.500*esc;d[y*W+x]=r[cara2?Math.max(0,n-1):n]}yb[x]=sy}}
 g.putImageData(im,0,0);g.imageSmoothingEnabled=false;
 const en=(u,v)=>{const I=clamp(Math.round(v*N),0,N-1)*W+clamp(Math.round(u*W),0,W-1);return pMapa(u,v,A[I],h)},cosas=[];
 const s=(t,u,v,z,b=0)=>cosas.push([v,()=>{const m=spr(t,b),k=z*esc/m.c.height,[x,y]=en(u,v);g.fillStyle='rgba(20,12,56,.3)';g.fillRect(Math.round(x-m.c.width*k*.42),Math.round(y-1),Math.round(m.c.width*k*.95),Math.round(2*esc));g.drawImage(m.c,Math.round(x-m.c.width*k/2),Math.round(y-z*esc),Math.round(m.c.width*k),Math.round(z*esc))}]);
 /* edificios con volumen */
 const ed=(u,v,a,al,co,ra)=>cosas.push([v,()=>{const w=Math.ceil((a*2.900+8)*esc),H_=Math.ceil((al+a*2+8)*esc),o=hornear(w,H_,esc,a*1.450+4,al+a+4,q=>esculpe(q,[Gr(0,(x,y,z,n)=>{if(n[1]>.6)return Math.abs(x)<a*.3&&Math.abs(z)<a*.3?dk(co,.35):lite6(co,.25);const e=Math.abs(n[0])>Math.abs(n[2])?z:x;return((e+90)%4.500)<2.200&&((y+90)%5)<2.600&&y<al-2&&y>2?(Math.sin(Math.floor((e+90)/4.500)*7.300+Math.floor((y+90)/5)*3.700)>.35?'#ffd98a':'#4a4a86'):co},[Bx(0,al/2,0,a,al/2,a*.8)],{id:1})],gr(ra||26),{pit:.5}),'#1a1030',2),[x,y]=en(u,v);g.fillStyle='rgba(20,12,56,.32)';g.fillRect(Math.round(x-a*1.200*esc),Math.round(y-2*esc),Math.round(a*3*esc),Math.round(5*esc));g.drawImage(o,Math.round(x-w/2),Math.round(y-(al+a+4)*esc+a*.2*esc))}]);
 ed(.93,.955,8,32,'#c46a78');ed(.07,.8,8,30,'#5f8fc0');ed(.22,.765,7,22,'#d99a62');ed(.35,.77,8,36,'#8f7ccc');ed(.97,.8,7,34,'#5f8fc0');ed(.4,.95,8,22,'#d99a62');ed(.76,.965,7,24,'#8f7ccc');
 s('oficina',.72,.875,21);s('casa',.06,.93,16);s('casa',.33,.89,14);s('casa',.62,.63,14);s('arbol',.13,.68,14);s('alamo',.45,.66,19);s('alamo',.51,.665,17);s('arbol',.95,.6,15);s('arbol',.7,.71,13);s('casa',.12,.63,14);s('caballo',.32,.64,12);s('perro',.52,.72,7);s('cactus',.93,.45,14);s('cactus',.55,.46,12);s('roca',.5,.41,8);s('cabra',.6,.27,9);s('cabra',.67,.25,8);s('zorro',.9,.33,8);s('cactus',.16,.36,11);s('roca',.88,.28,8);
 cosas.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
 {const[x,y]=pMapa(PAR[5][1],PAR[5][2],1.020,h),z=.5*esc,o=hornear(Math.ceil(150*z),Math.ceil(100*z),z,78,84,q=>dome(q,0,0,1,1),'#1a1030',2);g.drawImage(o,Math.round(x-78*z),Math.round(y-84*z))}return c}
function drMapa(D){const r=$('card').firstElementChild.getBoundingClientRect(),side=innerWidth>innerHeight,W0=W;R_('#1c1538',0,0,W,H);if(side)W=Math.round(r.left/innerWidth*W0)-6;const h=Math.max(120,Math.round(side?H:Math.min(H,(r.top-4)/innerHeight*H)));if(!mapa||mapa.width!==W||mapa.height!==h)mapa=hazMapa(h);pon(mapa,0,0);
 const z=Math.max(1,Math.round(Q)),at=[0,1,2,5][G.stage]||0,pt=caminoMapa(h),lb=(s,x,y,f)=>{const m=s.length*4*z+3*z;rot(s,clamp(x,m,W-m),y,f,z)};PAR.forEach((q,i)=>{const[x,y]=pMapa(q[1],q[2],alCam(i),h),ok=i<at;if(i<5){X.fillStyle='rgba(20,12,56,.4)';X.fillRect(Math.round(x-6*z),Math.round(y),12*z,6*z);disco('#1a1030',x,y-z,6*z);disco(ok?'#4f9c55':i===at?'#c98a1e':'#a79cc4',x,y-z,5*z);disco(ok?'#8fe08a':i===at?'#ffc93d':'#fff6ee',x,y-2*z,4.500*z);if(ok){const f=Math.floor(T*4)%2;R_('#1a1030',x-z,y-17*z,2*z,15*z);R_('#ff7259',x+z,y-17*z,(8-f)*z,6*z);R_('#c9483f',x+z,y-13*z,(8-f)*z,2*z)}}lb(q[0],x,y+(i===5?13:16)*z,i===at?'#ffe08a':'#fff6ee')});
 const e=clamp((D.t-.4)/1.300),pos=at===0?0:lerp(at-1,at,e*e*(3-2*e)),q=pt.reduce((a,b)=>Math.abs(b[2]-pos)<Math.abs(a[2]-pos)?b:a),by=q[1]-(20+(calm?0:Math.abs(Math.sin(T*4))*4))*z,nn=nom();if(G.stage===2&&eq())cara(q[0]+(q[0]>W*.8?-20:20)*z,by+4*z,.34*z,eq());cara(q[0],by,.42*z,me());if(nn)lb(nn,q[0],by-22*z,'#ffe08a');W=W0}
