/* Arte: todo se dibuja con formas y luego se hornea a pixeles con contorno (hornear). */
'use strict';
let T=0;
const TAU=Math.PI*2,rnd=(a=1,b=0)=>b+Math.random()*(a-b),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const hx={},rgb=h=>hx[h]||(hx[h]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
const mixA=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),css=a=>`rgb(${a.map(v=>v|0)})`,mix=(a,b,t)=>css(mixA(rgb(a),rgb(b),t));
const dark=(h,t)=>mix(h,'#160f33',t),lite=(h,t)=>mix(h,'#ffffff',t);

const HAIR=['Corto','Largo','Crespo','Tomate','Pelado'],BODY=['Delgado','Medio','Sobrepeso','XL','XXL','XXXL'],ANCHO=[14,18,27,33,40,47],
 HC=['#2b1d1a','#7a4322','#e0a84e','#c8452f','#b9bccb','#3fa7d6'],SK=['#ffd9bd','#eab58c','#c98757','#8a5636','#5a3626'],
 CO=['#ff7259','#ffc93d','#2fa8a0','#4d7dff','#e8579a','#e9e4f2'],NAMES=['Beto','Toño'];
/* ---------- dibujo base ---------- */
const P=(c,f,pts,close=1)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));close&&c.closePath();c.fillStyle=f;c.fill()};
const E=(c,f,x,y,a,b=a,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fillStyle=f;c.fill()};
const RR=(c,f,x,y,w,h,r=0)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill()};
const LN=(c,s,w,pts)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle=s;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()};
const GR=(c,x0,y0,x1,y1,...st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach((s,i)=>g.addColorStop(i/(st.length-1),s));return g};
const RG=(c,x,y,r,a,b)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);return g};

/* ---------- personaje: mira a la derecha, pies en 0,0, unos 125 de alto ---------- */
function hairBack(c,L){const h=HC[L.hc],d=dark(h,.35);
 if(L.hair===1){c.beginPath();c.moveTo(-24,-8);c.quadraticCurveTo(-36,20,-28,38);c.quadraticCurveTo(-8,46,8,36);c.lineTo(14,0);c.closePath();c.fillStyle=d;c.fill()}
 if(L.hair===2)for(const[x,y,r]of[[-22,-6,13],[-25,8,11],[-20,20,9]])E(c,d,x,y,r);
 if(L.hair===3){E(c,h,-15,-33,12);E(c,d,-18,-30,7)}}
function head(c,L,o={}){const sk=SK[L.skin],sh=dark(sk,.24),h=HC[L.hc];
 hairBack(c,L);
 RR(c,sh,-8,18,15,16,4);
 c.beginPath();c.roundRect(-24,-27,48,53,[24,24,21,19]);c.fillStyle=sk;c.fill();
 c.save();c.clip();E(c,sh,-26,10,15,34);c.restore();
 E(c,sk,-13,4,6,8);E(c,sh,-13,4,3,5);
 if(L.body>2){const g=L.body-2;E(c,sh,1,25,15+g*3,5+g*2);E(c,sk,1,22,16+g*3,5+g*1.6);E(c,sk,-17-g,12,7+g,9)}
 if(L.who===1){c.beginPath();c.moveTo(-15,9);c.quadraticCurveTo(-13,28,6,27);c.quadraticCurveTo(24,26,24,8);c.quadraticCurveTo(17,13,9,11);c.quadraticCurveTo(-4,14,-9,8);c.closePath();c.fillStyle=L.hair===4?dark(h,.1):dark(h,.15);c.fill()}
 E(c,o.cold>.5?'#8fb4e8':'rgba(255,90,80,.3)',-1,10,6,4);
 const bl=o.bl,ey=o.eyes||(bl?'cl':'op');
 for(const x of[3,17]){
  if(ey==='op'||ey==='ouch'){E(c,'#fff',x,-1,5.4,ey==='ouch'?8:6.8);E(c,'#251a35',x+1.6,-.5,3.1,3.9);E(c,'#fff',x+2.6,-2,1.1)}
  else if(ey==='cl')LN(c,'#251a35',2.4,[[x-4.5,0],[x,1.8],[x+4.5,0]]);
  else LN(c,'#251a35',2.6,x<9?[[x-4,-4],[x+4,0],[x-4,3]]:[[x+4,-4],[x-3,0],[x+4,3]]);
  const b=ey==='ouch'?-14:ey==='sq'?-8:-11;LN(c,L.hair===4?dark(sk,.55):dark(h,.25),2.8,[[x-5,b+(ey==='sq'?-2:0)],[x+5,b+(ey==='sq'?2:-1)]])}
 E(c,o.cold>.35?'#ff8f8a':sh,12,7,4.4,3.6);
 if(o.mouth==='o'){E(c,'#64202e',11,17,4.5,5.5)}
 else if(o.mouth==='grr'||o.cold>.55){RR(c,'#fff',3,13,15,6,2);LN(c,'#64202e',1,[[8,13],[8,19]]);LN(c,'#64202e',1,[[13,13],[13,19]]);LN(c,'#64202e',1,[[3,16],[18,16]])}
 else{c.beginPath();c.arc(10,12,6.5,.25,Math.PI-.35);c.strokeStyle='#64202e';c.lineWidth=2.4;c.lineCap='round';c.stroke()}
 if(L.who===0){const b=L.hair===4?dark(h,.1):dark(h,.15);c.beginPath();c.moveTo(-2,16);c.quadraticCurveTo(3,8,11,11);c.quadraticCurveTo(19,8,23,15);c.quadraticCurveTo(16,17,11,14);c.quadraticCurveTo(5,18,-2,16);c.closePath();c.fillStyle=b;c.fill()}
 if(L.hair===4){E(c,'rgba(255,255,255,.5)',4,-20,8,3,-.1)}
 else if(L.hair===2){for(const[x,y,r]of[[-20,-14,11],[-13,-24,12],[0,-29,13],[13,-26,11],[21,-18,8]])E(c,h,x,y,r);E(c,lite(h,.18),4,-32,6,4)}
 else{c.beginPath();c.moveTo(-26,8);c.quadraticCurveTo(-31,-30,0,-33);c.quadraticCurveTo(26,-34,26,-10);if(L.hair===0){c.quadraticCurveTo(18,-19,8,-17);c.lineTo(3,-12);c.quadraticCurveTo(-12,-14,-14,-3)}else c.quadraticCurveTo(12,-12,-1,-23),c.quadraticCurveTo(-6,-10,-16,-4);c.lineTo(-18,8);c.closePath();c.fillStyle=h;c.fill();LN(c,lite(h,.25),3,[[-8,-27],[3,-29],[12,-28]])}
}
function man(c,x,y,s,L,o={}){const co=CO[L.coat],d=dark(co,.3),w=ANCHO[L.body],f=o.face||1,wk=o.walk||0,mv=o.mv?1:0;
 const shv=o.cold>.4&&!calm?0:0,bob=mv?Math.abs(Math.sin(wk))*3:(o.fr?1.6:0);
 c.save();c.translate(x+shv*s,y);c.scale(s*f,s);
 if(!o.noShadow)E(c,'rgba(10,5,30,.35)',0,1+(o.air||0),w+13,5);
 if(o.fall){c.translate(0,-16);c.rotate(-1.45)}
 const leg=(p,cl)=>{const a=mv?Math.sin(wk+p)*11:p?-6:6,u=mv?Math.max(0,Math.cos(wk+p))*6:0;LN(c,cl,[12,12,15,18,21,24][L.body],[[p?-6-w*.12:6+w*.12,-34],[a*.75+(o.push?-6:0),-7-u]]);RR(c,'#3a2740',a-8+(o.push?-6:0),-10-u,21,10,[6,8,2,2])};
 leg(Math.PI,'#2a2f57');leg(0,'#38407a');
 c.translate(0,-30-bob);c.rotate(o.lean||0);
 const arm=(cl,b)=>{const y0=-38;let p;if(o.carry)p=[[b?-4:2,y0],[8,y0+22],[w+13,y0+18]];else if(o.push)p=[[b?-2:4,y0],[w*.6+8,y0+(b?14:8)],[w+24,y0+(b?6:-2)]];else if(o.hug)p=[[b?6:-w*.6,y0+2],[b?w:-w*.4,y0+20],[w*.5,y0+16]];else if(o.up)p=[[b?6:-6,y0],[b?w+8:-w-4,y0-12],[b?w+10:-w+4,y0-38]];else{const a=mv?Math.sin(wk+(b?0:Math.PI))*13:0;p=[[b?6:-w*.45,y0],[(b?10:-w*.55)+a*.4,y0+17],[(b?14:-w*.4)+a,y0+30]]}
  LN(c,cl,12,p);const e=p[2];E(c,'#4a3a66',e[0],e[1],6.5)};
 arm(d,1);
 c.beginPath();c.moveTo(-w*.72,-46);c.bezierCurveTo(-w*1.15,-30,-w*1.2,-8,-w*.9,1);c.quadraticCurveTo(0,6,w*.95,1);c.bezierCurveTo(w*1.35,-12,w*1.05,-34,w*.62,-46);c.closePath();c.fillStyle=co;c.fill();
 c.save();c.clip();E(c,d,-w*1.05,-14,w*.72,38);c.strokeStyle=d;c.lineWidth=2;for(const q of[-32,-19,-6]){c.beginPath();c.moveTo(-w*1.3,q);c.quadraticCurveTo(0,q+7,w*1.4,q);c.stroke()}LN(c,lite(co,.45),2.5,[[w*.42,-44],[w*.62,0]]);c.restore();
 if(o.carry)crate(c,w+15,-34,30);
 c.save();c.translate(2,-70);c.rotate((o.nod||0)-(o.lean||0)*.6);head(c,L,o);c.restore();
 const cu=Math.max(0,L.body-2)*4;RR(c,'#fff1df',-14-cu,-50,30+cu*2,10,5);RR(c,'#e7cdbf',-14-cu,-45,30+cu*2,5,3);
 arm(co,0);
 if(o.prop==='cam'){RR(c,'#2b2438',2,-32,20,14,3);E(c,'#8fd0e8',12,-25,5)}
 if(o.prop==='hat'){E(c,'#f2d08a',2,-92,34,7);RR(c,'#f2d08a',-16,-110,36,18,[14,14,0,0]);RR(c,'#e8579a',-16,-98,36,5)}
 if(o.prop==='ufo'){LN(c,'#8a8f9f',2,[[-6,-98],[-14,-116]]);LN(c,'#8a8f9f',2,[[8,-99],[16,-116]]);E(c,'#7be08a',-14,-117,5);E(c,'#7be08a',16,-117,5)}
 c.restore()}
function crate(c,x,y,s){c.save();c.translate(x,y);c.scale(s/30,s/30);RR(c,'#d19a5f',-15,-15,30,30,2);RR(c,'#a87142',-15,6,30,9,[0,0,2,2]);RR(c,'#f3dfb8',-4,-15,8,30);RR(c,'#ff7259',5,-9,7,7,1);c.restore()}
function dome(c,x,y,s,l,open=1){c.save();c.translate(x,y);c.scale(s,s);
 const w=mix('#6a6096','#fff7ee',l),d=mix('#423a70','#c9c0dc',l);
 RR(c,d,-60,-26,46,26);RR(c,w,-30,-34,60,34);RR(c,d,-30,-34,16,34);
 c.beginPath();c.arc(0,-34,32,Math.PI,0);c.fillStyle=w;c.fill();c.save();c.clip();E(c,d,-34,-34,24,40);if(open){c.rotate(0);RR(c,'#241a45',3,-70,11,36)}c.restore();
 RR(c,d,-34,-37,68,5,2);RR(c,l<.6?'#ffd98a':'#7fb5d8',-50,-19,9,9);RR(c,'#3a2f63',2,-18,11,18);c.restore()}
const lamp=(c,x,y,r,a='')=>{E(c,a.includes('50,70')?'#ff5a6a':a.includes('160,40')?'#ffb84a':'#fff3c0',x,y,r*.42)};
const carBack=(col,front)=>({w:560,h:430,d(c){RR(c,'#1c1830',22,150,40,46,8);RR(c,'#1c1830',178,150,40,46,8);RR(c,col,14,84,212,92,20);P(c,col,[[48,92],[66,28],[174,28],[192,92]]);RR(c,dark(col,.35),14,132,212,40,14);P(c,'#33406b',[[62,84],[76,38],[164,38],[178,84]]);P(c,'#5d73a8',[[62,84],[76,38],[104,38],[82,84]]);RR(c,'#fff',98,136,44,16,3);if(!front){RR(c,'#b3203a',22,98,36,18,5);RR(c,'#b3203a',182,98,36,18,5)}else{RR(c,'#ffeec0',24,100,34,22,9);RR(c,'#ffeec0',182,100,34,22,9);RR(c,'#1c1830',80,102,80,18,6)}},
 l(c,n){if(n<.15)return;const a=front?'rgba(255,240,190,.95)':'rgba(255,50,70,.9)';lamp(c,40,110,front?38:26,a);lamp(c,200,110,front?38:26,a)}});
const bld=(col,ww,hh,sd)=>({w:ww,h:hh,d(c,w,h){RR(c,col,0,8,w,h);RR(c,dark(col,.3),0,8,w*.24,h);RR(c,lite(col,.12),-4,0,w+8,12,2);for(let y=30,r=0;y<h-50;y+=30,r++)for(let x=14,q=0;x<w-20;x+=30,q++)RR(c,dark(col,.45),x,y,16,18,2);RR(c,'#ff7259',w*.3,h-34,w*.55,9);RR(c,'#3b3160',w*.3,h-25,w*.55,25)},
 l(c,n,w,h){if(n<.3)return;for(let y=30,r=0;y<h-50;y+=30,r++)for(let x=14,q=0;x<w-20;x+=30,q++)if((r*7+q*5+sd*3+r*q)%5<2)RR(c,(r+q)%3?'#ffd98a':'#a9d8ee',x,y,16,18,2);RR(c,'#ffe3a0',w*.34,h-23,w*.47,20)}});
const sign=tx=>({w:1250,h:950,k:.26,d(c,w,h){RR(c,'#8a8f9f',50,h*.45,10,h);RR(c,'#8a8f9f',w-60,h*.45,10,h);RR(c,'#fff',4,4,w-8,h*.5,12);RR(c,'#13704f',10,10,w-20,h*.5-12,8);c.fillStyle='#fff';c.textAlign='center';c.font='700 42px "Pixelify Sans",Arial';tx.split('|').forEach((s,i,a)=>c.fillText(s,w/2,h*.27+15+(i-(a.length-1)/2)*48,w-36))}});
const DEF={
 auto1:carBack('#4d7dff',0),auto2:carBack('#e9e4f2',0),of1:carBack('#e8579a',1),of2:carBack('#ffc93d',1),
 micro:{w:720,h:820,d(c,w,h){RR(c,'#1c1830',24,h-40,50,40,8);RR(c,'#1c1830',w-74,h-40,50,40,8);RR(c,'#e9e4f2',6,6,w-12,h-26,18);RR(c,'#ff7259',6,h*.55,w-12,h*.25);RR(c,'#33406b',28,44,w-56,h*.34,10);RR(c,'#1c1830',60,14,w-120,22,4);c.fillStyle='#ffc93d';c.font='700 19px "Pixelify Sans",Arial';c.textAlign='center';c.fillText('CENTRO',w/2,32);RR(c,'#b3203a',20,h*.68,32,16,4);RR(c,'#b3203a',w-52,h*.68,32,16,4)},l(c,n,w,h){if(n>.15){lamp(c,36,h*.7,28,'rgba(255,50,70,.9)');lamp(c,w-36,h*.7,28,'rgba(255,50,70,.9)')}}},
 tractor:{w:640,h:640,d(c,w,h){RR(c,'#1c1830',6,h*.42,58,h*.58,16);RR(c,'#1c1830',w-64,h*.42,58,h*.58,16);RR(c,'#c23b30',56,h*.42,w-112,h*.36,10);RR(c,'#33406b',62,18,w-124,h*.4,8);RR(c,'#ffc93d',50,6,w-100,18,8);P(c,'#ffc93d',[[w/2,h*.48],[w/2+26,h*.68],[w/2-26,h*.68]])},l(c,n,w,h){if(n>.15)lamp(c,w/2,10,30,'rgba(255,160,40,.9)')}},
 vaca:{w:620,h:470,d(c,w,h){for(const x of[56,86,150,178])RR(c,'#efe6ee',x,h*.55,15,h*.45,3);E(c,'#fff8f2',118,h*.45,76,44);E(c,'#3a2740',92,h*.36,26,18);E(c,'#3a2740',150,h*.52,22,17);E(c,'#ffb0b0',150,h*.68,15,10);RR(c,'#fff8f2',10,h*.2,50,46,18);E(c,'#3a2740',20,h*.23,14,10);E(c,'#ffb0b0',24,h*.45,17,11);E(c,'#251a35',34,h*.32,4);E(c,'#fff8f2',62,h*.2,12,6);LN(c,'#d8c49a',5,[[22,h*.2],[16,h*.08]]);LN(c,'#fff8f2',5,[[192,h*.4],[208,h*.62]])}},
 guanaco:{w:480,h:680,d(c,w,h){for(const x of[62,82,130,148])RR(c,'#e8c9a0',x,h*.6,10,h*.4,3);E(c,'#c8793f',110,h*.54,56,34);E(c,'#f3dfc0',112,h*.62,42,18);LN(c,'#c8793f',22,[[66,h*.5],[48,h*.18]]);E(c,'#8f5a3a',42,h*.13,21,13);E(c,'#251a35',40,h*.115,3.5);LN(c,'#8f5a3a',6,[[50,h*.09],[54,h*.01]]);LN(c,'#8f5a3a',6,[[58,h*.1],[66,h*.03]])}},
 roca:{w:430,h:300,d(c,w,h){P(c,'#8b6d74',[[4,h],[24,h*.35],[80,8],[136,h*.2],[w-4,h]]);P(c,'#b8959a',[[80,8],[136,h*.2],[w-4,h],[104,h],[96,h*.4]]);P(c,'#6a5060',[[4,h],[24,h*.35],[56,h*.6],[50,h]])}},
 farol:{w:420,h:1500,k:.3,d(c,w,h){RR(c,'#6e6a8a',w*.12,24,9,h);RR(c,'#6e6a8a',w*.12,20,62,8,4);RR(c,'#e9e4f2',w*.12+40,22,36,10,5)},l(c,n,w){if(n>.2)lamp(c,w*.12+58,34,46)}},
 farolD:{w:420,h:1500,k:.3,d(c,w,h){RR(c,'#6e6a8a',w*.88-9,24,9,h);RR(c,'#6e6a8a',w*.88-62,20,62,8,4);RR(c,'#e9e4f2',w*.88-76,22,36,10,5)},l(c,n,w){if(n>.2)lamp(c,w*.88-58,34,46)}},
 ed1:bld('#7d6bb0',1500,2700,1),ed2:bld('#c46a78',1300,1700,2),ed3:bld('#4f7fa8',1500,3300,3),ed4:bld('#d99a62',1700,1300,4),
 alamo:{w:520,h:1500,k:.24,d(c,w,h){RR(c,'#6b4a3f',w/2-6,h*.75,12,h*.25);E(c,'#3f8f5a',w/2,h*.42,w*.36,h*.41);E(c,'#2c6e4c',w/2-14,h*.46,w*.2,h*.36);E(c,'#6bb86a',w/2+16,h*.32,w*.1,h*.2)}},
 arbol:{w:1000,h:1000,k:.22,d(c,w,h){RR(c,'#6b4a3f',w/2-10,h*.6,20,h*.4);E(c,'#2c6e4c',w*.4,h*.42,w*.33,h*.33);E(c,'#4c9c5a',w*.58,h*.36,w*.33,h*.32);E(c,'#7cc46c',w*.66,h*.25,w*.16,h*.12)}},
 casa:{w:1500,h:900,k:.2,d(c,w,h){RR(c,'#f2dcc0',20,h*.45,w-40,h*.55);RR(c,'#cfae9a',20,h*.45,70,h*.55);P(c,'#c24a3a',[[0,h*.48],[56,12],[w-56,12],[w,h*.48]]);RR(c,'#7a4322',w*.45,h*.62,40,h*.38);RR(c,'#5d73a8',w*.7,h*.6,44,34);RR(c,'#5d73a8',w*.18,h*.6,44,34)},l(c,n,w,h){if(n>.3)RR(c,'#ffd98a',w*.7,h*.6,44,34)}},
 cerca:{w:900,h:260,k:.2,d(c,w,h){for(let x=6;x<w;x+=42)RR(c,'#a8785a',x,2,9,h);RR(c,'#c79873',0,12,w,7);RR(c,'#c79873',0,30,w,7)}},
 cactus:{w:420,h:760,k:.28,d(c,w,h){LN(c,'#3f8f5a',24,[[w/2,h],[w/2,20]]);LN(c,'#3f8f5a',16,[[w/2,h*.62],[w*.18,h*.55],[w*.18,h*.3]]);LN(c,'#3f8f5a',16,[[w/2,h*.5],[w*.83,h*.44],[w*.83,h*.2]]);LN(c,'#8fd07c',4,[[w/2+5,h],[w/2+5,22]]);E(c,'#ff7259',w/2,12,9,6)}},
 cerro:{w:2300,h:1500,k:.15,d(c,w,h){P(c,'#a87a78',[[0,h],[w*.1,h*.45],[w*.3,h*.22],[w*.46,6],[w*.66,h*.25],[w*.84,h*.5],[w,h]]);P(c,'#7a566a',[[0,h],[w*.1,h*.45],[w*.3,h*.22],[w*.46,6],[w*.4,h*.4],[w*.48,h*.7],[w*.42,h]]);P(c,'#fff4ee',[[w*.36,h*.15],[w*.46,6],[w*.58,h*.16],[w*.5,h*.2],[w*.45,h*.14],[w*.4,h*.21]])}},
 baranda:{w:700,h:220,k:.25,d(c,w,h){for(const x of[14,w/2-5,w-26])RR(c,'#6e6a8a',x,16,10,h);RR(c,'#e9e4f2',0,8,w,18,4);RR(c,'#a9a3c4',0,18,w,5)}},
 s0:sign('Oficina|1 km'),s1:sign('Observatorio|42 km'),s2:sign('Zona rural|animales sueltos'),s3:sign('Camino|de montaña'),s4:sign('Observatorio|3 km'),
 moneda:{w:230,h:260,d(c,w,h){E(c,'#ffc93d',w/2,h/2,w*.42,h*.46);E(c,'#ffe98a',w*.42,h*.42,w*.24,h*.3);RR(c,'#b8791e',w*.44,h*.24,w*.13,h*.52)},l(c,n,w,h){E(c,'#ffc93d',w/2,h/2,w*.42,h*.46);E(c,'#ffe98a',w*.42,h*.42,w*.24,h*.3);RR(c,'#b8791e',w*.44,h*.24,w*.13,h*.52)}},
 cafe:{w:330,h:380,d(c,w,h){P(c,'#fff6ee',[[w*.14,h*.3],[w*.86,h*.3],[w*.74,h],[w*.26,h]]);P(c,'#ff7259',[[w*.18,h*.5],[w*.82,h*.5],[w*.77,h*.8],[w*.23,h*.8]]);RR(c,'#6b3b2a',w*.08,h*.18,w*.84,h*.16,4)},l(c,n,w,h){this.d(c,w,h)}},
 obs:{w:3400,h:2100,k:.12,d(c,w,h){c.save();dome(c,w*.55,h,h/70,1);c.restore()}},
 oficina:{w:2600,h:1500,k:.14,d(c,w,h){RR(c,'#7d6bb0',0,24,w,h);RR(c,'#5b4c8c',0,24,60,h);RR(c,'#1c1830',w*.24,36,w*.52,40,6);for(let i=0;i<6;i++)RR(c,'#ffd98a',24+i*56,96,38,44,3)},l(c,n,w){c.fillStyle='#fff';c.font='700 30px "Pixelify Sans",Arial';c.textAlign='center';c.fillText('OFICINA',w/2,67)}}
};

/* ---------- horneado a pixel ---------- */
const q5=v=>{v=v<0?0:v>255?255:v|0;return(v&248)|(v>>5)};
/* dibuja fn a 3x, cada pixel toma el color mas repetido de su celda; contorno de 1 px */
function hornear(w,h,s,ox,oy,fn,line='#1a1030'){const A=3,c=document.createElement('canvas');c.width=w*A;c.height=h*A;const g=c.getContext('2d',{willReadFrequently:true});g.scale(s*A,s*A);g.translate(ox,oy);fn(g);
 const src=new Uint32Array(g.getImageData(0,0,w*A,h*A).data.buffer),o=document.createElement('canvas');o.width=w;o.height=h;const og=o.getContext('2d'),im=og.createImageData(w,h),d=new Uint32Array(im.data.buffer),W3=w*A,cl=[0,0,0,0,0,0,0,0,0];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let n=0;for(let j=0;j<A;j++)for(let i=0;i<A;i++){const p=src[(y*A+j)*W3+x*A+i];if(p>>>24>110)cl[n++]=p}
  if(n<4)continue;let b=cl[0],bn=0;for(let i=0;i<n;i++){let m=0;for(let j=0;j<n;j++)if(cl[j]===cl[i])m++;if(m>bn){bn=m;b=cl[i]}}
  d[y*w+x]=(255<<24|q5(b>>16&255)<<16|q5(b>>8&255)<<8|q5(b&255))>>>0}
 if(line){const l=rgb(line),L=(255<<24|l[2]<<16|l[1]<<8|l[0])>>>0,k=d.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!k[i]&&((x&&k[i-1])||(x<w-1&&k[i+1])||(y&&k[i-w])||(y<h-1&&k[i+w])))d[i]=L}}
 og.putImageData(im,0,0);return o}
const horno={};let hornoN=0;
function pieza(key,mk){let c=horno[key];if(!c){if(++hornoN>900){for(const k in horno)if(k[0]==='m')delete horno[k];hornoN=0}c=horno[key]=mk()}return c}
