/* Juego: etapas, pista en perspectiva y flujo. W y H son pixeles del juego, no de la pantalla. */
'use strict';
const $=id=>document.getElementById(id),cv=$('c'),X=cv.getContext('2d');
let W=200,H=380,PX=2;const key={l:0,r:0,a:0};
let G={sel:0,looks:[{n:'Beto',who:0,hair:0,hc:1,body:1,skin:1,coat:0},{n:'Toño',who:1,hair:4,hc:0,body:3,skin:2,coat:2}],sueldo:1500000,usd:0,dolar:3000,vid:4,ganadas:0,stage:-1,min:240,box:0,tot:0,lost:0,hits:0,mon:0,cafe:0,mejor:0};
try{const s=JSON.parse(localStorage.getItem('turno-obs2'));if(s&&s.looks)Object.assign(G,s)}catch(e){}
const save=()=>{try{localStorage.setItem('turno-obs2',JSON.stringify({sel:G.sel,looks:G.looks,sueldo:G.sueldo,usd:G.usd,dolar:G.dolar,mejor:G.mejor}))}catch(e){}};
const me=()=>G.looks[G.sel],nom=()=>(me().n||'').trim()||NAMES[G.sel],sal=()=>G.usd?G.dolar:G.sueldo,
/* dificultad: 0 a 1 en pesos; en dolares es 2, imposible a proposito */
hard=()=>G.usd?2:(G.sueldo-5e5)/45e5,vidas=()=>G.usd?1:hard()<.25?5:hard()<.65?4:3,money=n=>(G.usd?'US$':'$')+Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g,'.');
let S=null,mode='create',freeze=0,trauma=0;

/* ---------- sonido ---------- */
let ac,eng,engG,snd=true;
function audio(){try{if(!ac){ac=new (window.AudioContext||webkitAudioContext)();eng=ac.createOscillator();eng.type='sawtooth';const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=240;engG=ac.createGain();engG.gain.value=0;eng.connect(f);f.connect(engG);engG.connect(ac.destination);eng.start();Musica.inicia(ac)}if(ac.state!=='running')ac.resume().catch(()=>{})}catch(e){}}
function beep(f,d=.12,type='square',v=.06,to=f,w=0){if(!ac||!snd)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+w;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,to),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d)}
const motor=v=>{if(ac){engG.gain.setTargetAtTime(snd&&v>0?.02+.02*v:0,ac.currentTime,.1);eng.frequency.setTargetAtTime(42+v*70,ac.currentTime,.1)}};

/* ---------- utilidades de pixel ---------- */
const azar=(a,b)=>{let h=(Math.imul(a,374761393)+Math.imul(b,668265263))|0;h=Math.imul(h^h>>>13,1274126177);return h>>>16};
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const u32=a=>(255<<24|q5(a[2])<<16|q5(a[1])<<8|q5(a[0]))>>>0,cq=a=>`rgb(${q5(a[0])},${q5(a[1])},${q5(a[2])})`;
const R_=(f,x,y,w,h)=>{X.fillStyle=f;X.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const disco=(f,x,y,r)=>{X.fillStyle=f;x=Math.round(x);y=Math.round(y);r=Math.round(r);for(let j=-r;j<r;j++){const a=Math.round(Math.sqrt(r*r-(j+.5)**2));if(a>0)X.fillRect(x-a,y+j,a*2,1)}};
const halo=(x,y,r,c,a)=>{for(const q of[1,.72,.45]){X.globalAlpha=a*(1.15-q);disco(c,x,y,r*q)}X.globalAlpha=1};
const pon=(c,x,y)=>X.drawImage(c,Math.round(x),Math.round(y));
const rot=(s,x,y,f='#fff6ee')=>{X.font='8px "Press Start 2P",monospace';X.textAlign='center';X.fillStyle='#1a1030';for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1]])X.fillText(s,Math.round(x)+a,Math.round(y)+b);X.fillStyle=f;X.fillText(s,Math.round(x),Math.round(y))};
const lk=L=>[L.who,L.hair,L.hc,L.body,L.skin,L.coat].join('');
/* personaje horneado: pies en x,y */
function gente(x,y,s,L,o={}){const q={...o};if(o.mv)q.walk=(Math.round(o.walk/(TAU/8))%8)*TAU/8;else q.fr=Math.floor(T*2.6+(o.ph||0))%2;q.bl=Math.floor(T*7+(o.ph||0)*9)%26===0;q.cold=Math.round((o.cold||0)*4)/4;q.noShadow=1;const w=Math.ceil(210*s),h=Math.ceil(150*s),an=(ANCHO[L.body]+16)*s,k='m'+lk(L)+s.toFixed(2)+JSON.stringify(q);
 const c=pieza(k,()=>hornear(w,h,s,105,132,g=>man(g,0,0,1,L,q)));const sh=o.cold>.4&&!calm?Math.floor(T*18)%2:0;R_('rgba(16,8,40,.4)',x-an,y-1,an*2,3);pon(c,x-105*s+sh,y-132*s-(o.air||0))}
const cara=(x,y,s,L,o={})=>{const q={...o,bl:Math.floor(T*7)%26===0};pon(pieza('m!'+lk(L)+s+JSON.stringify(q),()=>hornear(Math.ceil(76*s),Math.ceil(84*s),s,38,46,g=>head(g,L,q))),x-38*s,y-46*s)};
const caja=(x,y)=>pon(pieza('caja',()=>hornear(17,17,.5,17,17,g=>crate(g,0,0,30))),x-8.5,y-8.5);

/* ---------- cielo y fondo ---------- */
const SKY=[[0,'#0d0a2c','#1d1748','#352a70'],[.3,'#1a1548','#4a3080','#8a4d92'],[.55,'#303a80','#a85c98','#ff8a72'],[.78,'#4a7cc4','#f5a090','#ffd98a'],[1,'#3f9be0','#8fd0f0','#fff0c4']];
function skyC(l){let i=0;while(i<SKY.length-2&&SKY[i+1][0]<l)i++;const a=SKY[i],b=SKY[i+1],t=clamp((l-a[0])/(b[0]-a[0]));return[1,2,3].map(j=>mixA(rgb(a[j]),rgb(b[j]),t))}
const STARS=Array.from({length:70},()=>[Math.random(),Math.random(),Math.random()<.2?2:1,Math.random()*6]);
function cielo(l,hor){const s=skyC(l),n=26,h=Math.ceil(hor/n);for(let i=0;i<n;i++){const t=i/(n-1),c=t<.5?mixA(s[0],s[1],t*2):mixA(s[1],s[2],t*2-1);R_(cq(c),0,i*h,W,h)}
 const a=1-ease(.15,.55,l);if(a>.05)for(const[x,y,r,p]of STARS)if(Math.sin(T*1.7+p)>-.7){X.globalAlpha=a;R_(p>3?'#fff':'#c9d4ff',x*W,y*hor*.9,r,r)}X.globalAlpha=1;return s}
const ruido=(x,j)=>.5+.28*Math.sin(x*.031*(1+j*.6)+j*2)+.16*Math.sin(x*.083+j)+.08*Math.sin(x*.21+j*4)+.04*Math.sin(x*.61);
function cerros(j,off,hor,h,cols,nieve){off=Math.round(off);for(let x=0;x<W;x++){const v=ruido(x+off,j)*h,v2=ruido(x+off-4,j)*h,y=Math.round(hor-v),lit=v>v2-.15;X.fillStyle=lit?cols[0]:cols[1];X.fillRect(x,y,1,hor-y+1);if(nieve&&v>h*.6){X.fillStyle=lit?nieve[0]:nieve[1];X.fillRect(x,y,1,Math.round((v-h*.6)*.75)+((x+off)&1))}else if((x+off)%3===0){X.fillStyle=lit?cols[1]:cols[0];X.fillRect(x,y+3+((x*7+off*7)%9+9)%9,1,2)}}}
const cumbre=(x,hor,sz,l)=>{const b=Math.round(l*4)/4,z=Math.round(sz*10)/10,w=Math.round(170*z),h=Math.round(120*z);pon(pieza('cum'+b+z,()=>hornear(w,h,z,85,118,g=>{const a=mix('#3b3070','#b08a96',b),d=mix('#2a2158','#86647e',b),sn=mix('#8d86c8','#fff4ee',b);P(g,a,[[-84,2],[-60,-26],[-46,-40],[-30,-66],[-18,-74],[20,-74],[32,-58],[48,-44],[62,-22],[84,2]]);P(g,d,[[-84,2],[-60,-26],[-46,-40],[-30,-66],[-18,-74],[-4,-74],[-10,-52],[-24,-36],[-18,-18],[-34,2]]);P(g,d,[[20,-74],[28,-50],[22,-30],[34,-10],[30,2],[44,2],[40,-20],[34,-44]]);P(g,sn,[[-30,-66],[-18,-74],[20,-74],[30,-60],[18,-64],[10,-56],[0,-64],[-12,-56],[-18,-64]]);dome(g,0,-73,.56,b)})),x-w/2,hor-h+2)};

/* ---------- pista ---------- */
const SL=200,R=1100,ZP=1500,ND=122,VM=9400,LK=['asf','of'];
let KX=80,HP=140,BB=.07;/* escala horizontal, alto de pista y pixeles por unidad a la altura del auto */
const PAL=['#625f80','#5a5776','#75718f','#fff6ee','#ffc93d','#e0463f','#fff6ee','#a7a2c4','#8f8ab0','#74b04a','#62a043','#ffe98a','#d3a874','#c39660','#c98f6c','#ba7f62','#e3b48c','#8a6fa0','#7a6296','#9ac355','#5c9440','#6f6570','#665c69'].map(rgb),NC=PAL.length,NF=12,LUT=new Uint32Array(NC*NF*2);
let img,buf,offA=new Float32Array(ND+2);
function drive(up){const n=up?3600:1150,seg=[];const zone=i=>up?(i<n*.27?0:i<n*.6?1:2):0;
 for(let i=0;i<n+ND+60;i++){const z=zone(i),a=z===2?3.1:z?2:up?1.3:1.5,f=z===2?80:130;seg.push({c:i<50||i>n-50?0:Math.sin(i/f*Math.PI)*a*(Math.sin(i/f/2.7)>-.55?1:.2),z,sp:[]})}
 const put=(i,t,x)=>{i=Math.round(i);seg[i]&&seg[i].sp.push({t,x})},D={up,n,seg,pos:0,v:0,px:.5,vx:0,cars:[],next:2.2,inv:0,hit:0,bg:0,visor:0,vis:0,gl:0,turbo:0,fly:[],pop:[],told:{},done:0};
 for(let i=6;i<seg.length;i++){const z=seg[i].z,near=i>n-60;
  if(z===0){if(i%10===0&&!near)for(const sd of[-1,1])put(i,['ed1','ed2','ed3','ed4'][(i*7+(sd>0?3:0)+(i>>4))%4],sd*rnd(2.75,2.45));if(i%20===4){put(i,'farol',-1.24);put(i,'farolD',1.24)}}
  if(z===1){if(i%6===0)put(i,'cerca',i%12?1.6:-1.6);if(i%8===0)put(i,rnd()<.62?'alamo':'arbol',(rnd()<.5?-1:1)*rnd(3.8,1.95));if(i%70===0)put(i,'casa',(i%140?-1:1)*2.6)}
  if(z===2){if(i%6===0&&i<n+20)put(i,'baranda',1.4);if(i%16===0)put(i,'cerro',-rnd(3,2.4));if(i%14===0)put(i,'cactus',-rnd(2.2,1.5));if(i%19===3)put(i,'roca',-rnd(1.8,1.45))}}
 const obj=(i,t,x)=>{i=Math.round(i);if(seg[i]&&!seg[i].hz){seg[i].hz=t;seg[i].hx=x}};
 if(up){put(80,'s1',1.7);put(n*.27+12,'s2',1.7);put(n*.6+12,'s3',1.7);put(n*.9,'s4',1.7);put(n+16,'obs',-2.3);
  for(let i=n*.33;i<n*.95;i+=Math.max(26,rnd(125,80)-hard()*36))obj(i,zone(i)===1?'vaca':rnd()<.45?'guanaco':'roca',rnd()<.62?rnd(.72,.3):-rnd(.7,.3))}
 if(up&&G.usd){const m=Math.round(n*.93);seg[m].muro=1;for(let x=-1.3;x<=1.35;x+=.33)seg[m].sp.push({t:'guanaco',x})}
 if(!up){put(n-190,'s0',1.7);put(n+14,'oficina',-2.4)}
 D.tm=0;for(let i=70;i<n-60;i+=rnd(150,95)){const x=rnd()<.6?rnd(.7,.1):-rnd(.7,.1),x2=clamp(x+rnd(.5,-.5),-.75,.75);for(let j=0;j<5;j++){obj(i+j*5,'moneda',lerp(x,x2,j/4));D.tm++}}
 for(let i=up?300:260;i<n-150;i+=rnd(560,380)+hard()*160)obj(i+3,'cafe',rnd(.6,-.6));
 return D}
const pop=(D,s,c)=>D.pop.push({s,c,t:0});
function golpe(D,bump,muro){if(D.inv>0)return;D.inv=2;D.hit=.7;D.v*=.35;D.turbo=0;G.min+=4;G.hits++;G.vid--;freeze=.08;trauma=.8;beep(130,.35,'sawtooth',.12,45);
 if(D.up&&G.box>0&&!bump){G.box--;G.lost++;D.fly.push({t:0,s:rnd()<.5?-1:1});say('¡Se cayó una caja!')}else say(G.vid===1?'¡Te queda una vida!':'¡Cuidado!');if(G.vid<=0)muere(muro?'Una tropa de guanacos cortó el camino. En este cerro nadie gana en dólares.':'Demasiados choques por hoy.')}
function upDrive(D,dt){if(mode!=='play')return;const len=D.n*SL,p=clamp(D.pos/len),pl=D.seg[Math.floor((D.pos+ZP)/SL)],rs=D.v/VM;
 D.pop.forEach(o=>o.t+=dt);D.pop=D.pop.filter(o=>o.t<.9);D.fly.forEach(f=>f.t+=dt);D.fly=D.fly.filter(f=>f.t<1.2);
 if(D.done){D.v*=Math.pow(.1,dt);D.pos+=D.v*dt;D.px+=(.35-D.px)*dt;D.vis*=.9;D.gl=0;D.done+=dt;if(D.done>2)next();return}
 D.turbo-=dt;const top=(Math.abs(D.px)>1.08?.42:pl.z===2?.93:1)*(D.turbo>0?1.35:1)*VM*(1+Math.min(1,hard())*.14);D.v+=(top-D.v)*dt*(D.turbo>0?2.4:1);
 const st=key.r-key.l;D.vx+=(st*1.7-D.vx)*Math.min(1,dt*10);D.px+=D.vx*dt*(.35+.65*Math.min(1,rs))-pl.c*rs*rs*dt*.13;D.px=clamp(D.px,-1.4,1.3);
 if(D.px>1.27&&pl.z===2&&rs>.5)golpe(D,1);
 D.pos+=D.v*dt;D.bg+=pl.c*rs*dt*24;D.inv-=dt;D.hit-=dt;G.min+=D.v*dt/len*(D.up?100:30);
 D.next-=dt;if(D.next<=0&&p<.95){const z=pl.z,op=rnd()<.45,v=op?-1500:VM*rnd(.52,.42),z0=D.pos+ND*SL*.97,te=(a,b)=>(a-D.pos-ZP)/(VM*.95-b),t0=te(z0,v);
  if(D.cars.some(c=>Math.abs(te(c.z,c.v)-t0)<.95))D.next=.3;else{D.cars.push({z:z0,x:op?-.5:.5,v,op,t:op?(rnd()<.5?'of1':'of2'):z===1&&rnd()<.5?'tractor':z===0&&rnd()<.4?'micro':rnd()<.5?'auto1':'auto2'});D.next=rnd(2.7,1.6)*(z===2?1.4:1)*(1-hard()*.36)}}
 for(const c of D.cars){c.z+=c.v*dt;const dz=c.z-D.pos-ZP,ax=Math.abs(c.x-D.px);if(Math.abs(dz)<230&&ax<(c.t==='micro'?.5:.42)){golpe(D);c.no=1}
  if(dz<-230&&!c.ok){c.ok=1;if(!c.no&&ax<.66&&D.inv<=0){G.mon+=2;pop(D,'¡Uf! +2','#8fe08a');beep(700,.08,'square',.05,1100)}}}
 D.cars=D.cars.filter(c=>c.z>D.pos+250);
 const i=Math.floor((D.pos+ZP)/SL);for(let j=i-1;j<=i+1;j++){const s=D.seg[j];if(s&&s.muro&&j===i){golpe(D,0,1);continue}if(!s||!s.hz||s.used)continue;const ax=Math.abs(s.hx-D.px);
  if(s.hz==='moneda'){if(ax<.34){s.used=1;G.mon++;if(!G.usd&&Math.floor(G.mon/50)>G.ganadas){G.ganadas++;if(G.vid<5){G.vid++;pop(D,'+1 VIDA','#ff9ab0');beep(660,.3,'square',.06,1320,.1)}}D.got=(D.got||0)+1;const c=D.combo=T-(D.lc||0)<.7?(D.combo||0)+1:0;D.lc=T;beep(988*2**(Math.min(c,5)/12),.05);beep(1319*2**(Math.min(c,5)/12),.16,'square',.06,1319*2**(Math.min(c,5)/12),.05)}}
  else if(s.hz==='cafe'){if(ax<.36){s.used=1;D.turbo=2.2;G.cafe++;pop(D,'¡CAFÉ!','#ffe08a');beep(300,.4,'square',.07,1200);trauma=Math.max(trauma,.3)}}
  else if(ax<.4){s.used=1;golpe(D)}}
 const z=pl.z,nm=['Ciudad','Campo','Montaña'];
 if(D.up){const g=ease(.66,.69,p)*(1-ease(.86,.9,p));D.gl=g*(.8+.2*Math.sin(D.pos/9000));D.vis+=(D.visor-D.vis)*Math.min(1,dt*12);
  if(D.told.z!==z){D.told.z=z;Musica.toca(['ciudad','campo','montana'][z]);if(z<2)Musica.pide(['campo','montana'][z]);if(z)say(z===1?'¡Campo! Ojo con las vacas':'¡Montaña! Curvas, rocas y guanacos')}
  if(g>.25&&!D.told.g){D.told.g=1;D.tg=0;say('¡El sol encandila! Baja la visera');beep(900,.4,'sine',.1,1400)}
  if(D.told.g&&!D.visor&&!D.told.v)D.tg+=dt;if(D.visor)D.told.v=1;G.sol=D.told.v&&D.tg<3;
  if(D.told.g&&g<.1&&!D.told.e){D.told.e=1;if(D.visor)say('Ya pasó el sol: sube la visera')}
  $('ka').hidden=!(g>.05||D.visor);const tx=D.visor?'Subir visera':'Bajar visera';if($('ka').textContent!==tx)$('ka').textContent=tx;$('ka').classList.toggle('hot',g>.05&&!D.visor);
  hud(`${nm[z]} · ${G.box} caja${G.box===1?'':'s'} <b>${G.mon}</b>`,p)}else hud(`A la oficina <b>${G.mon}</b>`,p);
 motor(.25+rs);if(p>=1){D.done=.01;motor(0);$('ka').hidden=true;$('keys').hidden=true;beep(520,.12);beep(660,.12,'square',.06,660,.12);beep(880,.3,'square',.06,880,.24);say(D.up?'¡Llegaste al observatorio!':'¡Llegaste a la oficina!')}}

const nivel=n=>Math.round(clamp(n)*3);
function spr(t,b){return pieza('s'+t+b,()=>{const d=DEF[t],q=d.k||240/560,big=d.w>1200||d.h>1400?.7:1,w=d.w*q,h=d.h*q,s=BB*big/q,o=hornear(Math.ceil((w+20)*s)+2,Math.ceil((h+12)*s)+2,s,10+1/s,12,g=>{d.d(g,w,h);g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(24,16,72,${b/3*.62})`;g.fillRect(-50,-50,w+100,h+100);g.globalCompositeOperation='source-over';d.l&&d.l(g,b/3,w,h)});return{c:o,k:1/(BB*big)}})}
function suelo(D,l,n,hor,pX,pY){const w=W,h=H-hor;if(!img||img.width!==w||img.height!==h){img=X.createImageData(w,h);buf=new Uint32Array(img.data.buffer)}
 const far=mixA(rgb('#33286c'),rgb('#f4c3aa'),l),nt=rgb('#120c3c'),lz=rgb('#ffe9b0');
 for(let f=0;f<NF;f++)for(let c=0;c<NC;c++){const fg=(f/(NF-1))**1.5*.85;LUT[f*NC+c]=u32(mixA(mixA(PAL[c],nt,n*.6),far,fg));LUT[(NF+f)*NC+c]=u32(mixA(mixA(mixA(PAL[c],nt,n*.18),lz,n*.12),far,fg*.7))}
 const n1=D.n*.27,n2=D.n*.6,cx=D.px*R*.8,ry=pY-hor;let o=0;
 for(let y=0;y<h;y++){const z=HP*ZP/(y+.6),si=D.pos/SL+z/SL,ii=Math.min(ND,z/SL+D.pos/SL%1),i0=Math.floor(ii),of=lerp(offA[i0],offA[Math.min(ND+1,i0+1)],ii-i0),kx=KX*ZP/z/R,V=D.pos+z,ff=Math.min(NF-1,z/(ND*SL)*NF|0);
  const v4=Math.floor(V/400)&1,v2=Math.floor(V/200)&1,v1=Math.floor(V/90),fin=z<9000,gap=V%1200<640,cone=n>.12&&y<ry&&y>ry*.12?(H*.035+(ry-y)/ry*H*.13):0;
  for(let x=0;x<w;x++){const U=(x-w/2)/kx+cx-of,u=U/R,au=u<0?-u:u,by=BAY[(y&3)*4+(x&3)];let zn=0;if(D.up){const q=si+by*26-13;zn=q<n1?0:q<n2?1:2}
   let c;const u1=Math.floor(U/90);
   if(au<1){if(au<.022&&gap)c=4;else if(au>.9&&au<.945)c=3;else{const u4=Math.floor(U/366)&1;c=(zn===2?21:0)+(u4^v4);if(fin&&(azar(u1,v1)&31)===0)c=2}}
   else if(au<1.13)c=zn===1?12+v2:5+v2;
   else if(zn===0)c=7+((Math.floor(U/300)^Math.floor(V/300))&1);
   else if(zn===1){if(au>3.4)c=19+(Math.floor(U/260)&1);else{c=9+((Math.floor(U/420)^Math.floor(V/420))&1);if(fin){const q=azar(u1,v1)&63;if(q===0)c=11;else if(q<5)c=c===9?10:9}}}
   else if(u>1.75)c=17+((y>>1)+(x>>3)&1);
   else{c=14+((Math.floor(U/380)^Math.floor(V/380))&1);if(fin){const q=azar(u1,v1)&31;if(q<2)c=16;else if(q<5)c=c===14?15:14}}
   let li=ff;if(cone){const dx=x-pX;if((dx<0?-dx:dx)<cone-by*5)li+=NF}
   buf[o++]=LUT[li*NC+c]}}
 X.putImageData(img,0,hor)}
function drDrive(D){const p=clamp(D.pos/(D.n*SL)),l=D.up?ease(.1,.95,p):0,n=1-ease(.2,.8,l),nb=nivel(n),hor=Math.round(H*.42);
 cielo(l,hor);const A=1-l/.4;if(A>0){X.globalAlpha=clamp(A*2);const mx=W*.82,my=hor*.46;halo(mx,my,20,'#fff3d6',.2);disco('#fff3d6',mx,my,9);disco(cq(skyC(l)[0]),mx-4,my-3,8);X.globalAlpha=1}
 const sx=W*.5-clamp(D.seg[Math.floor(D.pos/SL)+30].c*9,-34,34),sy=hor+8-ease(.58,.8,p)*H*.13;
 if(D.up&&p>.52){halo(sx,sy,H*.2,'#ffe9a0',.35);disco('#fff2b0',sx,sy,17);disco('#fffdf0',sx,sy,14)}
 cerros(0,D.bg*.4+90,hor,H*.13,[mix('#3d3274','#b49ac8',l),mix('#30276a','#9a80b4',l)],[mix('#7c78c0','#fff4f4',l),mix('#5d58a0','#d9c4e4',l)]);
 cumbre(W*.25-clamp(D.bg*.1%60,-24,24),hor,D.up?lerp(.45,1.35,p):.42,l);
 cerros(1,D.bg*.8+40,hor,H*.05,[mix('#2c2358','#94748c',l),mix('#221a4a','#7c5f7c',l)]);
 const ca=D.up?1-ease(.2,.32,p):1;if(ca>0){const o0=Math.floor(D.bg*1.2/13),sh=((D.bg*1.2%13)+13)%13;for(let i=-1;i<W/13+2;i++){const o=o0+i,x=i*13-sh,h=(10+((o*37%11)+11)%11*2.6)*ca;R_(mix('#1d1544','#6d5f92',l),x,hor-h,12,h+1);R_(mix('#2a2058','#8577a8',l),x,hor-h,2,h+1);for(let j=0;j<4;j++)if(((o*5+j*3)%4+4)%4<2&&5+j*5<h)R_('#ffd98a',x+4+(j&1)*4,hor-h+3+j*5,2,2)}}
 const b=Math.floor(D.pos/SL),fr=D.pos/SL-b;let dx=-D.seg[b].c*fr,of=0;for(let i=0;i<=ND+1;i++){offA[i]=of;of+=dx;dx+=D.seg[b+i].c}
 const offz=z=>{const q=z/SL+fr,i=Math.min(ND,Math.floor(q));return lerp(offA[i],offA[i+1],Math.min(1,q-i))},cx=D.px*R*.8,sxz=(u,z)=>W/2+(u*R+offz(z)-cx)*KX*ZP/z/R,syz=z=>hor+HP*ZP/z;
 const pX=sxz(D.px,ZP),pY=syz(ZP);suelo(D,l,n,hor,pX,pY);
 const put=(t,u,z,bob=0)=>{if(z<420)return;const m=spr(t,nb),k=BB*ZP/z*m.k,w=m.c.width*k,h=m.c.height*k,x=sxz(u,z)-w/2,y=syz(z)-h+bob*k;if(x>W||x+w<0||w<1)return;if(z>ND*SL*.93)X.globalAlpha=.5;X.drawImage(m.c,Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));X.globalAlpha=1;return[x,y,w,h]};
 const cs=[...D.cars].sort((a,c)=>c.z-a.z);let ci=0,yo=0;
 for(let i=ND-1;i>=0;i--){const s=D.seg[b+i],z=(i-fr+.5)*SL;
  while(ci<cs.length&&cs[ci].z-D.pos>z){const c=cs[ci++],q=put(c.t,c.x,c.z-D.pos);if(q&&n>.2&&c.op)for(const e of[.2,.8])halo(q[0]+q[2]*e,q[1]+q[3]*.62,q[2]*.2,'#fff0b0',.45)}
  if(!yo&&z<ZP){yo=1;yoDraw(D,pX,pY,n)}
  if(z<350)continue;for(const o of s.sp)put(o.t,o.x,z);
  if(s.hz&&!s.used)put(s.hz,s.hx,z,s.hz==='moneda'||s.hz==='cafe'?-7-Math.sin(T*6+i)*3:0)}
 if(D.turbo>0&&!calm)for(let i=0;i<14;i++){const a=(i*137.5+Math.floor(T*20)*47)%360/57.3,r=W*.34+(i%4)*9;const x=W/2+Math.cos(a)*r,y=hor+Math.sin(a)*r*.8+20;R_('rgba(255,246,220,.75)',x,y,Math.abs(Math.cos(a))*16+1,Math.abs(Math.sin(a))*16+1)}
 D.pop.forEach(o=>rot(o.s,pX,pY-50-o.t*26,o.c));
 if(D.up)brillo(D,sx,sy);retro(D,n)}
/* auto y camioneta vistos desde atras */
function atras(c,up,nb,L,br){const E2=(f,x,y,r)=>E(c,f,x,y,r);for(const q of[-1,1]){RR(c,'#15112a',q>0?56:-108,-52,52,54,12);RR(c,'#4a4365',q>0?68:-96,-40,28,30,6)}
 const hd=y=>{c.save();c.translate(0,y);c.scale(.95,.95);const sk=SK[L.skin],h=HC[L.hc];if(L.hair===1)RR(c,dark(h,.3),-31,-6,62,46,12);E(c,sk,-27,4,6,9);E(c,sk,27,4,6,9);E(c,L.hair===4?sk:h,0,0,26,29);if(L.hair===4){E(c,lite(sk,.35),-7,-15,8,5);RR(c,dark(sk,.25),-14,17,28,4,2)}else E(c,lite(h,.2),-8,-14,9,5);if(L.hair===2)for(const q of[-22,-8,8,22])E(c,h,q,-17+Math.abs(q)*.5,13);if(L.hair===3){E(c,h,0,-32,13);E(c,'#ff7259',0,-22,8,3)}c.restore()};
 if(up){P(c,'#e9e4f2',[[-86,-84],[-68,-176],[68,-176],[86,-84]]);RR(c,'#fff',-68,-180,136,10,4);P(c,'#33406b',[[-70,-90],[-56,-166],[56,-166],[70,-90]]);RR(c,CO[L.coat],-34,-112,68,40,14);hd(-128);P(c,'#7f9fd0',[[36,-166],[50,-166],[60,-110],[48,-110]]);
  for(let i=0;i<Math.min(8,nb);i++)crate(c,-57+(i%4)*38,-86-(i>3?33:0),35);
  RR(c,'#e9e4f2',-112,-82,224,56,8);RR(c,'#c3b9d8',-112,-46,224,20,[0,0,8,8]);RR(c,'#cfc6e2',-72,-74,144,24,4);RR(c,'#ff7259',-112,-60,224,8);RR(c,'#4a4365',-106,-28,212,13,5);RR(c,'#fff',-24,-46,48,15,3)}
 else{RR(c,'#ff7259',-108,-92,216,66,24);P(c,'#ff7259',[[-80,-84],[-62,-160],[62,-160],[80,-84]]);RR(c,'#ff9a80',-60,-164,120,10,5);P(c,'#33406b',[[-64,-88],[-50,-150],[50,-150],[64,-88]]);RR(c,CO[L.coat],-32,-104,64,24,12);hd(-116);P(c,'#7f9fd0',[[32,-150],[45,-150],[54,-104],[43,-104]]);RR(c,'#ff7259',-108,-84,216,40,14);RR(c,'#ff9a80',-96,-84,192,8,4);RR(c,'#c9483f',-108,-52,216,26,[0,0,16,16]);RR(c,'#fff',-26,-50,52,17,3)}
 for(const q of[-1,1])RR(c,br?'#ffd0c8':'#e0304a',q*94-14,up?-76:-76,28,22,5)}
function yoDraw(D,x,y,n){const L=me(),tl=D.hit>0&&!calm?Math.round(Math.sin(T*26)):Math.abs(D.vx)>.7?Math.sign(D.vx):0,nn=n>.45?1:0,s=BB*560*1.18/216,br=D.hit>0||D.done>0,k='mv'+(D.up?1:0)+G.box+lk(L)+tl+nn+br,w=Math.ceil(270*s),h=Math.ceil(236*s);
 const c=pieza(k,()=>hornear(w,h,s,135,218,g=>{g.rotate(tl*.075);atras(g,D.up,G.box,L,br);if(nn){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(24,16,72,.24)';g.fillRect(-200,-300,400,400)}}));
 if(D.inv>0&&!D.done&&Math.floor(T*12)%2)X.globalAlpha=.5;R_('rgba(16,8,40,.45)',x-108*s,y-2,216*s,4);const bn=!calm&&D.v>1500?Math.floor(T*14)%2:0;pon(c,x-135*s+tl,y-218*s-bn);
 if(n>.2||br)for(const q of[-1,1])halo(x+q*94*s,y-64*s-bn,br?11:8,'#ff4a5c',.45);X.globalAlpha=1;
 const fuera=Math.abs(D.px)>1.05;if((fuera||D.turbo>0||Math.abs(D.vx)>1.3)&&D.v>3000&&!D.done)for(let i=0;i<6;i++){const q=(T*3.4+i*.31)%1,sd=i%2?1:-1;X.globalAlpha=.8*(1-q);disco(D.turbo>0?(i%3?'#ffc93d':'#ff7259'):fuera?'#d3a874':'#d9d4ea',x+sd*(78*s+q*9),y-1-q*7,2+q*4)}X.globalAlpha=1;
 for(const f of D.fly)caja(x+f.s*(16+f.t*70),y-34-f.t*70+f.t*f.t*110)}
function brillo(D,sx,sy){const v=D.vis,g=Math.round(D.gl*(1-v*.82)*14)/14;if(g>0){R_(`rgba(255,247,222,${g*.66})`,0,0,W,H);for(let i=6;i>0;i--){X.globalAlpha=g*.24;disco('#fffdf0',sx,sy,H*.075*i)}X.globalAlpha=1;for(let i=1;i<5;i++){X.globalAlpha=g*.4;disco(['#ffb0a0','#ffe08a','#a9e0ff','#ffc0e0'][i-1],lerp(sx,W*.7,i*.3),lerp(sy,H*.86,i*.25),4+i*3)}X.globalAlpha=1}
 if(v>.02){const h=Math.round(H*.36*v);R_('#1a1030',0,0,W,h+2);R_('#5d4e86',0,0,W,h);R_('#77679f',0,h-5,W,3);R_('#4a3d6e',W/2-24,h-15,48,7);for(let x=6;x<W;x+=8)R_('#6a5a94',x,0,1,h-6)}}
function retro(D,n){const w=54,h=32,x=Math.round(W/2-w/2),top=Math.round(Math.max(68/(innerHeight/H),H*.03))+2;R_('#1a1030',x-3,top-3,w+6,h+6);R_('#77679f',x-2,top-2,w+4,h+4);R_(cq(mixA(rgb('#8fc4ea'),rgb('#2b2458'),n)),x,top,w,h);X.save();X.beginPath();X.rect(x,top,w,h);X.clip();R_(CO[me().coat],x+12,top+28,30,10);const gl=D.gl*(1-D.vis)>.25;cara(x+w/2-1,top+18,.5,me(),{eyes:D.hit>0?'ouch':gl?'sq':0,mouth:D.hit>0?'o':gl?'grr':0});X.restore()}

/* ---------- carga ---------- */
const ICE=[330,430],FIRE=215,TRK=530;
function carga(){const tot=4+Math.round(Math.min(hard(),1.3)*3);G.tot=tot;return{tot,left:tot,x:150,y:0,vy:0,f:1,car:false,cold:.15,fz:0,fall:0,wk:0,load:0,cam:0,sn:Array.from({length:46},()=>[rnd(),rnd(),rnd(1,.3)]),w:810,done:0,toss:null}}
function upCarga(D,dt){const L=me();
 if(D.toss){D.toss.t+=dt*2.4;if(D.toss.t>=1){D.toss=null;D.load++;G.box=D.load;trauma=Math.max(trauma,.25);beep(200,.12,'square',.08,120);beep(660,.14,'square',.05,660,.08);if(D.load>=D.tot){D.done=.01;say('¡Todo cargado! A la camioneta')}}}
 if(D.done){D.done+=dt;if(D.done>1.9)next();return}
 G.min+=dt*.7;D.cold=clamp(D.cold+(Math.abs(D.x-FIRE)<48?-.42:.05+.034*hard())*[1.15,1,.88,.78,.68,.6][L.body]*dt);
 if(D.fz>0){D.fz-=dt;if(D.fz<=0)D.cold=.5}else if(D.cold>=1){D.fz=1.8;G.min+=5;G.vid--;say('¡Te congelaste! Pierdes una vida');if(G.vid<=0)return muere('Te congelaste cargando cajas. El fuego está para usarlo.');beep(1200,.5,'sine',.1,300)}
 D.fall-=dt;D.mv=0;
 if(D.fz<=0&&D.fall<=0){const st=key.r-key.l,sp=[195,175,160,148,137,127][L.body]*(D.car?.84:1)*(1-D.cold*.25);if(st){D.f=st;D.x+=st*sp*dt;D.wk+=dt*sp*.075;D.mv=1}if(key.a&&D.y===0){D.vy=330;D.y=.1;beep(330,.14,'square',.05,620)}}
 if(D.y>0){D.y+=D.vy*dt;D.vy-=900*dt;if(D.y<=0)D.y=D.vy=0}
 D.x=clamp(D.x,62,TRK-12);
 if(D.y===0&&D.fall<=0&&D.mv)for(const i of ICE)if(Math.abs(D.x-i)<19){D.fall=1;D.x+=D.f*34;trauma=.4;beep(500,.3,'square',.07,120);if(D.car){D.car=false;D.left++;say('¡Resbalón! La caja vuelve al montón')}else say('¡Resbalón! Salta el hielo')}
 if(!D.car&&D.left>0&&D.x<112&&D.y===0){D.car=true;D.left--;beep(420,.08)}
 if(D.car&&D.x>TRK-30){D.car=false;D.toss={t:0,x:D.x+30}}
 hud(`Cajas ${D.load} de ${D.tot}`,D.load/D.tot)}
const cama=i=>[TRK+42+(i%4)*31,-73-(i>3?30:0)];
function camLado(g){const x=0;RR(g,'#a79cc4',8,-60,160,14);P(g,'#e9e4f2',[[2,-62],[158,-62],[158,-112],[208,-112],[230,-66],[264,-58],[268,-20],[2,-20]]);RR(g,'#ff7259',2,-44,266,8);RR(g,'#c3b9d8',2,-34,266,14);P(g,'#33406b',[[168,-103],[203,-103],[221,-66],[168,-66]]);P(g,'#7f9fd0',[[172,-103],[184,-103],[176,-66],[168,-66]]);RR(g,'#ffc93d',256,-54,10,12,3);RR(g,'#e0304a',0,-58,8,16,2);for(const q of[52,214]){E(g,'#15112a',q,-18,23);E(g,'#a9a3c4',q,-18,11);E(g,'#fff6ee',q-3,-21,4)}}
function drCarga(D){const gy=Math.round(H*(H<230?.74:.72)),hor=gy-20,q=.5,span=Math.max(D.w*q,W);D.cam+=(clamp(D.x*q-W*.45,0,span-W)-D.cam)*.12;const cm=Math.round(D.cam),wx=v=>v*q-cm;
 cielo(.05,hor);cerros(0,cm*.1,hor,H*.17,['#3b3076','#2d2462'],['#7c78c0','#5d58a0']);cumbre(W*.7-cm*.1,hor,.8,.12);
 for(let i=0;i<Math.ceil((span+60)/30)+2;i++){const h=24+(i*53%7)*8,x=i*30-Math.round(cm*.35);R_('#231a50',x,hor-h,28,h+2);R_('#30256a',x,hor-h,3,h+2);R_('#1b1340',x,hor-h,28,2);for(let j=0;j<8;j++)if((i*3+j*5)%4===0&&6+(j>>1)*10<h)R_('#e8b968',x+7+(j%2)*11,hor-h+5+(j>>1)*10,5,6)}
 R_('#3e3470',0,hor,W,H);for(let y=hor;y<H;y+=1){const d=y-hor;if(d%2===0)R_(d<14?'#4a4082':'#372d66',0,y,W,1)}for(let i=0;i<40;i++)R_('#574b92',((i*53-cm)%W+W)%W,hor+6+(i*29%(H-hor-8)),3,1);
 /* oficina */
 {const x=wx(-20),w=95;R_('#1a1030',x-1,gy-119,w+2,119);R_('#6d5ca8',x,gy-118,w,118);for(let y=gy-104;y<gy;y+=6)for(let i=0;i<w/12;i++)R_('#5b4c94',x+i*12+(y/6&1)*6,y,1,5);R_('#8674c4',x,gy-118,w,4);R_('#1c1538',x+17,gy-106,68,15);rot('OFICINA',x+51,gy-94,'#ffe08a');R_('#1a1030',x+11,gy-71,43,71);R_('#ffd98a',x+12,gy-70,41,70);R_('#fff0c4',x+16,gy-66,33,66);R_('#1a1030',x+61,gy-71,24,27);R_('#ffd98a',x+62,gy-70,22,25);R_('#1a1030',x+72,gy-70,1,25)}
 for(let j=0;j<20;j++){X.globalAlpha=.25*(1-j/20);R_('#ffd98a',wx(4)-j,gy+j,41+j*2,1)}X.globalAlpha=1;
 /* farol */
 {const x=wx(520);R_('#1a1030',wx(480)-2,gy-126,5,126);R_('#7d78a0',wx(480)-1,gy-125,3,125);R_('#7d78a0',wx(480)-1,gy-126,24,3);R_('#fff3c0',x-9,gy-124,19,4);for(let j=0;j<120;j+=2){X.globalAlpha=.2-j*.0011;const a=9+j*.42;R_('#ffe9a0',x-a,gy-120+j,a*2,2)}X.globalAlpha=1}
 for(const i of ICE){const x=wx(i);disco('#1f4f8a',x,gy+3,0);for(let j=0;j<6;j++){const a=[9,14,16,16,14,9][j];R_(j<2?'#d8f2ff':'#86c6ee',x-a,gy+j-1,a*2,1)}R_('#fff',x-7,gy,5,1);if(Math.floor(T*3+i)%4===0)R_('#fff',x+6,gy+1,2,2)}
 {const x=Math.round(wx(FIRE));halo(x,gy-26,46,'#ff8a46',.32);R_('#1a1030',x-10,gy-21,20,21);R_('#8d4d45',x-9,gy-20,18,20);R_('#a8655a',x-9,gy-20,5,20);R_('#5b323a',x-9,gy-14,18,2);R_('#5b323a',x-9,gy-6,18,2);for(let i=0;i<5;i++){const t=(Math.floor(T*10)/10*1.5+i*.21)%1,s=Math.round(6*(1-t))+1;R_(t<.35?'#fff3a0':t<.65?'#ffc93d':'#ff7259',x-8+i*3+Math.round(Math.sin(T*7+i)),gy-22-t*18,s,s+1)}}
 for(let i=0;i<D.left;i++)caja(wx(34+(i%3)*32+(i>2?16:0)),gy-7-Math.floor(i/3)*15);
 {const x=wx(TRK);R_('rgba(16,8,40,.45)',x,gy-1,134,4);const n=D.toss?D.load:D.load;for(let i=0;i<n;i++){const b=cama(i);caja(wx(b[0]),gy+b[1]*q)}pon(pieza('camLado',()=>hornear(142,64,.5,6,122,camLado)),x-3,gy-61)}
 if(D.toss){const t=clamp(D.toss.t),b=cama(D.load);caja(wx(lerp(D.toss.x,b[0],t)),gy+lerp(-60,b[1],t)*q-Math.sin(t*Math.PI)*30)}
 const fz=D.fz>0,px=Math.round(wx(D.x));gente(px,gy+2,.5,me(),{face:D.f,walk:D.wk,mv:D.mv&&D.y===0?1:0,carry:D.car&&D.fall<=0?1:0,cold:D.cold,fall:D.fall>0?1:0,hug:!D.car&&!D.mv&&!fz?1:0,eyes:D.fall>0||fz?'ouch':0,air:Math.round(D.y*q),up:D.done>0?1:0});
 if(fz){X.globalAlpha=.55;R_('#bfe6ff',px-19,gy-66,38,68);X.globalAlpha=1;R_('#fff',px-14,gy-60,3,26);R_('#fff',px-9,gy-60,2,10)}else if(D.fall<=0)for(let i=0;i<3;i++){const t=(T*.55+i*.14)%1;if(t<.55){X.globalAlpha=.6*(1-t/.55);disco('#e4efff',px+D.f*(16+t*22),gy-47-D.y*q-t*9,2+t*7);X.globalAlpha=1}}
 {const y=gy-82-Math.round(D.y*q);X.font='700 11px "Pixelify Sans",Arial';X.textAlign='center';X.fillStyle='#d8f2ff';X.fillText('Frío',px,y-3);R_('#1a1030',px-17,y,34,6);R_('#443a78',px-16,y+1,32,4);R_(D.cold>.7?(Math.floor(T*6)%2?'#fff':'#ff7259'):'#7cc8f5',px-16,y+1,32*D.cold,4)}
 if(!calm)for(const s of D.sn)R_('#fff',((s[0]+Math.sin(T*.6+s[1]*9)*.03+1)%1)*W,((s[1]+T*.07*s[2])%1)*H*.9,s[2]>.7?2:1,s[2]>.7?2:1);
 if(D.cold>.5){const a=(D.cold-.5)*2,m=Math.round(a*14);X.globalAlpha=.75;for(let x=0;x<W;x+=4){const h=Math.round(m*(.6+.4*Math.sin(x*1.7)));R_('#d8f2ff',x,0,4,h);R_('#d8f2ff',x,H-h,4,h)}for(let y=0;y<H;y+=4){const h=Math.round(m*.6*(.6+.4*Math.sin(y*2.1)));R_('#d8f2ff',0,y,h,4);R_('#d8f2ff',W-h,y,h,4)}X.globalAlpha=1}}

/* ---------- mapa de etapas ---------- */
const PAR=[['Casa',.2,.89],['Oficina',.52,.82],['Ciudad',.8,.68],['Campo',.3,.52],['Montaña',.7,.36],['Observatorio',.44,.2]];
let mapa=null;
function caminoMapa(h){const pt=[];for(let i=0;i<PAR.length-1;i++){const a=PAR[i],b=PAR[i+1];for(let t=0;t<1;t+=.02){const e=t*t*(3-2*t);pt.push([lerp(a[1],b[1],e)*W,lerp(a[2],b[2],t)*h,i+t])}}const u=PAR[5];pt.push([u[1]*W,u[2]*h,5]);return pt}
function hazMapa(h){const c=document.createElement('canvas');c.width=W;c.height=h;const g=c.getContext('2d'),im=g.createImageData(W,h),d=new Uint32Array(im.data.buffer),C=['#4a7cc4','#8fd0f0','#c98f6c','#ba7f62','#a3705c','#74b04a','#62a043','#8fc65a','#8f8ab0','#a7a2c4','#fff4ee','#d9c4e4'].map(x=>u32(rgb(x)));
 for(let y=0;y<h;y++)for(let x=0;x<W;x++){const t=y/h+(ruido(x*2+y,1)-.5)*.09+BAY[(y&3)*4+(x&3)]*.02,n=ruido(x*3+y*5,2),m=(x*57^y*131)&15;let v;if(t<.43){const r=ruido(x*1.5+y*.7,0)+Math.sin((x-y*.6)*.13)*.18;v=t<.17&&r>.45?C[10+(r<.6?1:0)]:r>.58?C[2]:r>.4?C[3]:C[4];if(m===0)v=C[4]}else if(t<.66){v=(x>>4^y>>4)&1&&n>.45?C[7]:n>.5?C[5]:C[6];if(m===0)v=C[7]}else v=((x>>3^y>>3)&1)?C[8]:C[9];d[y*W+x]=v}
 g.putImageData(im,0,0);const pt=caminoMapa(h);for(const[r,f]of[[6,'#1a1030'],[5,'#d3a874'],[3.5,'#625f80']])for(const p of pt){g.fillStyle=f;g.fillRect(Math.round(p[0]-r),Math.round(p[1]-r*.7),Math.round(r*2),Math.round(r*1.4))}pt.forEach((p,i)=>{if(i%6<3){g.fillStyle='#ffc93d';g.fillRect(Math.round(p[0]),Math.round(p[1]),1,1)}});
 const s=(t,x,y,z)=>{const m=spr(t,0),k=z/m.c.height;g.imageSmoothingEnabled=false;g.drawImage(m.c,Math.round(x*W-m.c.width*k/2),Math.round(y*h-z),Math.round(m.c.width*k),Math.round(z))};
 s('ed2',.94,.86,34);s('ed1',.08,.8,40);s('ed4',.3,.8,28);s('ed3',.62,.78,38);s('casa',.09,.965,20);s('oficina',.72,.93,24);s('arbol',.1,.55,18);s('alamo',.52,.5,24);s('alamo',.6,.51,22);s('arbol',.86,.56,18);s('casa',.74,.62,18);s('vaca',.48,.6,11);s('cactus',.88,.42,16);s('cactus',.2,.4,14);s('roca',.4,.4,10);s('cerro',.14,.28,40);s('cerro',.9,.24,34);g.drawImage(pieza('domo',()=>hornear(84,56,.62,66,76,q=>dome(q,0,0,1,1))),Math.round(PAR[5][1]*W-40),Math.round(PAR[5][2]*h-44));return c}
function drMapa(D){const r=$('card').firstElementChild.getBoundingClientRect(),side=innerWidth>innerHeight,W0=W;R_('#1c1538',0,0,W,H);if(side)W=Math.round(r.left/innerWidth*W0)-6;const h=Math.max(120,Math.round(side?H:Math.min(H,(r.top-4)/innerHeight*H)));if(!mapa||mapa.width!==W||mapa.height!==h)mapa=hazMapa(h);pon(mapa,0,0);
 const at=[0,1,2,5][G.stage]||0,pt=caminoMapa(h);PAR.forEach((q,i)=>{if(i===3||i===4||i<5){const x=Math.round(q[1]*W),y=Math.round(q[2]*h),ok=i<at;disco('#1a1030',x,y,6);disco(ok?'#8fe08a':i===at?'#ffc93d':'#fff6ee',x,y,5);if(ok){R_('#1a1030',x-1,y-15,2,13);R_('#ff7259',x+1,y-15,8,6)}}rot(q[0],clamp(q[1]*W,q[0].length*4+3,W-q[0].length*4-3),q[2]*h+(i===5?14:16),i===at?'#ffe08a':'#fff6ee')});
 const e=clamp((D.t-.4)/1.3),pos=at===0?0:lerp(at-1,at,e*e*(3-2*e)),q=pt.reduce((a,b)=>Math.abs(b[2]-pos)<Math.abs(a[2]-pos)?b:a);{const by=q[1]-20-(calm?0:Math.abs(Math.sin(T*4))*4);cara(q[0],by,.42,me());rot(nom(),clamp(q[0],nom().length*4+3,W-nom().length*4-3),by-22,'#ffe08a')}W=W0}

/* ---------- crear y llegada ---------- */
function drCreate(){const m=$('make').getBoundingClientRect(),side=m.left>10,f=H/innerHeight,aw=side?m.left*f:W,ah=Math.round(side?H:m.top*f),gy=ah-(side?Math.round(H*.16):10);cielo(.14,gy);cerros(0,T*2,gy,ah*.4,['#3d3274','#30276a'],['#7c78c0','#5d58a0']);cumbre(aw*.5,gy,clamp(ah/150,.6,1.3),.2);R_('#4a4082',0,gy-3,W,H);for(let y=gy-3;y<ah;y+=2)R_('#574b92',0,y,W,1);
 const s=Math.round(clamp((ah-34)/135,.45,1)*20)/20;[0,1].forEach(i=>{const on=G.sel===i,x=aw*(i?.77:.23);if(on)halo(x,gy-58*s,62*s,'#ffe08a',.35);X.globalAlpha=on?1:.6;gente(x,gy+3,on?s:s*.85,G.looks[i],{face:i?-1:1,ph:i,up:on&&T%6<1.1?1:0});X.globalAlpha=1;if(on)R_('#ffc93d',x-3,gy-136*s-6+Math.floor(T*3)%2*2,6,4)})}
function drFin(){const r=$('card').firstElementChild.getBoundingClientRect(),side=innerWidth>innerHeight,h=Math.round(side?H*.82:Math.max(r.top/innerHeight*H,H*.24)),gy=h-14,W0=W;cielo(.95,gy);halo(W*.16,gy*.42,40,'#fff2b0',.4);disco('#fffdf0',W*.16,gy*.42,12);if(side)W=Math.round(r.left/innerWidth*W0);const W1=W;W=W0;cerros(0,10,gy,h*.3,['#c4a4cc','#a888b8'],['#fff4f4','#e0cce8']);R_('#c98f6c',0,gy-3,W,H);for(let i=0;i<30;i++)R_('#ba7f62',(i*47)%W,gy+(i*13)%14,4,1);W=W1;
 pon(pieza('domoG',()=>hornear(134,92,1,68,86,g=>dome(g,0,0,1.02,1))),W*.62-60,gy-86);for(let i=0;i<Math.min(4,G.box);i++)caja(W*.43+i*9-(i>1?14:0),gy-5-(i>1?15:0));gente(W*.22,gy+6,.55,me(),{up:Math.floor(T*2)%2?1:0});
 if(!calm)for(let i=0;i<24;i++)R_(['#ff7259','#ffc93d','#7cc8f5','#8fe08a'][i%4],(i*41+Math.sin(T+i)*6)%W,(i*23+T*26)%gy,2,2);W=W0}

/* ---------- flujo ---------- */
const ST=[
 {t:'Son las 4 de la mañana',p:'Sal en auto de noche y llega a la oficina. Junta monedas, y si ves un café, ¡turbo!',b:'Manejar',mk:()=>drive(false),up:upDrive,dr:drDrive,ka:null,mu:'noche'},
 {t:'A cargar con frío',p:'Lleva las cajas a la camioneta. Salta el hielo y acércate al fuego antes de congelarte.',b:'Cargar',mk:carga,up:upCarga,dr:drCarga,ka:'Saltar',mu:'carga'},
 {t:'A subir el cerro',p:'Ciudad, campo y montaña mientras amanece. Cada choque bota una caja. Si el sol encandila, baja la visera.',b:'Subir',mk:()=>drive(true),up:upDrive,dr:drDrive,ka:null,mu:'ciudad'}];
let viO=-1,obT='',sayT=0,ck=null,MP=null;
function hud(o,p){if(o!==obT)$('obj').innerHTML=obT=o;$('bar').firstElementChild.style.width=clamp(p)*100+'%';const m=Math.floor(G.min),c=String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0');if($('hora').textContent!==c)$('hora').textContent=c;if(viO!==G.vid){viO=G.vid;$('vid').innerHTML='<i></i>'.repeat(Math.max(0,G.vid));$('vid').setAttribute('aria-label','Vidas: '+G.vid)}}
function say(s){$('say').textContent=s;$('say').hidden=false;sayT=2.2}
const show=(id,v)=>{$(id).hidden=!v};
function card(t,p,nm,rows,tro,btns){$('ct').textContent=t;$('cp').textContent=p;$('nm').textContent=nm;$('cd').innerHTML=rows.map(r=>`<dt class="${r[2]||''}">${r[0]}</dt><dd class="${r[2]||''}">${r[1]}</dd>`).join('');show('cd',rows.length);show('tro',tro.length);$('tro').innerHTML=tro.map(r=>`<li class="${r[1]?'si':''}"><svg viewBox="0 0 10 10" shape-rendering="crispEdges"><path d="M2 0h6v1h2v3H9v1H7v1H6v2h2v2H2V8h2V6H3V5H1V4H0V1h2z"/></svg>${r[0]}</li>`).join('');
 $('btns').replaceChildren(...btns.map(b=>{const e=document.createElement('button');e.className=b[2]||'go';e.textContent=b[0];e.onclick=()=>{audio();beep(520,.08);b[1]()};return e}));show('card',1);$('btns').firstChild.focus({preventScroll:true})}
function clearKeys(){key.l=key.r=key.a=0;for(const b of['kl','kr','ka'])$(b).classList.remove('on','hot')}
function go(i){clearKeys();motor(0);G.stage=i;show('make',0);show('keys',0);show('say',0);show('hud',0);if(i>2)return fin();ck={min:G.min,box:G.box,lost:G.lost,hits:G.hits,mon:G.mon,cafe:G.cafe,vid:G.vid,ganadas:G.ganadas};S=null;MP={t:0};mode='card';const s=ST[i];Musica.toca(s.mu);Musica.pide(s.mu).then(()=>Musica.pide(['carga','ciudad','campo'][i]));
 card(s.t,s.p,'Música: '+(i===2?'Circuito ciudad, Camino de vacas y Cumbre al amanecer':Musica.TEMAS[s.mu].n),[],[],[[s.b,()=>{S=s.mk();show('card',0);mode='play';show('hud',1);show('keys',1);show('ka',!!s.ka);$('ka').textContent=s.ka||''}]])}
function next(){go(G.stage+1)}
function fin(){mode='fin';Musica.toca('llegada');const late=Math.max(0,Math.round(G.min-420)),s=sal(),dl=s*Math.min(.36,G.lost*.06),dt=s*Math.min(.2,late*.005),bm=s*.002*G.mon,tot=s-dl-dt+bm,rec=!G.usd&&tot>G.mejor&&G.mejor>0;if(!G.usd)G.mejor=Math.max(G.mejor,tot);save();
 const rows=[['Querías ganar',money(s)]];if(G.lost)rows.push([`Cajas perdidas: ${G.lost}`,'−'+money(dl)]);if(late)rows.push([`Atraso: ${late} min`,'−'+money(dt)]);rows.push([`Monedas: ${G.mon}`,'+'+money(bm)]);rows.push(['Te pagaron',money(tot),'tot']);
 const tr=[['Carga completa',!G.lost],['Ni un rasguño',!G.hits],['A la hora',!late],['Visera rápida',!!G.sol]],n=tr.filter(x=>x[1]).length;
 card(n===4?'¡Subida perfecta!':`¡${nom()} llegó al observatorio!`,rec?'¡Nuevo récord de sueldo!':n===4?'Los cuatro trofeos. Mañana a las 4 de nuevo.':'Mañana a las 4 de la mañana hay revancha.','',rows,tr,[['Otra subida',()=>{fresh();go(0)}],['Cambiar personaje',()=>{fresh();home()},'alt']])}
/* sin vidas: se puede repetir la etapa con las vidas completas */
function muere(p){mode='muerto';clearKeys();motor(0);show('keys',0);show('say',0);$('ka').hidden=true;[440,370,311,220].forEach((f,i)=>beep(f,.22,'square',.07,f*.94,i*.2));const i=G.stage;
 card('Sin vidas',p,'',[],[],[['Repetir etapa',()=>{Object.assign(G,ck,{vid:vidas()});go(i)}],['Cambiar personaje o sueldo',()=>{fresh();home()},'alt']])}
const fresh=()=>Object.assign(G,{vid:vidas(),ganadas:0,min:240,box:0,tot:0,lost:0,hits:0,mon:0,cafe:0,sol:false});
function home(){mode='create';G.stage=-1;for(const i of['hud','keys','say','card'])show(i,0);show('make',1);Musica.toca('crear');Musica.pide('crear').then(()=>Musica.pide('noche'));form()}
function form(){G.looks.forEach((l,i)=>l.n=l.n===undefined?NAMES[i]:l.n);const L=me(),op=(id,arr,cur,set,sw)=>{const el=$(id);if(!el.children.length)arr.forEach((a,i)=>{const b=document.createElement('button');if(sw){b.className='sw';b.style.background=a;b.setAttribute('aria-label',sw+' '+(i+1))}else b.textContent=a;b.onclick=()=>{audio();set(i);save();form();beep(380+i*50,.07)};el.append(b)});[...el.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===cur))};
 op('o-sel',NAMES,G.sel,i=>G.sel=i);[...$('o-sel').children].forEach((b,i)=>b.textContent=(G.looks[i].n||'').trim()||NAMES[i]);if($('nombre')!==document.activeElement)$('nombre').value=L.n;op('o-mon',['Pesos','Dólares'],G.usd,i=>G.usd=i);op('o-hair',HAIR,L.hair,i=>{const m=me();if(i===4&&m.hair!==4&&m.body<2)m.body=2;m.hair=i});op('o-hc',HC,L.hc,i=>me().hc=i,'Color de pelo');op('o-body',BODY,L.body,i=>me().body=i);op('o-skin',SK,L.skin,i=>me().skin=i,'Tono de piel');op('o-coat',CO,L.coat,i=>me().coat=i,'Color de parka');
 const r=$('sueldo');r.min=G.usd?1000:500000;r.max=G.usd?10000:5000000;r.step=G.usd?500:100000;r.value=sal();$('sout').textContent=money(sal());const h=hard(),v=vidas();$('snote').textContent=(G.usd?'Imposible':h<.12?'Fácil':h<.4?'Normal':h<.75?'Difícil':'Infernal')+' · '+v+(v===1?' vida':' vidas')}
$('sueldo').oninput=e=>{G[G.usd?'dolar':'sueldo']=+e.target.value;save();form()};
$('nombre').oninput=e=>{me().n=e.target.value;save();form()};$('nombre').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
$('start').onclick=()=>{audio();fresh();go(0)};
$('mute').onclick=()=>{snd=!snd;audio();Musica.volumen(snd?.5:0);$('mute').setAttribute('aria-pressed',snd);$('wav').style.display=snd?'':'none'};

/* ---------- controles ---------- */
function press(q,v){if(q==='a'&&G.stage!==1){if(v&&S&&G.stage===2&&mode==='play'&&!$('ka').hidden){S.visor=S.visor?0:1;beep(260,.1)}return}key[q]=v;$('k'+q).classList.toggle('on',!!v)}
for(const q of['l','r','a']){const b=$('k'+q);b.onpointerdown=e=>{e.preventDefault();audio();try{b.setPointerCapture(e.pointerId)}catch(_){ }press(q,1)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>press(q,0);b.oncontextmenu=e=>e.preventDefault()}
const fing={};cv.onpointerdown=e=>{audio();if(mode==='create'){const m=$('make').getBoundingClientRect(),w=m.left>10?m.left:innerWidth;G.sel=e.clientX<w/2?0:1;save();form();return}if(mode!=='play')return;const q=e.clientX<innerWidth/2?'l':'r';fing[e.pointerId]=q;press(q,1)};
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{const q=fing[e.pointerId];if(q){delete fing[e.pointerId];press(q,0)}});
const KM={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',' ':'a',ArrowUp:'a',w:'a'};
addEventListener('keydown',e=>{const q=KM[e.key];if(q&&mode==='play'){e.preventDefault();if(!e.repeat){audio();press(q,1)}}});addEventListener('keyup',e=>{const q=KM[e.key];if(q&&mode==='play')press(q,0)});
addEventListener('blur',clearKeys);document.addEventListener('visibilitychange',()=>{clearKeys();if(document.hidden){motor(0);ac&&ac.suspend()}else ac&&ac.resume().catch(()=>{})});
document.addEventListener('gesturestart',e=>e.preventDefault());

/* ---------- ciclo ---------- */
function size(){const d=devicePixelRatio||1,w=innerWidth,h=innerHeight;PX=Math.max(1,Math.round(Math.min(w/190,h/178)*d));W=Math.ceil(w*d/PX);H=Math.ceil(h*d/PX);cv.width=W;cv.height=H;cv.style.width=W*PX/d+'px';cv.style.height=H*PX/d+'px';X.imageSmoothingEnabled=false;
 HP=.38*H;KX=Math.min(.42*W,.36*H);BB=KX/R;for(const k in horno)delete horno[k];mapa=null;img=null;$('say').style.top=(Math.max(68/(h/H),H*.03)+42)*h/H+'px'}
addEventListener('resize',size);
function tick(dt){T+=dt;trauma=Math.max(0,trauma-dt*1.5);if(sayT>0&&(sayT-=dt)<=0)show('say',0);if(MP)MP.t+=dt;if(freeze>0){freeze-=dt;return}if(mode==='play')ST[G.stage].up(S,dt)}
function draw(){const q=calm?0:trauma*trauma*6;X.setTransform(1,0,0,1,Math.round(Math.sin(T*71)*q),Math.round(Math.sin(T*57)*q));if(mode==='create')drCreate();else if(mode==='fin')drFin();else if(mode==='card')drMapa(MP);else{ST[G.stage].dr(S);if(mode==='muerto'){X.globalAlpha=.55;R_('#1a1030',0,0,W,H);X.globalAlpha=1}}}
/* mientras se lee la tarjeta se hornean los dibujos de la etapa que viene */
const cola=[];function adelanta(){if(mode!=='card')return;if(!cola.length&&!MP.q){MP.q=1;for(const t in DEF)for(const b of G.stage===2?[3,2,1,0]:[3])cola.push([t,b])}const j=cola.shift();if(j)spr(j[0],j[1])}
let last=0;function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;tick(dt);draw();adelanta();requestAnimationFrame(loop)}
function boot(d){d=d||{};if(d.G)Object.assign(G,d.G);size();if(G.stage>=0){form();go(G.stage)}else home();requestAnimationFrame(loop);if(document.fonts)Promise.all([document.fonts.load('8px "Press Start 2P"'),document.fonts.load('700 20px "Pixelify Sans"')]).then(()=>{for(const k in horno)delete horno[k];mapa=null}).catch(()=>{})}
const hot=window.claude&&window.claude.hot;
if(hot&&hot.snapshot)hot.snapshot(()=>({G:{...G,...(G.stage>=0&&G.stage<3?ck:{})}}));
if(hot&&hot.ready)hot.ready(boot);else boot(hot&&hot.data);
