/* Juego: etapas, pista en perspectiva y flujo. W y H son pixeles del juego, no de la pantalla. */
'use strict';
const $=id=>document.getElementById(id),cv=$('c'),X=cv.getContext('2d');
let W=200,H=380,PX=2;const key={l:0,r:0,a:0};
let vuelve=0,G={yo:{n:'',who:0,hair:0,hc:1,body:1,skin:1,coat:0,ojo:0,rop:0,ext:0},dif:1,con:0,nc:['','','',''],sueldo:1500000,usd:0,dolar:3000,vid:4,ganadas:0,stage:-1,min:375,box:0,tot:0,lost:0,hits:0,mon:0,cafe:0,mejor:0,rojos:0};
try{const s=JSON.parse(localStorage.getItem('turno-obs3')),v=s?0:JSON.parse(localStorage.getItem('turno-obs2'));if(s&&s.yo){Object.assign(G,s,{yo:{...G.yo,...s.yo}});vuelve=1}
 /* partidas de antes, con dos personajes: queda el elegido, sin el nombre que proponia el juego */
 else if(v&&v.looks){const y=v.looks[v.sel]||v.looks[0];Object.assign(G,{yo:{...G.yo,...y,n:['Beto','Toño'].includes(y.n)?'':y.n||'',who:y.who|0},sueldo:v.sueldo,usd:v.usd,dolar:v.dolar,mejor:v.mejor||0})}}catch(e){}
const save=()=>{try{localStorage.setItem('turno-obs3',JSON.stringify({yo:G.yo,dif:G.dif,con:G.con,nc:G.nc,sueldo:G.sueldo,usd:G.usd,dolar:G.dolar,mejor:G.mejor}))}catch(e){}};
const me=()=>G.yo,nom=()=>(G.yo.n||'').trim(),eq=()=>EQUIPO[G.con],nomC=()=>eq()?(G.nc[G.con]||'').trim():'',sal=()=>G.usd?G.dolar:G.sueldo,
/* dificultad elegida: esp separa los obstaculos, vel la velocidad, t el plazo, cur la fuerza de las curvas, toq el ancho de los choques. El sueldo suma encima; en dolares es 2, imposible a proposito */
niv=()=>[{esp:2.1,vel:.76,t:1.5,cur:.5,toq:.78,v:8,b:-.7},{esp:1.55,vel:.86,t:1.3,cur:.72,toq:.88,v:6,b:-.4},{esp:1,vel:1,t:1,cur:1,toq:1,v:4,b:0}][G.usd?2:G.dif],
hard=()=>G.usd?2:niv().b+(G.sueldo-5e5)/45e5*(G.dif===2?1:.7),vidas=()=>G.usd?1:niv().v-(G.sueldo>3e6?1:0),money=n=>(G.usd?'US$':'$')+Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g,'.');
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
const rot=(s,x,y,f='#fff6ee',z=1)=>{X.font=8*z+'px "Press Start 2P",monospace';X.textAlign='center';X.fillStyle='#1a1030';for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1]])X.fillText(s,Math.round(x)+a*z,Math.round(y)+b*z);X.fillStyle=f;X.fillText(s,Math.round(x),Math.round(y))};
const lk=L=>[L.who,L.hair,L.hc,L.body,L.skin,L.coat,L.ojo|0,L.rop|0,L.ext|0].join('');
/* personaje horneado: pies en x,y */
function gente(x,y,s,L,o={}){const q={...o};if(o.mv)q.walk=(Math.round(o.walk/(TAU/8))%8)*TAU/8;else q.fr=Math.floor(T*2.6+(o.ph||0))%2;q.bl=Math.floor(T*7+(o.ph||0)*9)%26===0;q.cold=Math.round((o.cold||0)*4)/4;q.noShadow=1;const w=Math.ceil(280*s),h=Math.ceil(170*s),an=(ANCHO[L.body]+16)*s,k='m'+lk(L)+s.toFixed(2)+JSON.stringify(q);
 const c=pieza(k,()=>hornear(w,h,s,140,152,g=>man(g,0,0,1,L,q),'#1a1030',s>.7?2:3));const sh=o.cold>.4&&!calm?Math.floor(T*18)%2:0;if(!o.noShadow)R_('rgba(16,8,40,.4)',x-an,y-1,an*2,3);pon(c,x-140*s+sh,y-152*s-(o.air||0))}
const cara=(x,y,s,L,o={})=>{const q={...o,bl:Math.floor(T*7)%26===0};pon(pieza('m!'+lk(L)+s+JSON.stringify(q),()=>hornear(Math.ceil(76*s),Math.ceil(84*s),s,38,46,g=>head(g,L,q))),x-38*s,y-46*s)};
const caja=(x,y)=>pon(pieza('caja',()=>hornear(17,17,.5,17,17,g=>crate(g,0,0,30))),x-8.5,y-8.5);

/* ---------- cielo y fondo ---------- */
const SKY=[[0,'#0d0a2c','#1d1748','#352a70'],[.3,'#1a1548','#4a3080','#8a4d92'],[.55,'#303a80','#a85c98','#ff8a72'],[.78,'#4a7cc4','#f5a090','#ffd98a'],[1,'#3f9be0','#8fd0f0','#fff0c4']];
function skyC(l){let i=0;while(i<SKY.length-2&&SKY[i+1][0]<l)i++;const a=SKY[i],b=SKY[i+1],t=clamp((l-a[0])/(b[0]-a[0]));return[1,2,3].map(j=>mixA(rgb(a[j]),rgb(b[j]),t))}
const STARS=Array.from({length:70},()=>[Math.random(),Math.random(),Math.random()<.2?2:1,Math.random()*6]);
function cielo(l,hor){const s=skyC(l),n=26,h=Math.ceil(hor/n);for(let i=0;i<n;i++){const t=i/(n-1),c=t<.5?mixA(s[0],s[1],t*2):mixA(s[1],s[2],t*2-1);R_(cq(c),0,i*h,W,h)}
 const a=1-ease(.15,.55,l);if(a>.05)for(const[x,y,r,p]of STARS)if(Math.sin(T*1.7+p)>-.7){X.globalAlpha=a;R_(p>3?'#fff':'#c9d4ff',x*W,y*hor*.9,r,r)}X.globalAlpha=1;return s}
/* Q agranda el ruido para que los cerros mantengan su forma en alta resolucion */
const ruido=(x,j)=>.5+.28*Math.sin(x*.031*(1+j*.6)+j*2)+.16*Math.sin(x*.083+j)+.08*Math.sin(x*.21+j*4)+.04*Math.sin(x*.61);
function cerros(j,off,hor,h,cols,nieve){off=Math.round(off*Q);for(let x=0;x<W;x++){const v=ruido((x+off)/Q,j)*h,v2=ruido((x+off)/Q-4,j)*h,y=Math.round(hor-v),lit=v>v2-.15;X.fillStyle=lit?cols[0]:cols[1];X.fillRect(x,y,1,hor-y+1);if(nieve&&v>h*.6){X.fillStyle=lit?nieve[0]:nieve[1];X.fillRect(x,y,1,Math.round((v-h*.6)*.75)+((x+off)&1))}else if((x+off)%3===0){X.fillStyle=lit?cols[1]:cols[0];X.fillRect(x,y+3+((x*7+off*7)%9+9)%9,1,2)}}}
const cumbre=(x,hor,sz,l)=>{const b=Math.round(l*6)/6,z=Math.round(sz*12)/12,w=Math.round(170*z),h=Math.round(120*z);pon(pieza('cum'+b+z,()=>hornear(w,h,z,85,118,g=>{const a=mix('#3b3070','#b08a96',b),d=mix('#2a2158','#86647e',b),sn=mix('#8d86c8','#fff4ee',b);P(g,a,[[-84,2],[-60,-26],[-46,-40],[-30,-66],[-18,-74],[20,-74],[32,-58],[48,-44],[62,-22],[84,2]]);P(g,d,[[-84,2],[-60,-26],[-46,-40],[-30,-66],[-18,-74],[-4,-74],[-10,-52],[-24,-36],[-18,-18],[-34,2]]);P(g,d,[[20,-74],[28,-50],[22,-30],[34,-10],[30,2],[44,2],[40,-20],[34,-44]]);P(g,sn,[[-30,-66],[-18,-74],[20,-74],[30,-60],[18,-64],[10,-56],[0,-64],[-12,-56],[-18,-64]]);dome(g,0,-73,.56,b)})),x-w/2,hor-h+2)};

/* ---------- carga ---------- */
const ICE=[330,430],FIRE=215,TRK=530;
function carga(){const tot=Math.max(3,4+Math.round(Math.min(hard(),1.3)*3));G.tot=tot;return{tot,left:tot,x:150,y:0,vy:0,f:1,car:false,cold:.15,fz:0,fall:0,wk:0,load:0,cam:0,sn:Array.from({length:46},()=>[rnd(),rnd(),rnd(1,.3)]),w:810,done:0,toss:null}}
function upCarga(D,dt){const L=me();
 if(D.toss){D.toss.t+=dt*2.4;if(D.toss.t>=1){D.toss=null;D.load++;G.box=D.load;trauma=Math.max(trauma,.25);beep(200,.12,'square',.08,120);beep(660,.14,'square',.05,660,.08);if(D.load>=D.tot){D.done=.01;say('¡Todo cargado! A la camioneta')}}}
 if(D.done){D.done+=dt;if(D.done>1.9)next();return}
 G.min+=dt*.7;D.cold=clamp(D.cold+(Math.abs(D.x-FIRE)<48?-.42:.05+.034*hard())*[1.15,1,.88,.78,.68,.6][L.body]*dt);
 if(D.fz>0){D.fz-=dt;if(D.fz<=0)D.cold=.5}else if(D.cold>=1){D.fz=1.8;G.min+=5;G.vid--;say('¡Te congelaste! Pierdes una vida');if(G.vid<=0)return muere('Te congelaste cargando cajas. El fuego está para usarlo.');beep(1200,.5,'sine',.1,300)}
 D.fall-=dt;D.mv=0;
 if(D.fz<=0&&D.fall<=0){const st=key.r-key.l,sp=[195,175,160,148,137,127][L.body]*(D.car?.84:1)*(1-D.cold*.25);if(st){D.f=st;D.x+=st*sp*dt;D.wk+=dt*sp*.075;D.mv=1}if(key.a&&D.y===0){D.vy=330;D.y=.1;beep(330,.14,'square',.05,620)}}
 if(D.y>0){D.y+=D.vy*dt;D.vy-=900*dt;if(D.y<=0)D.y=D.vy=0}
 D.x=clamp(D.x,62,TRK-12);
 if(D.y===0&&D.fall<=0&&D.mv)for(const i of ICE)if(Math.abs(D.x-i)<19*niv().toq){D.fall=1;D.x+=D.f*34;trauma=.4;beep(500,.3,'square',.07,120);if(D.car){D.car=false;D.left++;say('¡Resbalón! La caja vuelve al montón')}else say('¡Resbalón! Salta el hielo')}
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
 /* el compañero se calienta junto al fuego y celebra cada caja */
 if(eq())gente(Math.round(wx(FIRE+42)),gy-2,.48,eq(),{face:-1,ph:1,push:D.toss||D.done?0:1,up:D.toss||D.done>0?1:0});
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
const PAR=[['Parcelas',.2,.89],['Oficina',.52,.82],['Ciudad',.8,.68],['Campo',.3,.52],['Montaña',.7,.36],['Observatorio',.44,.2]];
let mapa=null;
function caminoMapa(h){const pt=[];for(let i=0;i<PAR.length-1;i++){const a=PAR[i],b=PAR[i+1];for(let t=0;t<1;t+=.02){const e=t*t*(3-2*t);pt.push([lerp(a[1],b[1],e)*W,lerp(a[2],b[2],t)*h,i+t])}}const u=PAR[5];pt.push([u[1]*W,u[2]*h,5]);return pt}
function hazMapa(h){const c=document.createElement('canvas');c.width=W;c.height=h;const g=c.getContext('2d'),im=g.createImageData(W,h),d=new Uint32Array(im.data.buffer),C=['#4a7cc4','#8fd0f0','#c98f6c','#ba7f62','#a3705c','#74b04a','#62a043','#8fc65a','#8f8ab0','#a7a2c4','#fff4ee','#d9c4e4'].map(x=>u32(rgb(x)));
 for(let y=0;y<h;y++)for(let x=0;x<W;x++){const t=y/h+(ruido(x*2+y,1)-.5)*.09+BAY[(y&3)*4+(x&3)]*.02,n=ruido(x*3+y*5,2),m=(x*57^y*131)&15;let v;if(t<.43){const r=ruido(x*1.5+y*.7,0)+Math.sin((x-y*.6)*.13)*.18;v=t<.17&&r>.45?C[10+(r<.6?1:0)]:r>.58?C[2]:r>.4?C[3]:C[4];if(m===0)v=C[4]}else if(t<.66){v=(x>>4^y>>4)&1&&n>.45?C[7]:n>.5?C[5]:C[6];if(m===0)v=C[7]}else v=((x>>3^y>>3)&1)?C[8]:C[9];d[y*W+x]=v}
 g.putImageData(im,0,0);const pt=caminoMapa(h);for(const[r,f]of[[6,'#1a1030'],[5,'#d3a874'],[3.5,'#625f80']])for(const p of pt){g.fillStyle=f;g.fillRect(Math.round(p[0]-r),Math.round(p[1]-r*.7),Math.round(r*2),Math.round(r*1.4))}pt.forEach((p,i)=>{if(i%6<3){g.fillStyle='#ffc93d';g.fillRect(Math.round(p[0]),Math.round(p[1]),1,1)}});
 const s=(t,x,y,z)=>{const m=spr(t,0),k=z/m.c.height;g.imageSmoothingEnabled=false;g.drawImage(m.c,Math.round(x*W-m.c.width*k/2),Math.round(y*h-z),Math.round(m.c.width*k),Math.round(z))};
 s('ed2',.94,.86,34);s('ed1',.08,.8,40);s('ed4',.3,.8,28);s('ed3',.62,.78,38);s('casa',.09,.965,20);s('oficina',.72,.93,24);s('arbol',.1,.55,18);s('alamo',.52,.5,24);s('alamo',.6,.51,22);s('arbol',.86,.56,18);s('casa',.74,.62,18);s('caballo',.48,.6,14);s('perro',.4,.63,8);s('cactus',.88,.42,16);s('cactus',.2,.4,14);s('roca',.4,.4,10);s('cerro',.14,.28,40);s('cerro',.9,.24,34);g.drawImage(pieza('domo',()=>hornear(84,56,.62,66,76,q=>dome(q,0,0,1,1))),Math.round(PAR[5][1]*W-40),Math.round(PAR[5][2]*h-44));return c}
function drMapa(D){const r=$('card').firstElementChild.getBoundingClientRect(),side=innerWidth>innerHeight,W0=W;R_('#1c1538',0,0,W,H);if(side)W=Math.round(r.left/innerWidth*W0)-6;const h=Math.max(120,Math.round(side?H:Math.min(H,(r.top-4)/innerHeight*H)));if(!mapa||mapa.width!==W||mapa.height!==h)mapa=hazMapa(h);pon(mapa,0,0);
 const at=[0,1,2,5][G.stage]||0,pt=caminoMapa(h);PAR.forEach((q,i)=>{if(i===3||i===4||i<5){const x=Math.round(q[1]*W),y=Math.round(q[2]*h),ok=i<at;disco('#1a1030',x,y,6);disco(ok?'#8fe08a':i===at?'#ffc93d':'#fff6ee',x,y,5);if(ok){R_('#1a1030',x-1,y-15,2,13);R_('#ff7259',x+1,y-15,8,6)}}rot(q[0],clamp(q[1]*W,q[0].length*4+3,W-q[0].length*4-3),q[2]*h+(i===5?14:16),i===at?'#ffe08a':'#fff6ee')});
 const e=clamp((D.t-.4)/1.3),pos=at===0?0:lerp(at-1,at,e*e*(3-2*e)),q=pt.reduce((a,b)=>Math.abs(b[2]-pos)<Math.abs(a[2]-pos)?b:a);{const by=q[1]-20-(calm?0:Math.abs(Math.sin(T*4))*4);const nn=nom();if(G.stage===2&&eq())cara(q[0]+20,by+4,.34,eq());cara(q[0],by,.42,me());if(nn)rot(nn,clamp(q[0],nn.length*4+3,W-nn.length*4-3),by-22,'#ffe08a')}W=W0}

/* ---------- crear y llegada ---------- */
function drCreate(){const par=mode==='equipo',m=$(par?'par':'make').getBoundingClientRect(),side=m.left>10,f=H/innerHeight,aw=side?m.left*f:W,ah=Math.round(side?H:m.top*f),gy=ah-(side?Math.round(H*.16):10),dos=par&&eq();cielo(.14,gy);cerros(0,T*2,gy,ah*.4,['#3d3274','#30276a'],['#7c78c0','#5d58a0']);cumbre(aw*(dos?.5:.2),gy,clamp(ah/150,.6,1.3),.2);R_('#4a4082',0,gy-3,W,H);for(let y=gy-3;y<ah;y+=2)R_('#574b92',0,y,W,1);
 const s=Math.round(clamp(Math.min((ah-34)/135,aw/(dos?200:130)),.45,1.3)*20)/20,x=aw*(dos?.27:.58);halo(dos?aw*.73:x,gy-58*s,62*s,'#ffe08a',.35);
 if(dos)gente(aw*.73,gy+3,s,eq(),{face:-1,ph:1,up:T%5<1?1:0});{const vu=(T-(gente.v||-9))/1.1;gente(x,gy+3,s,me(),{face:1,ph:0,...(vu<1?{giro:gr(34)+Math.round(vu*12)*TAU/12}:{}),up:!par&&T%6<1.1&&vu>1?1:0})}if(!par&&nom())rot(nom(),clamp(x,nom().length*4+3,aw-nom().length*4-3),side?gy+17:Math.max(12,gy-150*s),'#ffe08a')}
function drFin(){const r=$('card').firstElementChild.getBoundingClientRect(),side=innerWidth>innerHeight,h=Math.round(side?H*.82:Math.max(r.top/innerHeight*H,H*.24)),gy=h-14,W0=W;cielo(.95,gy);halo(W*.16,gy*.42,40,'#fff2b0',.4);disco('#fffdf0',W*.16,gy*.42,12);if(side)W=Math.round(r.left/innerWidth*W0);const W1=W;W=W0;cerros(0,10,gy,h*.3,['#c4a4cc','#a888b8'],['#fff4f4','#e0cce8']);R_('#c98f6c',0,gy-3,W,H);for(let i=0;i<30;i++)R_('#ba7f62',(i*47)%W,gy+(i*13)%14,4,1);W=W1;
 pon(pieza('domoG',()=>hornear(134,92,1,68,86,g=>dome(g,0,0,1.02,1))),W*(eq()?.72:.62)-60,gy-86);for(let i=0;i<Math.min(4,G.box);i++)caja(W*.43+i*9-(i>1?14:0),gy-5-(i>1?15:0));{const u=Math.floor(T*2)%2;if(eq())gente(W*.36,gy+3,.5,eq(),{face:-1,ph:1,up:u?0:1});gente(W*(eq()?.15:.22),gy+6,.55,me(),{up:u})}
 if(!calm)for(let i=0;i<24;i++)R_(['#ff7259','#ffc93d','#7cc8f5','#8fe08a'][i%4],(i*41+Math.sin(T+i)*6)%W,(i*23+T*26)%gy,2,2);W=W0}

/* ---------- flujo ---------- */
const ST=[
 {t:'¡Vas atrasado!',p:'Son las 6:15 y entras a la oficina a las 6:30. Frena en las rojas y en los lomos de toro, y derrapa en las curvas para ganar turbo.',b:'Manejar',mk:()=>drive(false),up:upDrive,dr:drDrive,ka:'Frenar',mu:'noche'},
 {t:'A cargar con frío',p:'Lleva las cajas a la camioneta. Salta el hielo y acércate al fuego antes de congelarte.',b:'Cargar',mk:carga,up:upCarga,dr:drCarga,ka:'Saltar',mu:'carga'},
 {t:'A subir el cerro',p:'Ciudad, campo y montaña mientras amanece. Hay que llegar antes de las 8:45. Cada choque bota una caja. Si el sol encandila, baja la visera.',b:'Subir',mk:()=>drive(true),up:upDrive,dr:drDrive,ka:null,mu:'ciudad'}];
let viO=-1,obT='',sayT=0,ck=null,MP=null;
function hud(o,p,al){$('hora').classList.toggle('al',!!al);if(o!==obT)$('obj').innerHTML=obT=o;$('bar').firstElementChild.style.width=clamp(p)*100+'%';const m=Math.floor(G.min),c=String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0');if($('hora').textContent!==c)$('hora').textContent=c;if(viO!==G.vid){viO=G.vid;$('vid').innerHTML='<i></i>'.repeat(Math.max(0,G.vid));$('vid').setAttribute('aria-label','Vidas: '+G.vid)}}
function say(s){$('say').textContent=s;$('say').hidden=false;sayT=2.2}
const show=(id,v)=>{$(id).hidden=!v};
function card(t,p,nm,rows,tro,btns){$('ct').textContent=t;$('cp').textContent=p;$('nm').textContent=nm;$('cd').innerHTML=rows.map(r=>`<dt class="${r[2]||''}">${r[0]}</dt><dd class="${r[2]||''}">${r[1]}</dd>`).join('');show('cd',rows.length);show('tro',tro.length);$('tro').innerHTML=tro.map(r=>`<li class="${r[1]?'si':''}"><svg viewBox="0 0 10 10" shape-rendering="crispEdges"><path d="M2 0h6v1h2v3H9v1H7v1H6v2h2v2H2V8h2V6H3V5H1V4H0V1h2z"/></svg>${r[0]}</li>`).join('');
 $('btns').replaceChildren(...btns.map(b=>{const e=document.createElement('button');e.className=b[2]||'go';e.textContent=b[0];e.onclick=()=>{audio();beep(520,.08);b[1]()};return e}));show('card',1);$('btns').firstChild.focus({preventScroll:true})}
function clearKeys(){key.l=key.r=key.a=0;for(const b of['kl','kr','ka'])$(b).classList.remove('on','hot')}
function go(i){clearKeys();motor(0);G.stage=i;show('make',0);show('par',0);show('intro',0);show('keys',0);show('say',0);show('hud',0);if(i>2)return fin();ck={min:G.min,box:G.box,lost:G.lost,hits:G.hits,mon:G.mon,cafe:G.cafe,vid:G.vid,ganadas:G.ganadas,rojos:G.rojos};S=null;MP={t:0};mode='card';const s=ST[i];Musica.toca(s.mu);Musica.pide(s.mu).then(()=>Musica.pide(['carga','ciudad','campo'][i]));
 card(s.t,s.p,'Música: '+(i===2?'Circuito ciudad, Camino de caballos y Cumbre al amanecer':Musica.TEMAS[s.mu].n),[],[],[[s.b,()=>{S=s.mk();show('card',0);mode='play';show('hud',1);show('keys',1);show('ka',!!s.ka);$('ka').textContent=s.ka||''}]])}
function next(){go(G.stage+1)}
function fin(){mode='fin';Musica.toca('llegada');const late=Math.max(0,Math.round(G.min-525)),s=sal(),dl=s*Math.min(.36,G.lost*.06),dt=s*Math.min(.2,late*.005),bm=s*.002*G.mon,tot=s-dl-dt+bm,rec=!G.usd&&tot>G.mejor&&G.mejor>0;if(!G.usd)G.mejor=Math.max(G.mejor,tot);save();
 const rows=[['Querías ganar',money(s)]];if(G.lost)rows.push([`Cajas perdidas: ${G.lost}`,'−'+money(dl)]);if(late)rows.push([`Atraso: ${late} min`,'−'+money(dt)]);rows.push([`Monedas: ${G.mon}`,'+'+money(bm)]);rows.push(['Te pagaron',money(tot),'tot']);
 const tr=[['Carga completa',!G.lost],['Ni un rasguño',!G.hits],['A la hora',!late],['Visera rápida',!!G.sol],['Sin multas',!G.rojos]],n=tr.filter(x=>x[1]).length;
 card(n===5?'¡Subida perfecta!':nom()?`¡${nom()} llegó al observatorio!`:'¡Llegaste al observatorio!',rec?'¡Nuevo récord de sueldo!':n===5?'Los cinco trofeos. Mañana a las 6:15 de nuevo.':'Mañana a las 6:15 hay revancha.',nomC()?'Subiste con '+nomC():'',rows,tr,[['Otra subida',()=>{fresh();go(0)}],['Cambiar personaje',()=>{fresh();home()},'alt']])}
/* sin vidas: se puede repetir la etapa con las vidas completas */
function muere(p,tt='Sin vidas'){mode='muerto';Musica.ritmo(1);clearKeys();motor(0);show('keys',0);show('say',0);$('ka').hidden=true;[440,370,311,220].forEach((f,i)=>beep(f,.22,'square',.07,f*.94,i*.2));const i=G.stage;
 card(tt,p,'',[],[],[['Repetir etapa',()=>{Object.assign(G,ck,{vid:vidas()});go(i)}],...(G.dif&&!G.usd?[['Repetir más fácil',()=>{G.dif--;save();Object.assign(G,ck,{vid:vidas()});go(i)},'alt']]:[]),['Cambiar personaje o sueldo',()=>{fresh();home()},'alt']])}
const fresh=()=>Object.assign(G,{vid:vidas(),ganadas:0,rojos:0,oficina:0,min:375,box:0,tot:0,lost:0,hits:0,mon:0,cafe:0,sol:false});
function home(){mode='create';enP=vuelve?PARTES.length-1:0;vuelve=1;G.stage=-1;for(const i of['hud','keys','say','card','par','intro'])show(i,0);show('make',1);Musica.toca('crear');Musica.pide('crear').then(()=>Musica.pide('noche'));form()}
$('emp').onclick=()=>tocaIntro();
$('mute').onclick=()=>{snd=!snd;audio();Musica.volumen(snd?.5:0);$('mute').setAttribute('aria-pressed',snd);$('wav').style.display=snd?'':'none'};

/* ---------- controles ---------- */
function press(q,v){if(q==='a'&&G.stage===2){if(v&&S&&mode==='play'&&!$('ka').hidden){S.visor=S.visor?0:1;beep(260,.1)}return}key[q]=v;$('k'+q).classList.toggle('on',!!v)}
for(const q of['l','r','a']){const b=$('k'+q);b.onpointerdown=e=>{e.preventDefault();audio();try{b.setPointerCapture(e.pointerId)}catch(_){ }press(q,1)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>press(q,0);b.oncontextmenu=e=>e.preventDefault()}
const fing={};cv.onpointerdown=e=>{if(mode==='intro')return tocaIntro();audio();if(mode!=='play')return;const q=e.clientX<innerWidth/2?'l':'r';fing[e.pointerId]=q;press(q,1)};
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{const q=fing[e.pointerId];if(q){delete fing[e.pointerId];press(q,0)}});
const KM={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',' ':'a',ArrowUp:'a',w:'a',ArrowDown:'a',s:'a'};
addEventListener('keydown',e=>{const q=KM[e.key];if(q&&mode==='play'){e.preventDefault();if(!e.repeat){audio();press(q,1)}}});addEventListener('keyup',e=>{const q=KM[e.key];if(q&&mode==='play')press(q,0)});
addEventListener('blur',clearKeys);document.addEventListener('visibilitychange',()=>{clearKeys();if(document.hidden){motor(0);ac&&ac.suspend()}else ac&&ac.resume().catch(()=>{})});
document.addEventListener('gesturestart',e=>e.preventDefault());

/* ---------- ciclo ---------- */
let modoAlto=null;
/* la carrera usa pixeles de la mitad del tamaño; el resto del juego mantiene los grandes */
function size(){const d=devicePixelRatio||1,w=innerWidth,h=innerHeight,alto=(mode==='play'||mode==='muerto')&&G.stage!==1,g=Math.max(1,Math.round(Math.min(w/190,h/178)*d)),f=Math.max(1,Math.round(g/2));modoAlto=alto;const k0=w+'x'+h+'x'+d;if(size.k!==k0){for(const k in horno)delete horno[k];size.k=k0}
 PX=alto?f:g;Q=alto?g/f:1;QR=g/f;W=Math.ceil(w*d/PX);H=Math.ceil(h*d/PX);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}cv.style.width=W*PX/d+'px';cv.style.height=H*PX/d+'px';X.imageSmoothingEnabled=false;
 HP=.38*H;KX=Math.min(.42*W,.36*H);BB=KX/R;BASE=BB/Q;mapa=null;img=null;$('say').style.top=Math.max(72,h*.03)+40*g/d+6+'px'}
const ajusta=()=>{if(((mode==='play'||mode==='muerto')&&G.stage!==1)!==modoAlto)size()};
addEventListener('resize',size);
function tick(dt){T+=dt;trauma=Math.max(0,trauma-dt*1.5);if(sayT>0&&(sayT-=dt)<=0)show('say',0);if(MP)MP.t+=dt;if(mode==='intro')upIntro(dt);if(freeze>0){freeze-=dt;return}if(mode==='play')ST[G.stage].up(S,dt)}
function draw(){ajusta();const q=calm?0:trauma*trauma*6*Q;X.setTransform(1,0,0,1,Math.round(Math.sin(T*71)*q),Math.round(Math.sin(T*57)*q));if(mode==='intro')drIntro();else if(mode==='create'||mode==='equipo')drCreate();else if(mode==='fin')drFin();else if(mode==='card')drMapa(MP);else{ST[G.stage].dr(S);if(mode==='muerto'){X.globalAlpha=.55;R_('#1a1030',0,0,W,H);X.globalAlpha=1}}}
/* mientras se lee la tarjeta se hornean los dibujos de la etapa que viene */
const cola=[];function adelanta(){if(mode!=='card')return;if(!cola.length&&!MP.q){MP.q=1;if(G.stage!==1)for(const t in DEF)for(const b of G.stage===2?[3,1,2,0]:[3,1])cola.push([t,b]);if(G.stage!==1)for(let q=-3;q<4;q++)cola.push([null,q])}const t0=performance.now();while(cola.length&&performance.now()-t0<7){const j=cola.shift();j[0]?spr(j[0],j[1],QR):yoPieza({up:G.stage===2},j[1],1,0)}}
let last=0;function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;tick(dt);draw();adelanta();requestAnimationFrame(loop)}
function boot(d){d=d||{};if(d.G)Object.assign(G,d.G);size();if(G.stage>=0){form();go(G.stage)}else intro();requestAnimationFrame(loop);if(document.fonts)Promise.all([document.fonts.load('8px "Press Start 2P"'),document.fonts.load('700 20px "Pixelify Sans"')]).then(()=>{for(const k in horno)delete horno[k];mapa=null}).catch(()=>{})}
iniciaCreador();
const hot=window.claude&&window.claude.hot;
if(hot&&hot.snapshot)hot.snapshot(()=>({G:{...G,...(G.stage>=0&&G.stage<3?ck:{})}}));
if(hot&&hot.ready)hot.ready(boot);else boot(hot&&hot.data);
