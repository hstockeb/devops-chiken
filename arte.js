/* Arte: todo se dibuja con formas y luego se hornea a pixeles con contorno (hornear). */
'use strict';
let T=0;
const TAU=Math.PI*2,rnd=(a=1,b=0)=>b+Math.random()*(a-b),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const hx={},rgb=h=>hx[h]||(hx[h]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
const mixA=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),css=a=>`rgb(${a.map(v=>v|0)})`,mix=(a,b,t)=>css(mixA(rgb(a),rgb(b),t));
const dark=(h,t)=>mix(h,'#160f33',t),lite=(h,t)=>mix(h,'#ffffff',t);

const HAIR=['Corto','Largo','Crespo','Tomate','Pelado','Mohicano','Rapado','Con entradas'],BODY=['Delgado','Medio','Sobrepeso','XL','XXL','XXXL'],ANCHO=[14,18,27,33,40,47],
 HC=['#2b1d1a','#7a4322','#e0a84e','#c8452f','#b9bccb','#3fa7d6','#a8703f','#8b5cf6'],SK=['#ffd9bd','#eab58c','#c98757','#8a5636','#5a3626','#f8c8a4','#d9a071','#a86c44'],
 CO=['#ff7259','#ffc93d','#2fa8a0','#4d7dff','#e8579a','#e9e4f2','#6a6f95','#7cc04a'],BARBA=['Bigote','Barba','Sin barba','Chiva','Barba larga','Patillas','Bigote manubrio','Barba de tres días'],
 OJOS=['Café','Verdes','Celestes','Con sueño','Con ojeras','Cejas gruesas','Enojado','Sorprendido'],ROPA=['Parka','Reflectante','Polerón','Camisa a cuadros','Overol','Poncho','Chaqueta de cuero','Terno y corbata'],EXTRA=['Nada','Gorro de lana','Jockey','Lentes','Lentes de sol','Audífonos','Casco','Linterna frontal'];
/* compañeros de turno: se distinguen por su aspecto y no traen nombre */
const EQUIPO=[{t:'Crespo rubio',who:2,hair:2,hc:2,body:0,skin:0,coat:3,ojo:2,rop:2,ext:5},{t:'Colorín con tomate',who:1,hair:3,hc:3,body:2,skin:1,coat:1,ojo:1,rop:3,ext:0},{t:'Pelado con bigote',who:6,hair:4,hc:0,body:4,skin:3,coat:5,ojo:5,rop:4,ext:0},{t:'Canoso con lentes',who:4,hair:7,hc:4,body:1,skin:2,coat:4,ojo:0,rop:0,ext:3}];
const TAPA={1:1,2:1,6:1},pelo=L=>TAPA[L.ext]&&(L.hair===3||L.hair===5)?(L.hair===3?0:6):L.hair;
/* gorros y accesorios; de = 1 cuando se ve de atras */
function extra(c,L,de){const x=L.ext||0,g='#4d7dff';
 if(x===1){c.beginPath();c.moveTo(-28,-9);c.bezierCurveTo(-31,-46,29,-48,28,-11);c.closePath();c.fillStyle='#e0463f';c.fill();for(const q of[-14,0,14])LN(c,'#b02f34',2,[[q,-34],[q*1.25,-18]]);RR(c,'#fff1df',-30,-18,60,11,5);E(c,'#fff1df',0,-39,8)}
 if(x===2){c.beginPath();c.moveTo(-27,-10);c.bezierCurveTo(-30,-42,26,-44,27,-12);c.closePath();c.fillStyle=g;c.fill();if(de)RR(c,'#251a35',-9,-17,18,7,4);else{RR(c,dark(g,.3),6,-16,36,7,[3,7,4,2]);E(c,'#fff',12,-27,6,5)}}
 if(x===3&&!de)for(const q of[3,17]){c.beginPath();c.roundRect(q-8,-8.5,15,15,5);c.strokeStyle='#251a35';c.lineWidth=2.6;c.stroke();if(q<9)LN(c,'#251a35',2.6,[[-5,-3],[-15,-2]])}
 if(x===4&&!de){RR(c,'#1a1030',-6,-9,16,14,5);RR(c,'#1a1030',11,-9,14,14,5);LN(c,'#1a1030',3,[[-15,-4],[24,-6]]);LN(c,'#8fd0f0',2,[[-2,-1],[3,-6]]);LN(c,'#8fd0f0',2,[[14,-1],[19,-6]])}
 if(x===5){c.beginPath();c.arc(0,-6,30,Math.PI*1.03,Math.PI*1.97);c.strokeStyle='#2b2438';c.lineWidth=5;c.stroke();if(de)for(const q of[-1,1])E(c,'#8fe08a',q*28,3,7,11);else{E(c,'#2b2438',-13,4,10,13);E(c,'#8fe08a',-13,4,6,8)}}
 if(x===6){c.beginPath();c.moveTo(-29,-12);c.bezierCurveTo(-30,-48,30,-48,29,-12);c.closePath();c.fillStyle='#ffc93d';c.fill();RR(c,'#ffe08a',-5,-39,9,24,4);RR(c,'#d99a1e',-31,-15,de?62:68,6,3)}
 if(x===7){RR(c,'#2b2438',-27,-20,53,7,2);if(!de){RR(c,'#8a8f9f',12,-25,15,15,4);E(c,'#fff6b0',22,-17.5,5.5);E(c,'#fff',22,-18,2.6)}}}
/* ---------- dibujo base ---------- */
const P=(c,f,pts,close=1)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));close&&c.closePath();c.fillStyle=f;c.fill()};
const E=(c,f,x,y,a,b=a,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fillStyle=f;c.fill()};
const RR=(c,f,x,y,w,h,r=0)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill()};
const LN=(c,s,w,pts)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle=s;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()};
const GR=(c,x0,y0,x1,y1,...st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach((s,i)=>g.addColorStop(i/(st.length-1),s));return g};
const RG=(c,x,y,r,a,b)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);return g};

/* ---------- personaje: mira a la derecha, pies en 0,0, unos 125 de alto ---------- */
function hairBack(c,L0){const L={...L0,hair:pelo(L0)},h=HC[L.hc],d=dark(h,.35);
 if(L.hair===1){c.beginPath();c.moveTo(-24,-8);c.quadraticCurveTo(-36,20,-28,38);c.quadraticCurveTo(-8,46,8,36);c.lineTo(14,0);c.closePath();c.fillStyle=d;c.fill()}
 if(L.hair===2)for(const[x,y,r]of[[-22,-6,13],[-25,8,11],[-20,20,9]])E(c,d,x,y,r);
 if(L.hair===3){E(c,h,-15,-33,12);E(c,d,-18,-30,7)}}
function head(c,L0,o={}){const L={...L0,hair:pelo(L0)},oj=L.ojo||0,sk=SK[L.skin],sh=dark(sk,.24),h=HC[L.hc];
 if(!o.sinNuca)hairBack(c,L);
 RR(c,sh,-8,18,15,16,4);
 c.beginPath();c.roundRect(-24,-27,48,53,[24,24,21,19]);c.fillStyle=sk;c.fill();
 c.save();c.clip();E(c,sh,-26,10,15,34);c.restore();
 E(c,sk,-13,4,6,8);E(c,sh,-13,4,3,5);
 if(L.body>2){const g=L.body-2;E(c,sh,1,25,15+g*3,5+g*2);E(c,sk,1,22,16+g*3,5+g*1.6);E(c,sk,-17-g,12,7+g,9)}
 if(L.who===7){c.save();c.globalAlpha=.32;c.beginPath();c.moveTo(-15,7);c.quadraticCurveTo(-14,26,6,26);c.quadraticCurveTo(23,25,24,8);c.quadraticCurveTo(12,9,-2,12);c.closePath();c.fillStyle=dark(h,.2);c.fill();c.restore()}
 if(L.who===5){RR(c,dark(h,.1),-17,-6,9,24,[2,2,6,6])}
 if(L.who===4){c.beginPath();c.moveTo(-15,8);c.quadraticCurveTo(-14,34,4,47);c.quadraticCurveTo(24,36,24,8);c.quadraticCurveTo(17,13,9,11);c.quadraticCurveTo(-4,14,-9,8);c.closePath();c.fillStyle=dark(h,.12);c.fill();LN(c,dark(h,.35),2,[[-2,24],[3,36]]);LN(c,dark(h,.35),2,[[12,24],[10,36]])}
 if(L.who===3){c.beginPath();c.moveTo(3,19);c.quadraticCurveTo(10,24,18,19);c.quadraticCurveTo(17,33,10,35);c.quadraticCurveTo(4,32,3,19);c.closePath();c.fillStyle=dark(h,.12);c.fill()}
 if(L.who===1){c.beginPath();c.moveTo(-15,9);c.quadraticCurveTo(-13,28,6,27);c.quadraticCurveTo(24,26,24,8);c.quadraticCurveTo(17,13,9,11);c.quadraticCurveTo(-4,14,-9,8);c.closePath();c.fillStyle=L.hair===4?dark(h,.1):dark(h,.15);c.fill()}
 E(c,o.cold>.5?'#8fb4e8':'rgba(255,90,80,.3)',-1,10,6,4);
 const bl=o.bl,ey=o.eyes||(bl?'cl':'op');
 for(const x of[3,17]){
  if(ey==='op'||ey==='ouch'){if(oj===4)E(c,'rgba(90,50,120,.45)',x,5,6,4);E(c,'#fff',x,-1,5.4,ey==='ouch'||oj===7?8:6.8);if(oj===1||oj===2)E(c,oj===1?'#2f9a5a':'#3a9ae0',x+1.4,-.5,3.9,4.6);E(c,'#251a35',x+1.6,-.5,oj===1||oj===2?2.1:oj===7?2.4:3.1,oj===1||oj===2?2.6:oj===7?3:3.9);E(c,'#fff',x+2.6,-2,1.1);if(oj===3&&ey==='op'){c.save();c.beginPath();c.rect(x-7,-9,14,8);c.clip();E(c,sh,x,-1,6,7.4);c.restore();LN(c,'#251a35',2,[[x-5,-1],[x+5,-1]])}}
  else if(ey==='cl')LN(c,'#251a35',2.4,[[x-4.5,0],[x,1.8],[x+4.5,0]]);
  else LN(c,'#251a35',2.6,x<9?[[x-4,-4],[x+4,0],[x-4,3]]:[[x+4,-4],[x-3,0],[x+4,3]]);
  const b=ey==='ouch'?-14:ey==='sq'?-8:-11;{const en=oj===6?(x<9?[-2,3]:[3,-2]):ey==='sq'?[-2,2]:oj===7?[-4,-5]:[0,-1];LN(c,L.hair===4||L.hair===6?dark(sk,.55):dark(h,.25),oj===5?5.4:2.8,[[x-5,b+en[0]],[x+5,b+en[1]]])}}
 E(c,o.cold>.35?'#ff8f8a':sh,12,7,4.4,3.6);
 if(o.mouth==='o'){E(c,'#64202e',11,17,4.5,5.5)}
 else if(o.mouth==='grr'||o.cold>.55){RR(c,'#fff',3,13,15,6,2);LN(c,'#64202e',1,[[8,13],[8,19]]);LN(c,'#64202e',1,[[13,13],[13,19]]);LN(c,'#64202e',1,[[3,16],[18,16]])}
 else{c.beginPath();c.arc(10,12,6.5,.25,Math.PI-.35);c.strokeStyle='#64202e';c.lineWidth=2.4;c.lineCap='round';c.stroke()}
 if(L.who===6){for(const q of[-1,1]){c.beginPath();c.moveTo(11,10);c.quadraticCurveTo(11+q*8,9,11+q*15,14);c.quadraticCurveTo(11+q*20,12,11+q*17,5);c.strokeStyle=dark(h,.12);c.lineWidth=4.4;c.lineCap='round';c.stroke()}}
 if(L.who===0){const b=L.hair===4?dark(h,.1):dark(h,.15);c.beginPath();c.moveTo(-2,16);c.quadraticCurveTo(3,8,11,11);c.quadraticCurveTo(19,8,23,15);c.quadraticCurveTo(16,17,11,14);c.quadraticCurveTo(5,18,-2,16);c.closePath();c.fillStyle=b;c.fill()}
 if(L.hair===5){P(c,h,[[-20,-18],[-24,-40],[-12,-36],[-6,-50],[4,-38],[14,-46],[15,-33],[24,-32],[17,-20],[0,-25]])}
 else if(L.hair===6){c.save();c.globalAlpha=.55;c.beginPath();c.moveTo(-24,2);c.quadraticCurveTo(-28,-29,0,-29);c.quadraticCurveTo(24,-29,25,-13);c.quadraticCurveTo(5,-21,-12,-12);c.lineTo(-15,2);c.closePath();c.fillStyle=h;c.fill();c.restore()}
 else if(L.hair===7){c.beginPath();c.moveTo(-26,10);c.quadraticCurveTo(-32,-28,-4,-31);c.quadraticCurveTo(-1,-26,-9,-19);c.quadraticCurveTo(-15,-12,-14,2);c.lineTo(-18,10);c.closePath();c.fillStyle=h;c.fill();E(c,'rgba(255,255,255,.4)',7,-20,7,3,.1)}
 else if(L.hair===4){E(c,'rgba(255,255,255,.5)',4,-20,8,3,-.1)}
 else if(L.hair===2){for(const[x,y,r]of[[-20,-14,11],[-13,-24,12],[0,-29,13],[13,-26,11],[21,-18,8]])E(c,h,x,y,r);E(c,lite(h,.18),4,-32,6,4)}
 else{c.beginPath();c.moveTo(-26,8);c.quadraticCurveTo(-31,-30,0,-33);c.quadraticCurveTo(26,-34,26,-10);if(L.hair===0){c.quadraticCurveTo(18,-19,8,-17);c.lineTo(3,-12);c.quadraticCurveTo(-12,-14,-14,-3)}else c.quadraticCurveTo(12,-12,-1,-23),c.quadraticCurveTo(-6,-10,-16,-4);c.lineTo(-18,8);c.closePath();c.fillStyle=h;c.fill();LN(c,lite(h,.25),3,[[-8,-27],[3,-29],[12,-28]])}
 extra(c,L);
}
function ropa(c,k,w,co,d){const fr=(f,x,y,a,h)=>RR(c,f,x,y,a,h),L=-w*1.4,A=w*2.9,on=(q,f,g,s)=>{c.strokeStyle=f;c.lineWidth=g;c.beginPath();c.moveTo(L,q);c.quadraticCurveTo(0,q+7*s,w*1.4,q);c.stroke()};
 if(k===4){P(c,'#38407a',[[-w*1.4,-24],[w*1.4,-24],[w*1.4,8],[-w*1.4,8]]);fr('#38407a',-w*.1,-36,w*.85,16);LN(c,'#38407a',5,[[w*.02,-34],[-w*.3,-48]]);LN(c,'#38407a',5,[[w*.64,-34],[w*.5,-48]]);E(c,'#ffc93d',w*.02,-33,2.5);E(c,'#ffc93d',w*.64,-33,2.5);fr('#2a2f57',w*.1,-22,w*.5,11)}
 E(c,k===4?'rgba(22,15,51,.3)':d,-w*1.05,-14,w*.72,38);
 if(k===0){for(const q of[-32,-19,-6])on(q,d,2,1);LN(c,lite(co,.45),2.5,[[w*.42,-44],[w*.62,0]])}
 if(k===1){for(const q of[-26,-9]){on(q,'#e9ff6a',8,1);on(q,'#fff',2.5,1)}LN(c,'#e9ff6a',5,[[w*.1,-48],[w*.05,-26]]);LN(c,'#2b2438',2,[[w*.45,-44],[w*.62,2]])}
 if(k===2){c.beginPath();c.roundRect(-w*.15,-20,w*1.05,15,5);c.fillStyle=d;c.fill();LN(c,'#fff',2,[[w*.15,-42],[w*.12,-30]]);LN(c,'#fff',2,[[w*.42,-42],[w*.45,-29]]);on(-1,d,4,1)}
 if(k===3){for(let x=-w*1.4;x<w*1.5;x+=11)LN(c,d,4,[[x,-50],[x+w*.12,6]]);for(const q of[-37,-25,-13,-1])on(q,'rgba(255,255,255,.4)',3.5,1);LN(c,'#fff1df',2,[[w*.42,-44],[w*.6,2]])}
 if(k===5){for(const[q,f]of[[-32,'#ffc93d'],[-25,'#e0463f'],[-14,'#fff1df'],[-7,'#2fa8a0']])on(q,f,5,1);c.strokeStyle='#2b2438';c.lineWidth=2;c.beginPath();for(let x=-w*1.4,i=0;x<w*1.5;x+=6,i++)c[i?'lineTo':'moveTo'](x,i%2?-22:-17);c.stroke();for(let x=-w*1.3;x<w*1.4;x+=5)LN(c,'#fff1df',2,[[x,0],[x,6]])}
 if(k===6){P(c,d,[[w*.1,-48],[w*.75,-48],[w*.45,-24]]);LN(c,'#d6d9e6',2.5,[[w*.45,-26],[w*.2,2]]);LN(c,'#d6d9e6',2,[[-w*.4,-14],[-w*.05,-18]]);on(-2,'#2b2438',5,1);E(c,'#ffc93d',w*.25,-1,3.5)}
 if(k===7){P(c,'#fff6ee',[[w*.05,-50],[w*.95,-50],[w*.52,-14]]);P(c,'#c8352f',[[w*.42,-46],[w*.62,-46],[w*.64,-24],[w*.53,-17],[w*.42,-24]]);LN(c,d,3,[[w*.05,-48],[w*.52,-13]]);LN(c,d,3,[[w*.52,-13],[w*.55,4]]);E(c,'#2b2438',w*.42,-7,2)}}
function man(c,x,y,s,L,o={}){const co=CO[L.coat],d=dark(co,.3),w=ANCHO[L.body],f=o.face||1,wk=o.walk||0,mv=o.mv?1:0;
 const shv=o.cold>.4&&!calm?0:0,bob=mv?Math.abs(Math.sin(wk))*3:(o.fr?1.6:0);
 c.save();c.translate(x+shv*s,y);c.scale(s*f,s);
 if(!o.noShadow)E(c,'rgba(10,5,30,.35)',0,1+(o.air||0),w+13,5);
 if(o.fall){c.translate(0,-Math.max(16,w*1.05));c.rotate(-1.45)}
 /* la pierna termina en el tobillo, siempre dentro del zapato */
 const tb=L.body,leg=(p,cl)=>{const e=p?-1:1,sep=6+tb*1.7,a=(mv?Math.sin(wk+p)*11+e*tb*.8:e*sep)+(o.push?-6:0),u=mv?Math.max(0,Math.cos(wk+p))*6:0,hx=e*(6+w*.14),hw=6.5+tb*1.6,aw=5.5+tb*.7;P(c,cl,[[hx-hw,-36],[hx+hw,-36],[a+aw,-7-u],[a-aw,-7-u]]);RR(c,'#6b4a5c',a-aw-3,-11-u,aw*2+9+tb*.4,11,[5,8,3,3]);RR(c,'#2b1c30',a-aw-3,-3-u,aw*2+9+tb*.4,3,1)};
 leg(Math.PI,'#2a2f57');leg(0,'#38407a');
 c.translate(0,-30-bob);c.rotate(o.lean||0);
 const arm=(cl,b)=>{const y0=-38;let p;if(o.carry)p=[[b?-4:2,y0],[8,y0+22],[w+13,y0+18]];else if(o.push)p=[[b?-2:4,y0],[w*.6+8,y0+(b?14:8)],[w+24,y0+(b?6:-2)]];else if(o.hug)p=[[b?6:-w*.6,y0+2],[b?w:-w*.4,y0+20],[w*.5,y0+16]];else if(o.up){const u=Math.max(w+10,33);p=[[b?6:-w*.4,y0+2],[b?u:-u,y0-6],[b?u+5:-u-5,y0-34]]}else{const a=mv?Math.sin(wk+(b?0:Math.PI))*13:0;p=[[b?6:-w*.45,y0],[(b?10:-w*.55)+a*.4,y0+17],[(b?14:-w*.4)+a,y0+30]]}
  LN(c,cl,12,p);const e=p[2];E(c,'#4a3a66',e[0],e[1],6.5)};
 c.save();c.translate(2,-70);c.rotate((o.nod||0)-(o.lean||0)*.6);hairBack(c,L);c.restore();
 arm(d,1);
 c.beginPath();c.moveTo(-w*.72,-46);c.bezierCurveTo(-w*1.15,-30,-w*1.2,-8,-w*.9,1);c.quadraticCurveTo(0,6,w*.95,1);c.bezierCurveTo(w*1.35,-12,w*1.05,-34,w*.62,-46);c.closePath();c.fillStyle=co;c.fill();
 c.save();c.clip();ropa(c,L.rop||0,w,co,d);c.restore();
 if(o.carry)crate(c,w+15,-34,30);
 c.save();c.translate(2,-70);c.rotate((o.nod||0)-(o.lean||0)*.6);head(c,L,{...o,sinNuca:1});c.restore();
 const g=Math.max(0,L.body-2),cu=g*4,by=-50+g*1.6,bh=11+g*2;const cl=['#fff1df',co,co,co,'#fff1df',co,'#2b2438','#fff6ee'][L.rop||0];RR(c,cl,-14-cu,by,30+cu*2,bh,5);RR(c,dark(cl,.16),-14-cu,by+bh*.55,30+cu*2,bh*.45,3);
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
/* animales: dos cuadros de carrera, mirando a la izquierda; la version con d mira a la derecha */
const espejo=o=>({...o,d(c,w,h){c.save();c.translate(w,0);c.scale(-1,1);o.d(c,w,h);c.restore()}});
const pata=(c,f,x,y,h,dx,g)=>LN(c,f,g,[[x,y],[x+dx*.4,y+h*.5],[x+dx,y+h]]);
const perro=f=>({w:400,h:330,k:.5,d(c,w,h){const a=f?16:-12;pata(c,'#a8703f',58,104,52,-a,11);pata(c,'#a8703f',138,104,52,a,11);E(c,'#d99a5a',100,92,58,27);E(c,'#f3dcb8',92,106,40,14);pata(c,'#d99a5a',70,104,52,a,12);pata(c,'#d99a5a',146,102,54,-a,12);LN(c,'#d99a5a',11,[[152,84],[178,f?52:66]]);LN(c,'#d99a5a',24,[[62,82],[46,58]]);E(c,'#d99a5a',42,48,27,23);RR(c,'#f3dcb8',4,46,34,18,9);E(c,'#251a35',8,49,6,5);E(c,'#7a4322',56,48,9,18,.3);E(c,'#fff',33,42,5,6);E(c,'#251a35',31,43,3,4);RR(c,'#e0304a',44,68,28,7,3);if(f)E(c,'#ff7a8a',16,67,5,7)}});
const caballo=f=>({w:760,h:680,k:.3,d(c,w,h){const a=f?18:-14;for(const[x,s,cl]of[[78,-1,'#5a2f22'],[160,1,'#5a2f22'],[92,1,'#8a4a30'],[172,-1,'#8a4a30']]){pata(c,cl,x,128,68,a*s,12);E(c,'#251a35',x+a*s-2,199,8,5)}E(c,'#8a4a30',128,110,64,34);E(c,'#a8603c',122,98,48,17);LN(c,'#251a35',15,[[190,96],[206,130],[200,164]]);P(c,'#8a4a30',[[70,120],[96,78],[64,34],[42,46]]);P(c,'#251a35',[[60,22],[74,26],[106,76],[92,86]]);P(c,'#8a4a30',[[62,24],[68,46],[24,82],[8,72],[10,62]]);P(c,'#fff6ee',[[46,38],[52,40],[22,72],[16,68]]);P(c,'#8a4a30',[[56,28],[60,8],[70,28]]);E(c,'#fff',46,40,5,5);E(c,'#251a35',45,41,3,4);E(c,'#251a35',14,69,3,3)}});
const zorro=f=>({w:430,h:290,k:.5,d(c,w,h){const a=f?16:-12;pata(c,'#3a2740',66,88,48,-a,9);pata(c,'#3a2740',132,88,48,a,9);P(c,'#f07a35',[[140,84],[176,44],[208,46],[212,70],[178,96]]);P(c,'#fff6ee',[[196,44],[212,52],[213,72],[198,76]]);E(c,'#f07a35',102,80,54,23);E(c,'#fff6ee',90,94,34,10);pata(c,'#3a2740',78,90,48,a,9);pata(c,'#3a2740',142,86,50,-a,9);E(c,'#f07a35',52,58,28,22);P(c,'#f07a35',[[30,48],[34,14],[54,38]]);P(c,'#3a2740',[[33,26],[34,14],[42,25]]);P(c,'#f07a35',[[56,40],[70,16],[76,46]]);P(c,'#fff6ee',[[30,60],[4,70],[34,80],[56,72]]);E(c,'#251a35',7,69,6,5);E(c,'#ffe98a',40,54,5,6);E(c,'#251a35',38,55,3,5)}});
const cabra=f=>({w:420,h:380,k:.46,d(c,w,h){const a=f?14:-10;pata(c,'#8f7f78',62,112,50,-a,10);pata(c,'#8f7f78',138,112,50,a,10);E(c,'#f3ece2',102,96,56,30);E(c,'#8a5a40',128,88,28,20);pata(c,'#fff6ee',74,114,50,a,11);pata(c,'#fff6ee',148,112,50,-a,11);LN(c,'#f3ece2',9,[[154,82],[170,68]]);LN(c,'#f3ece2',22,[[62,86],[46,58]]);E(c,'#f3ece2',38,52,22,18);E(c,'#f7dccb',20,58,10,9);LN(c,'#8a6a50',7,[[44,36],[54,16],[70,12]]);LN(c,'#a88868',7,[[34,36],[42,14],[56,6]]);E(c,'#d9c4b4',60,46,13,6,.4);E(c,'#ffd36a',32,47,6,5);RR(c,'#251a35',28,46,8,3);P(c,'#d9c4b4',[[22,66],[36,66],[27,86]]);E(c,'#c98a80',12,57,3,3)}});
const ladron=f=>({w:330,h:620,k:.42,d(c,w,h){const a=f?16:-14;LN(c,'#2a2f57',19,[[60,176],[60+a,236]]);LN(c,'#38407a',19,[[80,176],[80-a,236]]);RR(c,'#fff6ee',46+a,234,30,15,6);RR(c,'#fff6ee',66-a,234,30,15,6);RR(c,'#5b3f8f',32,92,76,92,24);RR(c,'#4a3278',32,92,24,92,[24,0,0,24]);RR(c,'#4a3278',50,142,42,26,8);LN(c,'#5b3f8f',20,[[42,108],[16,88+a]]);LN(c,'#5b3f8f',20,[[98,108],[124,84-a]]);E(c,'#2b2438',14,82+a,11);E(c,'#2b2438',126,78-a,11);E(c,'#5b3f8f',70,54,43,47);E(c,'#e8b98c',70,60,30,32);RR(c,'#1a1030',38,46,64,20,8);E(c,'#fff',58,56,8,7);E(c,'#fff',83,56,8,7);E(c,'#1a1030',59,57,3.5,4);E(c,'#1a1030',84,57,3.5,4);RR(c,'#64202e',58,78,26,6,3)}});
const FAUNA={};for(const[n,f]of[['perro',perro],['caballo',caballo],['zorro',zorro],['cabra',cabra],['ladron',ladron]])for(const i of[0,1]){FAUNA[n+i]=f(i);if(n!=='ladron')FAUNA[n+i+'d']=espejo(f(i))}
/* camioneta con cabras atras, vista por detras (o de frente) */
const cabrera=fr=>({w:600,h:640,k:.42,d(c,w,h){RR(c,'#1c1830',22,214,42,54,8);RR(c,'#1c1830',w-64,214,42,54,8);P(c,'#d8dbe8',[[56,150],[74,66],[w-74,66],[w-56,150]]);P(c,'#33406b',[[70,142],[84,78],[w-84,78],[w-70,142]]);P(c,'#5d73a8',[[70,142],[84,78],[112,78],[94,142]]);
 if(fr){RR(c,'#e9e4f2',20,142,w-40,96,14);RR(c,'#b9b3cc',20,200,w-40,38,10);RR(c,'#2b2444',84,170,w-168,34,5);RR(c,'#fff',98,214,w-196,14,3);for(const x of[28,w-66])RR(c,'#fff3c0',x,160,38,24,6);E(c,'#e8b98c',w/2-30,116,14,17)}
 else{for(const[x,y]of[[62,118],[126,104],[190,120]]){LN(c,'#a88868',6,[[x-9,y-20],[x-16,y-42]]);LN(c,'#a88868',6,[[x+9,y-20],[x+16,y-42]]);E(c,'#d9c4b4',x-20,y-6,10,5,-.4);E(c,'#d9c4b4',x+20,y-6,10,5,.4);E(c,'#f3ece2',x,y,18,24);E(c,'#f7dccb',x,y+14,10,8);E(c,'#251a35',x-7,y-4,3,4);E(c,'#251a35',x+7,y-4,3,4)}RR(c,'#e9e4f2',20,146,w-40,92,8);RR(c,'#b9b3cc',20,204,w-40,34,6);RR(c,'#7cc04a',20,176,w-40,9);RR(c,'#fff',98,214,w-196,14,3);for(const x of[22,w-52])RR(c,'#c42040',x,160,30,26,5)}},
 l(c,n,w){if(n<.15)return;for(const x of fr?[28,w-66]:[22,w-52])RR(c,fr?'#fffbe0':'#ff5a66',x,160,fr?38:30,24,6)}});
FAUNA.cabrera=cabrera(0);FAUNA.ofc=cabrera(1);FAUNA.cabra=cabra(0);FAUNA.perro=perro(0);FAUNA.zorro=zorro(0);FAUNA.caballo=caballo(0);
const ventana=(c,x,y,q)=>{RR(c,'#2c2454',x,y,34,30,2);LN(c,'#6e6a8a',2,[[x+11,y],[x+11,y+30]]);LN(c,'#6e6a8a',2,[[x+23,y],[x+23,y+30]])};
const bloque=(col,n)=>({w:1500,h:n*620,k:.17,d(c,w,h){RR(c,col,0,6,w,h);RR(c,dark(col,.28),0,6,44,h);RR(c,dark(col,.4),-4,0,w+8,10,2);for(let y=26,r=0;y<h-60;y+=52,r++)for(let x=60;x<w-40;x+=56)ventana(c,x,y);RR(c,'#2c2454',w*.44,h-56,40,56,3);LN(c,'#6e6a8a',3,[[70,6],[70,-8]]);c.fillStyle='#ff7ac0';c.font='700 34px "Pixelify Sans",Arial';c.fillText(n>2?'BRAVO':'ÑAM',52,h-14)},l(c,n2,w,h){if(n2<.3)return;for(let y=26,r=0;y<h-60;y+=52,r++)for(let x=60,q=0;x<w-40;x+=56,q++)if((r*5+q*3+n)%4===0){RR(c,'#ffd98a',x,y,34,30,2);LN(c,'#6e6a8a',2,[[x+11,y],[x+11,y+30]]);LN(c,'#6e6a8a',2,[[x+23,y],[x+23,y+30]])}}});
const pared=(col,tx,g)=>({w:1500,h:460,k:.18,d(c,w,h){RR(c,col,0,10,w,h);for(let y=22;y<h;y+=13)for(let x=(y%2)*12;x<w;x+=26)RR(c,dark(col,.14),x,y,24,2);RR(c,dark(col,.35),0,4,w,9);for(let x=8;x<w;x+=20)LN(c,'#8a8f9f',2,[[x,5],[x+4,-7]]);c.font='700 44px "Pixelify Sans",Arial';c.textAlign='center';c.fillStyle='#1a1030';c.fillText(tx,w/2+3,h*.68+3);c.fillStyle=g;c.fillText(tx,w/2,h*.68)}});
const chev=d=>({w:420,h:420,k:.3,d(c,w,h){RR(c,'#8a8f9f',w/2-5,h*.5,10,h);RR(c,'#1a1030',4,4,w-8,h*.62,8);RR(c,'#ffc93d',8,8,w-16,h*.62-8,6);const x=w/2-d*20;for(const o of[0,26])LN(c,'#1a1030',11,[[x+d*(o-6),20],[x+d*(o+14),h*.32],[x+d*(o-6),h*.62-12]])},l(c,n,w,h){}});
const aviso=(tx,col='#ffc93d',f='#1a1030')=>({w:560,h:620,k:.3,d(c,w,h){RR(c,'#8a8f9f',w/2-5,h*.4,10,h);RR(c,'#1a1030',2,2,w-4,h*.5,8);RR(c,col,7,7,w-14,h*.5-10,6);c.fillStyle=f;c.textAlign='center';c.font='700 30px "Pixelify Sans",Arial';tx.split('|').forEach((s,i)=>c.fillText(s,w/2,40+i*30,w-22))}});
const semaf=r=>({w:240,h:1250,k:.3,d(c,w,h){RR(c,'#4a4365',w/2-6,90,12,h);RR(c,'#1a1030',10,0,w-20,112,12);RR(c,'#2b2444',15,5,w-30,102,9);E(c,r?'#ff3a4a':'#5a2436',w/2,28,15);E(c,'#5a4a26',w/2,56,11);E(c,r?'#1f4a3a':'#3aff8a',w/2,84,15)},l(c,n,w,h){E(c,r?'#ff5a66':'#6affaa',w/2,r?28:84,15);E(c,'#fff',w/2-4,(r?28:84)-4,4)}});
const CALLE={bl1:bloque('#a8708a',2),bl2:bloque('#6f86a8',3),muro1:pared('#b08878','PUROS COMPLETOS','#8fe08a'),muro2:pared('#8f84a8','ojo aquí','#ffc93d'),chevD:chev(1),chevI:chev(-1),sLomo:aviso('LOMO|DE TORO'),sCompl:aviso('COMPLETOS|a 100 m','#e0463f','#fff6ee'),semR:semaf(1),semV:semaf(0),
 bache:{w:640,h:170,k:.4,pl:1,d(c,w,h){E(c,'#c3bcd8',w/2,h/2,w*.49,h*.48);E(c,'#2a2440',w/2,h/2+2,w*.42,h*.36);E(c,'#120c28',w/2+6,h/2+5,w*.32,h*.24);E(c,'#4f6fa8',w/2-22,h/2+6,w*.12,h*.08)}},
 flecha:{w:720,h:260,k:.36,pl:1,d(c,w,h){for(const o of[0,34]){P(c,'#4ac8ff',[[w*.5,o+2],[w*.94,o+40],[w*.94,o+58],[w*.5,o+22],[w*.06,o+58],[w*.06,o+40]]);P(c,'#d8f6ff',[[w*.5,o+2],[w*.94,o+40],[w*.94,o+45],[w*.5,o+8],[w*.06,o+45],[w*.06,o+40]])}},l(c,n,w,h){this.d(c,w,h)}},
 completo:{w:420,h:300,k:.5,d(c,w,h){RR(c,'#b8791e',10,h*.36,w-20,h*.52,28);RR(c,'#e8ae5a',10,h*.3,w-20,h*.46,28);RR(c,'#c23b30',2,h*.26,w-4,h*.26,18);RR(c,'#7cc04a',22,h*.16,w-44,h*.22,12);for(let x=26;x<w-26;x+=22)E(c,'#fff6ee',x+6,h*(x%4?.14:.2),13,8);for(let x=36;x<w-30;x+=30)RR(c,'#e0463f',x,h*.05,12,10,3)},l(c,n,w,h){this.d(c,w,h)}},
 completos:{w:1500,h:1150,k:.2,d(c,w,h){RR(c,'#fff1df',22,h*.34,w-44,h*.66,6);RR(c,'#d9c4b4',22,h*.34,36,h*.66);RR(c,'#3a2f63',54,h*.42,w-108,h*.28,4);for(let x=10,i=0;x<w-10;x+=(w-20)/10,i++)P(c,i%2?'#fff6ee':'#e0463f',[[x,h*.3],[x+(w-20)/10,h*.3],[x+(w-20)/10,h*.44],[x+(w-20)/20,h*.48],[x,h*.44]]);RR(c,'#1a1030',18,8,w-36,56,8);RR(c,'#e0463f',22,12,w-44,48,6);c.fillStyle='#fff6ee';c.textAlign='center';c.font='700 42px "Pixelify Sans",Arial';c.fillText('COMPLETOS',w/2,51);RR(c,'#c23b30',40,h*.7,w-80,14,3);E(c,'#e8b98c',w*.5,h*.56,16,18);RR(c,'#fff',w*.5-18,h*.42,36,16,6);RR(c,'#fff',w*.5-22,h*.63,44,14,4);RR(c,'#ffc93d',w*.7,h*.62,9,18,3);RR(c,'#e0463f',w*.75,h*.62,9,18,3)},l(c,n,w,h){if(n<.2)return;c.save();c.globalAlpha=.9;c.fillStyle='#fff';c.textAlign='center';c.font='700 42px "Pixelify Sans",Arial';c.fillText('COMPLETOS',w/2,51);c.restore();for(let x=60;x<w-40;x+=36)E(c,'#ffe98a',x,h*.45,5)}},
 tambor:{w:260,h:380,k:.4,d(c,w,h){RR(c,'#8d4d45',18,h*.36,w-36,h*.64,6);RR(c,'#5b323a',18,h*.52,w-36,5);RR(c,'#5b323a',18,h*.78,w-36,5);P(c,'#ff7259',[[20,h*.38],[w*.3,h*.1],[w*.46,h*.24],[w*.62,h*.02],[w-20,h*.38]]);P(c,'#ffc93d',[[34,h*.38],[w*.42,h*.2],[w*.6,h*.14],[w-34,h*.38]])},l(c,n,w,h){P(c,'#ff7259',[[20,h*.38],[w*.3,h*.1],[w*.46,h*.24],[w*.62,h*.02],[w-20,h*.38]]);P(c,'#ffc93d',[[34,h*.38],[w*.42,h*.2],[w*.6,h*.14],[w-34,h*.38]])}},
 palmera:{w:1000,h:1700,k:.2,d(c,w,h){LN(c,'#8a5f48',15,[[w/2,h],[w/2+8,h*.5],[w/2,h*.2]]);for(let y=h*.24;y<h;y+=16)LN(c,'#6b4638',3,[[w/2-6,y],[w/2+12,y+4]]);for(const[a,b]of[[-96,30],[-84,-10],[-46,-46],[46,-48],[86,-10],[96,32],[-60,56],[62,58]])for(const q of[0,1]){c.beginPath();c.moveTo(w/2,h*.2);c.quadraticCurveTo(w/2+a*.6,h*.2+b-26+q*8,w/2+a,h*.2+b+q*7);c.strokeStyle=q?'#2c6e4c':'#4c9c5a';c.lineWidth=q?11:7;c.lineCap='round';c.stroke()}}},
 penasco:{w:1100,h:900,k:.2,d(c,w,h){P(c,'#7d6f86',[[0,h],[14,h*.6],[52,h*.3],[92,6],[142,h*.24],[188,h*.5],[w,h]]);P(c,'#b0a0ae',[[92,6],[142,h*.24],[188,h*.5],[w,h],[128,h],[112,h*.46]]);P(c,'#5d5068',[[0,h],[14,h*.6],[52,h*.3],[62,h*.62],[50,h]]);RR(c,'#d8f2ff',-4,h-7,w+8,5,2)}},
 bote:{w:1000,h:520,k:.22,d(c,w,h){LN(c,'#8a5f48',4,[[w*.46,h*.7],[w*.46,4]]);P(c,'#fff6ee',[[w*.49,8],[w*.86,h*.62],[w*.49,h*.62]]);P(c,'#ff7259',[[w*.43,18],[w*.43,h*.62],[w*.2,h*.62]]);P(c,'#a8655a',[[w*.06,h*.68],[w*.94,h*.68],[w*.8,h],[w*.2,h]]);RR(c,'#d8f2ff',0,h-5,w,5,2)}},
 estaca:{w:120,h:420,k:.3,d(c,w,h){RR(c,'#fff6ee',w/2-6,4,12,h,3);RR(c,'#e0463f',w/2-6,18,12,18);RR(c,'#e0463f',w/2-6,56,12,18)}},
 fardo:{w:560,h:380,k:.3,d(c,w,h){E(c,'#d9a94a',w/2,h/2+4,w*.46,h*.48);E(c,'#f0cc72',w/2-6,h/2,w*.36,h*.38);E(c,'#d9a94a',w/2-6,h/2,w*.22,h*.24);E(c,'#f0cc72',w/2-6,h/2,w*.1,h*.12)}},
 torre:{w:1500,h:2300,k:.13,d(c,w,h){RR(c,'#c3b9d8',w*.4,h*.2,w*.2,h*.8);RR(c,'#a79cc4',w*.4,h*.2,w*.07,h*.8);P(c,'#e9e4f2',[[w*.2,h*.04],[w*.8,h*.04],[w*.68,h*.24],[w*.32,h*.24]]);P(c,'#33406b',[[w*.24,h*.07],[w*.76,h*.07],[w*.68,h*.19],[w*.32,h*.19]]);LN(c,'#8a8f9f',4,[[w/2,h*.04],[w/2,-6]]);RR(c,'#e9e4f2',0,h*.8,w,h*.2)},l(c,n,w,h){if(n<.2)return;P(c,'#a9e0ff',[[w*.24,h*.07],[w*.76,h*.07],[w*.68,h*.19],[w*.32,h*.19]]);E(c,'#ff3a4a',w/2,0,6);for(let x=10;x<w-20;x+=30)RR(c,'#ffd98a',x,h*.85,18,14)}}};
const DEF={
 auto1:carBack('#4d7dff',0),auto2:carBack('#e9e4f2',0),of1:carBack('#e8579a',1),of2:carBack('#ffc93d',1),
 micro:{w:720,h:820,d(c,w,h){RR(c,'#1c1830',24,h-40,50,40,8);RR(c,'#1c1830',w-74,h-40,50,40,8);RR(c,'#e9e4f2',6,6,w-12,h-26,18);RR(c,'#ff7259',6,h*.55,w-12,h*.25);RR(c,'#33406b',28,44,w-56,h*.34,10);RR(c,'#1c1830',60,14,w-120,22,4);c.fillStyle='#ffc93d';c.font='700 19px "Pixelify Sans",Arial';c.textAlign='center';c.fillText('CENTRO',w/2,32);RR(c,'#b3203a',20,h*.68,32,16,4);RR(c,'#b3203a',w-52,h*.68,32,16,4)},l(c,n,w,h){if(n>.15){lamp(c,36,h*.7,28,'rgba(255,50,70,.9)');lamp(c,w-36,h*.7,28,'rgba(255,50,70,.9)')}}},
 tractor:{w:640,h:640,d(c,w,h){RR(c,'#1c1830',6,h*.42,58,h*.58,16);RR(c,'#1c1830',w-64,h*.42,58,h*.58,16);RR(c,'#c23b30',56,h*.42,w-112,h*.36,10);RR(c,'#33406b',62,18,w-124,h*.4,8);RR(c,'#ffc93d',50,6,w-100,18,8);P(c,'#ffc93d',[[w/2,h*.48],[w/2+26,h*.68],[w/2-26,h*.68]])},l(c,n,w,h){if(n>.15)lamp(c,w/2,10,30,'rgba(255,160,40,.9)')}},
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
 s0:sign('Av. Curva Loca|1 km'),s1:sign('Observatorio|subida'),s2:sign('Valle Lechuga|animales sueltos'),s3:sign('Cuesta del Zorro|curvas cerradas'),s4:sign('Observatorio|ya queda poco'),s10:sign('Embalse|El Charco'),s11:sign('Camino de tierra|cabras'),s5:sign('Av. Curva Loca|curvas cerradas'),s6:sign('Ruta del Cóndor|centro'),s7:sign('Av. Paltas|oficina'),s8:sign('Barrio Bravo|suban las ventanas'),s9:sign('Aeropuerto|a la derecha'),
 ...FAUNA,...CALLE,
 moneda:{w:230,h:260,d(c,w,h){E(c,'#ffc93d',w/2,h/2,w*.42,h*.46);E(c,'#ffe98a',w*.42,h*.42,w*.24,h*.3);RR(c,'#b8791e',w*.44,h*.24,w*.13,h*.52)},l(c,n,w,h){E(c,'#ffc93d',w/2,h/2,w*.42,h*.46);E(c,'#ffe98a',w*.42,h*.42,w*.24,h*.3);RR(c,'#b8791e',w*.44,h*.24,w*.13,h*.52)}},
 cafe:{w:330,h:380,d(c,w,h){P(c,'#fff6ee',[[w*.14,h*.3],[w*.86,h*.3],[w*.74,h],[w*.26,h]]);P(c,'#ff7259',[[w*.18,h*.5],[w*.82,h*.5],[w*.77,h*.8],[w*.23,h*.8]]);RR(c,'#6b3b2a',w*.08,h*.18,w*.84,h*.16,4)},l(c,n,w,h){this.d(c,w,h)}},
 obs:{w:3400,h:2100,k:.12,d(c,w,h){c.save();dome(c,w*.55,h,h/70,1);c.restore()}},
 oficina:{w:2600,h:1500,k:.14,d(c,w,h){RR(c,'#7d6bb0',0,24,w,h);RR(c,'#5b4c8c',0,24,60,h);RR(c,'#1c1830',w*.24,36,w*.52,40,6);for(let i=0;i<6;i++)RR(c,'#ffd98a',24+i*56,96,38,44,3)},l(c,n,w){c.fillStyle='#fff';c.font='700 30px "Pixelify Sans",Arial';c.textAlign='center';c.fillText('OFICINA',w/2,67)}}
};

/* ---------- horneado a pixel ---------- */
const q5=v=>{v=v<0?0:v>255?255:v|0;return(v&248)|(v>>5)};
/* dibuja fn a 3x, cada pixel toma el color mas repetido de su celda; contorno de 1 px */
function hornear(w,h,s,ox,oy,fn,line='#1a1030',A=3){const c=document.createElement('canvas');c.width=w*A;c.height=h*A;const g=c.getContext('2d',{willReadFrequently:true});g.scale(s*A,s*A);g.translate(ox,oy);fn(g);
 const src=new Uint32Array(g.getImageData(0,0,w*A,h*A).data.buffer),o=document.createElement('canvas');o.width=w;o.height=h;const og=o.getContext('2d'),im=og.createImageData(w,h),d=new Uint32Array(im.data.buffer),W3=w*A,cl=[0,0,0,0,0,0,0,0,0];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let n=0;for(let j=0;j<A;j++)for(let i=0;i<A;i++){const p=src[(y*A+j)*W3+x*A+i];if(p>>>24>110)cl[n++]=p}
  if(n<A*A*.45)continue;let b=cl[0],bn=0;for(let i=0;i<n;i++){let m=0;for(let j=0;j<n;j++)if(cl[j]===cl[i])m++;if(m>bn){bn=m;b=cl[i]}}
  d[y*w+x]=(255<<24|q5(b>>16&255)<<16|q5(b>>8&255)<<8|q5(b&255))>>>0}
 if(line){const l=rgb(line),L=(255<<24|l[2]<<16|l[1]<<8|l[0])>>>0,k=d.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!k[i]&&((x&&k[i-1])||(x<w-1&&k[i+1])||(y&&k[i-w])||(y<h-1&&k[i+w])))d[i]=L}}
 og.putImageData(im,0,0);return o}
const horno={};let hornoN=0;
function pieza(key,mk){let c=horno[key];if(!c){if(++hornoN>900){for(const k in horno)if(k[0]==='m')delete horno[k];hornoN=0}c=horno[key]=mk()}return c}
