/* Suelo de la pista en la tarjeta grafica: la misma cuenta que suelo() en pista.js, hecha por pixel en un shader.
   Si el telefono no tiene WebGL2, o si ahi resulta mas lento, queda la version de siempre. */
'use strict';
const GPU = (() => {
  const VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
  /* fila: 0=(U inicial, paso, distancia absoluta, niebla)  1=(tipo antes, tipo despues, borde, marcas)  2=(ancho de luz, fuerza, lado del atajo) */
  const FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform sampler2D fila,lut;uniform vec4 t;uniform float pX,mojado;uniform int nL;uniform vec4 Lp[16],Lc[16];uniform vec2 Ls[16];out vec4 o;
const float B[16]=float[16](.5,8.5,2.5,10.5,12.5,4.5,14.5,6.5,3.5,11.5,1.5,9.5,15.5,7.5,13.5,5.5);
int azar(int a,int b){uint h=uint(a)*374761393u+uint(b)*668265263u;h=(h^(h>>13))*1274126177u;return int(h>>16);}
int fl(float a){return int(floor(a));}
void main(){int x=int(gl_FragCoord.x),y=int(t.y)-1-int(gl_FragCoord.y);
 vec4 a=texelFetch(fila,ivec2(0,y),0),b=texelFetch(fila,ivec2(1,y),0),d=texelFetch(fila,ivec2(2,y),0);
 float by=B[(y&3)*4+(x&3)]/16.,U=a.x+a.y*float(x),V=a.z,u=U/1100.,au=abs(u);
 int k=int(by*24.-12.>=b.z?b.y:b.x),fg=int(b.w),c;bool fin=(fg&1)!=0,lomo=(fg&2)!=0,paso=(fg&4)!=0;
 int v4=fl(V/400.)&1,v3=fl(V/300.)&1,v2=fl(V/200.)&1,q=azar(fl(U/60.),fl(V/60.));bool gap=mod(V,1200.)<640.;
 float us=u*d.z;if(us>1.&&us<1.7)c=us<1.04||us>1.66?13:(us>1.2&&us<1.28)||(us>1.44&&us<1.52)?34:32+((fl(U/330.)&1)^v4);
 else if(k==6&&au<1.12){int r=fin?q&127:99;c=au>1.?14+v2:((au>.24&&au<.4)||(au>.62&&au<.74))?34:r<5?31:r<9?34:32+((fl(U/330.)&1)^v4);}
 else if(au<1.){if(lomo)c=(fl((U+V*.6)/170.)&1)!=0?4:23;else if(paso&&(fl(U/150.)&1)!=0)c=3;else if(au<.018&&gap)c=4;else if(au>.915&&au<.945)c=3;
  else{c=(k==2||k==3||k==5?21:k==4?24:0)+((fl(U/366.)&1)^v4);if(fin){int r=q&127;if(r<3)c=2;else if(k==4&&r>125)c=23;}}}
 else if(au<1.12)c=k==0||k==2||k==5?5+v2:12+v2;
 else if(k==0)c=7+((fl(U/300.)&1)^v3);
 else if(k==1){if(au>3.4)c=19+(fl(U/260.)&1);else{c=9+((fl(U/420.)&1)^v4);if(fin){int r=q&127;if(r==0)c=11;else if(r<14)c=19-c+(c==9?1:0);}}}
 else if(k==4){c=26+((fl(U/340.)&1)^v3);if(fin&&(q&63)<4)c=13;}
 else if(k==5&&u>1.8){int f=fl(V/170.),g=azar(fl(U/240.),f+int(t.z))&31;c=u<1.9?3:g==0?30:28+((f+fl(U/900.))&1);}
 else if(k==5&&u>0.)c=31;
 else if(k==2&&u>1.75)c=17+(((y>>1)+(x>>3))&1);
 else{c=14+((fl(U/380.)&1)^v4);if(fin){int r=q&63;if(r<3)c=16;else if(r<9)c=29-c;}}
 int li=int(a.w)+(fract(a.w)>by?1:0);
 if(d.x>0.){float w=abs(float(x)-pX)/d.x;if(w<1.25)li+=int(t.w)*min(3,int(min(3.,(1.25-w)*3.2*d.y)+by));}
 vec3 r=texelFetch(lut,ivec2(c,li),0).rgb;
 if(nL>0||mojado>0.){vec3 alb=texelFetch(lut,ivec2(c,int(t.w)*3),0).rgb,su=vec3(0);float lim=1.-.75*a.w/t.w,pz=0.;
  /* charcos: manchas del asfalto que devuelven el cielo y las luces */
  if(mojado>0.){float e=sin(U*.0061+sin(V*.0013)*2.)+sin(V*.0031+U*.0017)+.5*sin(V*.009-U*.004);pz=au<1.1&&e+by*.35>1.05?1.:.28;r*=1.-.26*mojado;if(pz>.5)r+=vec3(.07,.07,.15)*mojado*lim;}
  for(int i=0;i<nL;i++){vec2 q=(vec2(U,V)-Lp[i].xy)/Lp[i].z;q.y*=.42;float k=max(0.,1.-dot(q,q));k=floor(k*k*5.+by)/5.;su+=Lc[i].rgb*k;
   if(mojado>0.&&Lp[i].w>0.){float dy=(float(y)-Ls[i].y)/(t.y*.3);if(dy>0.&&dy<1.){float an=2.+Ls[i].x*(1.+dy),dx=abs(float(x)-Lc[i].w+float((azar(y>>1,int(t.z))&3)-1)*an*.16)/an;r+=Lc[i].rgb*floor(max(0.,1.-dx)*(1.-dy)*4.+by)/4.*pz*mojado*Lp[i].w;}}}
  r+=alb*su*lim;}
 o=vec4(r,1);}`;
  let cv,
    g,
    P = {},
    hT,
    lT,
    ok = null,
    alto = 0;
  function arma() {
    cv = document.createElement('canvas');
    g = cv.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance',
    });
    if (!g) return false;
    cv.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      ok = false;
    });
    const p = g.createProgram();
    for (const [t, s] of [
      [g.VERTEX_SHADER, VS],
      [g.FRAGMENT_SHADER, FS],
    ]) {
      const h = g.createShader(t);
      g.shaderSource(h, s);
      g.compileShader(h);
      if (!g.getShaderParameter(h, g.COMPILE_STATUS)) {
        console.warn('suelo', g.getShaderInfoLog(h));
        return false;
      }
      g.attachShader(p, h);
    }
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) return false;
    g.useProgram(p);
    for (const n of ['fila', 'lut', 't', 'pX', 'mojado', 'nL', 'Lp', 'Lc', 'Ls']) P[n] = g.getUniformLocation(p, n);
    const tx = i => {
      const t = g.createTexture();
      g.activeTexture(g.TEXTURE0 + i);
      g.bindTexture(g.TEXTURE_2D, t);
      for (const q of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, q, g.NEAREST);
      for (const q of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, q, g.CLAMP_TO_EDGE);
      return t;
    };
    hT = tx(0);
    lT = tx(1);
    g.uniform1i(P.fila, 0);
    g.uniform1i(P.lut, 1);
    g.bindVertexArray(g.createVertexArray());
    return true;
  }
  const A = new Float32Array(64),
    C = new Float32Array(64),
    E2 = new Float32Array(32);
  return {
    hay() {
      if (ok === null)
        try {
          ok = arma();
        } catch (e) {
          ok = false;
        }
      return ok;
    },
    /* F: 12 numeros por fila; lut nueva solo cuando cambia la luz del dia */
    dibuja(F, w, h, y0, lut, nc, nl, nueva, nf, agua, pX, L = [], moj = 0) {
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      g.viewport(0, 0, w, h);
      g.activeTexture(g.TEXTURE0);
      if (alto !== h) {
        alto = h;
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, 3, h, 0, g.RGBA, g.FLOAT, F);
      } else g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, 3, h, g.RGBA, g.FLOAT, F);
      if (nueva) {
        g.activeTexture(g.TEXTURE1);
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, nc, nl, 0, g.RGBA, g.UNSIGNED_BYTE, lut);
      }
      g.uniform4f(P.t, w, h, agua, nf);
      g.uniform1f(P.pX, pX);
      L.forEach((l, i) => {
        A.set([l.u, l.v, l.r, l.s], i * 4);
        C.set([...l.c, l.x], i * 4);
        E2.set([l.an, l.y], i * 2);
      });
      g.uniform1i(P.nL, L.length);
      g.uniform1f(P.mojado, moj);
      if (L.length) {
        g.uniform4fv(P.Lp, A);
        g.uniform4fv(P.Lc, C);
        g.uniform2fv(P.Ls, E2);
      }
      g.enable(g.SCISSOR_TEST);
      g.scissor(0, 0, w, h - y0);
      g.drawArrays(g.TRIANGLES, 0, 3);
      return cv;
    },
  };
})();
