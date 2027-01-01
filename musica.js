/* Musica original, escrita nota por nota. Cada tema se sintetiza una vez a 32 kHz (como el chip de audio de SNES) y queda en loop.
   Notacion de melodia: nota.duracion en semicorcheas, "-" es silencio, "|" separa compases de 16. */
'use strict';
const VOL = 0.75,
  VER = ((document.currentScript || {}).src || '').match(/\?v=\d+|$/)[0];
const Musica = (() => {
  const N = { c: 0, 'c#': 1, d: 2, 'd#': 3, e: 4, f: 5, 'f#': 6, g: 7, 'g#': 8, a: 9, 'a#': 10, b: 11 };
  const midi = s => {
      const m = /^([a-g]#?)(\d)$/.exec(s);
      return N[m[1]] + 12 * (+m[2] + 1);
    },
    hz = m => 440 * 2 ** ((m - 69) / 12);
  const CH = { '': [0, 4, 7], m: [0, 3, 7], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], 7: [0, 4, 7, 10] };
  const acorde = s => {
    const m = /^([A-G]#?)(.*)$/.exec(s);
    return { r: N[m[1].toLowerCase()], t: CH[m[2]] };
  };
  const TEMAS = {
    intro: {
      n: 'Se abre el telón',
      bpm: 160,
      sw: 0.12,
      lead: 'bronce',
      dob: 'marimba',
      bajo: 'salta',
      acomp: 'corte',
      bat: 'carrera',
      ac: 'A# A# D# F Gm Cm F F7 A# Gm D# F A# D# F A#',
      mel: `f5.2 -.2 f5.1 -.1 a#5.2 d6.4 a#5.4|c6.2 a#5.2 g5.2 a#5.2 f5.6 -.2|g5.2 -.2 g5.1 -.1 a#5.2 d#6.4 g5.4|f5.2 a5.2 c6.2 a5.2 f5.4 -.4|d6.2 a#5.1 -.1 g5.2 d5.2 g5.4 a#5.4|c6.2 g5.1 -.1 d#5.2 g5.2 c6.6 -.2|a5.1 -.1 a5.1 -.1 c6.2 a5.2 f5.2 g5.2 a5.4|c6.2 d6.2 d#6.2 c6.2 f6.4 -.4|f6.6 d6.2 a#5.4 d6.4|g6.4 f6.2 d6.2 a#5.6 -.2|d#6.4 g6.2 d#6.2 a#5.4 g5.4|f6.2 d#6.2 c6.2 a5.2 c6.6 -.2|d6.3 d#6.1 f6.2 d6.2 a#5.4 f5.4|g5.2 a#5.2 d#6.2 g6.2 f6.4 d#6.4|c6.2 d6.2 d#6.2 f6.2 a5.4 c6.4|a#5.2 f5.2 d5.2 f5.2 a#5.4 -.4`,
    },
    crear: {
      n: 'Elige tu turno',
      bpm: 112,
      sw: 0.16,
      lead: 'marimba',
      dob: 'flauta',
      bajo: 'salta',
      acomp: 'corte',
      bat: 'suave',
      ac: 'C Am F G C Am Dm G F G Em Am Dm G C G7',
      mel: `g5.2 e5.2 c5.2 e5.2 g5.3 a5.1 g5.4|e5.2 c5.2 a4.2 c5.2 e5.6 -.2|f5.2 a5.2 c6.2 a5.2 f5.3 g5.1 a5.4|g5.2 d5.2 b4.2 d5.2 g5.6 -.2|g5.2 e5.2 c5.2 e5.2 g5.3 a5.1 c6.4|b5.2 a5.2 e5.2 c5.2 a5.6 -.2|f5.3 e5.1 d5.2 f5.2 a5.3 g5.1 f5.4|g5.2 a5.2 b5.2 d6.2 g5.4 -.4|a5.4 c6.2 a5.2 f5.4 a5.4|b5.4 d6.2 b5.2 g5.4 b5.4|g5.4 b5.2 g5.2 e5.4 g5.4|a5.3 g5.1 e5.2 c5.2 a4.8|d5.2 f5.2 a5.2 f5.2 d5.2 e5.2 f5.4|g5.2 f5.2 d5.2 b4.2 g4.4 b4.4|c5.2 e5.2 g5.2 c6.2 e6.3 d6.1 c6.4|b5.2 g5.2 d5.2 f5.2 g5.4 -.4`,
    },
    noche: {
      n: 'Auto de noche',
      bpm: 98,
      sw: 0,
      lead: 'flauta',
      bajo: 'largo',
      acomp: 'arpegio',
      pad: 1,
      bat: 'noche',
      ac: 'Am7 Am7 FM7 FM7 C G Dm7 Em Am7 Am7 FM7 FM7 C G FM7 Em',
      mel: `e5.6 d5.2 c5.4 a4.4|b4.4 c5.2 d5.2 e5.8|a5.6 g5.2 e5.4 c5.4|f5.4 e5.4 c5.8|g5.6 e5.2 c5.4 e5.4|d5.6 b4.2 g4.4 b4.4|f5.6 e5.2 d5.4 a4.4|b4.8 e5.4 g5.4|a5.6 b5.2 c6.4 a5.4|e5.4 g5.4 a5.8|c6.6 b5.2 a5.4 f5.4|e5.4 f5.4 a5.8|g5.6 a5.2 c6.4 g5.4|b5.6 a5.2 g5.4 d5.4|a5.6 g5.2 f5.4 e5.4|e5.8 b4.4 -.4`,
    },
    carga: {
      n: 'Cajas y hielo',
      bpm: 126,
      sw: 0,
      lead: 'marimba',
      dob: 'madera',
      bajo: 'tumba',
      acomp: 'corte',
      bat: 'selva',
      ac: 'Dm Dm Gm Dm Dm Dm A7 A7 A# C Dm Dm Gm A7 Dm A7',
      mel: `d5.1 -.1 d5.1 -.1 f5.2 d5.2 a5.2 -.2 f5.2 d5.2|a4.1 -.1 a4.1 -.1 d5.2 a4.2 f5.2 -.2 d5.4|g5.1 -.1 g5.1 -.1 a#5.2 g5.2 d5.2 -.2 g5.4|f5.2 e5.2 d5.2 a4.2 d5.4 -.4|d5.1 -.1 d5.1 -.1 f5.2 a5.2 d6.2 -.2 a5.2 f5.2|d5.2 f5.2 a5.2 f5.2 d5.2 -.2 d5.4|c#5.1 -.1 c#5.1 -.1 e5.2 g5.2 a5.2 -.2 g5.2 e5.2|a5.2 g5.2 e5.2 c#5.2 a4.4 -.4|a#5.4 f5.2 d5.2 a#4.2 d5.2 f5.4|c6.4 g5.2 e5.2 c5.2 e5.2 g5.4|a5.4 f5.2 d5.2 a4.2 d5.2 f5.4|a5.2 g#5.2 a5.2 f5.2 d5.8|g5.2 a#5.2 d6.2 a#5.2 g5.4 d5.4|e5.2 g5.2 a5.2 g5.2 e5.4 c#5.4|d5.2 f5.2 a5.2 f5.2 d5.4 -.4|c#5.2 e5.2 a5.2 e5.2 a4.4 -.4`,
    },
    ciudad: {
      n: 'Circuito ciudad',
      bpm: 150,
      sw: 0.1,
      lead: 'bronce',
      bajo: 'octava',
      acomp: 'corte',
      bat: 'carrera',
      ac: 'G G C D G Em C D C D Bm Em C D G D7',
      mel: `d5.2 g5.2 b5.2 g5.2 d6.3 b5.1 g5.4|b5.2 a5.2 g5.2 d5.2 g5.6 -.2|e5.2 g5.2 c6.2 g5.2 e6.3 d6.1 c6.4|d6.2 c6.2 a5.2 f#5.2 d5.6 -.2|d5.2 g5.2 b5.2 d6.2 g6.4 d6.4|e6.3 d6.1 b5.2 g5.2 e5.6 -.2|c6.2 e6.2 d6.2 c6.2 g5.4 e5.4|f#5.2 a5.2 d6.2 a5.2 d6.4 -.4|e6.6 d6.2 c6.4 g5.4|d6.6 c6.2 a5.4 f#5.4|d6.6 b5.2 f#5.4 b5.4|g5.2 a5.2 b5.2 g5.2 e5.8|c6.3 b5.1 c6.2 e6.2 g5.8|d6.3 c#6.1 d6.2 f#6.2 a5.8|g5.2 b5.2 d6.2 g6.2 b5.2 d6.2 g5.4|a5.2 f#5.2 d5.2 a5.2 d6.4 -.4`,
    },
    campo: {
      n: 'Camino de caballos',
      bpm: 138,
      sw: 0.2,
      lead: 'silbido',
      dob: 'pua',
      bajo: 'salta',
      acomp: 'rasgueo',
      bat: 'campo',
      ac: 'F F A# F F Dm G C7 A# F C F A# Dm C7 F',
      mel: `c5.2 f5.2 a5.2 f5.2 c6.4 a5.4|a5.2 g5.2 f5.2 g5.2 a5.6 -.2|d5.2 f5.2 a#5.2 f5.2 d6.4 a#5.4|c6.2 a5.2 g5.2 f5.2 c5.6 -.2|c5.2 f5.2 a5.2 c6.2 f6.4 c6.4|d6.2 c6.2 a5.2 f5.2 d5.6 -.2|g5.2 b5.2 d6.2 b5.2 g5.4 d5.4|e5.2 g5.2 c6.2 g5.2 c6.6 -.2|d6.6 c6.2 a#5.4 f5.4|c6.6 a#5.2 a5.4 f5.4|g5.4 a5.2 a#5.2 c6.4 e5.4|f5.2 g5.2 a5.2 c6.2 a5.8|a#5.3 a5.1 a#5.2 d6.2 f6.4 d6.4|d6.3 a5.1 f5.2 a5.2 d5.8|e5.2 g5.2 c6.2 g5.2 e6.4 c6.4|f5.4 a5.2 g5.2 f5.4 -.4`,
    },
    montana: {
      n: 'Cumbre al amanecer',
      bpm: 156,
      sw: 0,
      lead: 'bronce',
      dob: 'flauta',
      bajo: 'octava',
      acomp: 'arpegio',
      pad: 1,
      bat: 'epica',
      ac: 'Em C D Em Em C G D C D Em G C D B7 B7',
      mel: `e5.4 g5.2 b5.2 e6.6 d6.2|c6.4 g5.4 e5.4 g5.4|d6.4 a5.2 f#5.2 a5.6 d5.2|e5.2 f#5.2 g5.2 a5.2 b5.8|e6.4 b5.2 g5.2 e5.4 b5.4|c6.4 e6.4 g6.6 e6.2|d6.4 b5.4 g5.4 b5.4|a5.2 b5.2 a5.2 f#5.2 d5.8|e6.6 d6.2 c6.4 e6.4|f#6.6 e6.2 d6.4 a5.4|g6.6 f#6.2 e6.4 b5.4|d6.4 b5.2 g5.2 d5.8|c6.2 d6.2 e6.2 g6.2 e6.8|d6.2 e6.2 f#6.2 a6.2 f#6.8|b5.4 d#6.4 f#6.4 d#6.4|b5.6 a5.2 f#5.4 b5.4`,
    },
    turno: {
      n: 'Mesa de ayuda',
      bpm: 132,
      sw: 0.14,
      lead: 'marimba',
      dob: 'flauta',
      bajo: 'salta',
      acomp: 'corte',
      bat: 'campo',
      ac: 'G Em C D G Em C D C D Bm Em Am D G D7',
      mel: `d5.2 g5.1 -.1 g5.2 b5.2 a5.2 g5.2 e5.4|g5.2 e5.1 -.1 e5.2 g5.2 b5.4 -.4|c6.2 b5.2 g5.2 e5.2 c5.2 e5.2 g5.4|a5.2 f#5.2 d5.2 f#5.2 a5.4 -.4|d5.2 g5.1 -.1 g5.2 b5.2 d6.2 b5.2 g5.4|e6.2 d6.2 b5.2 g5.2 e5.4 -.4|c5.2 e5.2 g5.2 c6.2 b5.2 g5.2 e5.4|f#5.2 a5.2 c6.2 a5.2 d5.4 -.4|e6.4 c6.2 g5.2 e5.2 g5.2 c6.4|d6.4 a5.2 f#5.2 d5.2 f#5.2 a5.4|d6.2 b5.2 f#5.2 b5.2 d6.4 b5.4|g5.2 b5.2 e6.2 b5.2 g5.4 -.4|c6.2 a5.2 e5.2 a5.2 c6.2 e6.2 a5.4|f#5.2 a5.2 d6.2 c6.2 a5.2 f#5.2 d5.4|g5.2 b5.2 d6.2 b5.2 g5.2 d5.2 g5.4|a5.2 c6.2 a5.2 f#5.2 d5.4 -.4`,
    },
    llegada: {
      n: 'Llegamos',
      bpm: 120,
      sw: 0,
      una: 1,
      lead: 'bronce',
      dob: 'marimba',
      bajo: 'largo',
      acomp: 'corte',
      pad: 1,
      bat: 'nada',
      ac: 'C F G C',
      mel: `g5.2 g5.1 g5.1 c6.4 e6.4 g6.4|a6.4 f6.2 a6.2 c6.4 f6.4|g6.2 f6.2 d6.2 b5.2 d6.4 g6.4|c6.2 e6.2 g6.2 e6.2 c6.8`,
    },
  };
  /* patrones de bateria: 16 pasos; K bombo, S caja, H platillo, C conga grave, c conga aguda, W madera, M maraca */
  const BAT = {
    nada: [],
    suave: ['K.......K.....K.', '....W.......W..W', 'M.MmM.MmM.MmM.Mm'],
    noche: ['K.........K.....', '........S.......', 'H...H...H...H..h'],
    selva: ['K.....K...K.....', '..c..c..C..c..CC', 'M.mmM.mmM.mmM.mm', '....W.....W.W...'],
    carrera: ['K...K..KK...K...', '....S.......S..s', 'H.h.H.h.H.h.H.hh', '......c.......cC'],
    campo: ['K.......K.......', '....S.......S...', 'M.mmM.mmM.mmM.mm', 'W.....W...W.....'],
    epica: ['K..K..K.K..K..K.', '....S.......S.ss', 'HhhhHhhhHhhhHhhh', 'C.......C.....CC'],
  };
  function notas(t) {
    const out = [];
    t.mel.split('|').forEach((b, i) => {
      let p = 0;
      for (const w of b.trim().split(/\s+/)) {
        const [n, l] = w.split('.');
        if (n !== '-') out.push({ b: i, p, l: +l, m: midi(n) });
        p += +l;
      }
      if (p !== 16) throw Error(t.n + ' compas ' + (i + 1) + ': ' + p);
    });
    return out;
  }
  async function sintetiza(id) {
    const t = TEMAS[id],
      SR = 32000,
      st = 15 / t.bpm,
      acs = t.ac.split(' ').map(acorde),
      L = acs.length * 16 * st,
      C = new (window.OfflineAudioContext || webkitOfflineAudioContext)(2, Math.ceil((L + 2.2) * SR), SR);
    const bus = C.createGain(),
      eco = C.createDelay(1),
      fb = C.createGain(),
      lp = C.createBiquadFilter(),
      env = C.createGain();
    bus.gain.value = 0.8;
    eco.delayTime.value = st * 3;
    fb.gain.value = 0.34;
    lp.type = 'lowpass';
    lp.frequency.value = 2600;
    env.gain.value = 1;
    bus.connect(C.destination);
    env.connect(eco);
    eco.connect(lp);
    lp.connect(fb);
    fb.connect(eco);
    lp.connect(bus);
    const nb = C.createBuffer(1, SR, SR),
      nd = nb.getChannelData(0);
    let sd = 9;
    for (let i = 0; i < SR; i++) {
      sd = (sd * 16807) % 2147483647;
      nd[i] = sd / 1073741823 - 1;
    }
    const at = (b, p) => (b * 16 + p + (p % 4 === 2 ? t.sw * 2 : p % 2 ? t.sw : 0)) * st + 0.004;
    const canal = (pan, vol, wet) => {
      const g = C.createGain();
      g.gain.value = vol;
      let o = g;
      if (C.createStereoPanner) {
        o = C.createStereoPanner();
        o.pan.value = pan;
        g.connect(o);
      }
      o.connect(bus);
      if (wet) {
        const w = C.createGain();
        w.gain.value = wet;
        o.connect(w);
        w.connect(env);
      }
      return g;
    };
    const onda = r => C.createPeriodicWave(new Float32Array(r.length), new Float32Array(r)),
      W = {
        marim: onda([0, 1, 0, 0.02, 0.32, 0, 0, 0, 0, 0.08]),
        pulso: onda([0, 1, 0.5, 0.42, 0.05, 0.2, 0.18, 0.05, 0.08, 0.1]),
        org: onda([0, 1, 0.5, 0.3, 0.25, 0, 0.12, 0, 0.1]),
        flau: onda([0, 1, 0.18, 0.1, 0.03]),
        bron: onda([0, 1, 0.8, 0.65, 0.5, 0.36, 0.26, 0.18, 0.12, 0.08]),
      };
    const tono = (ch, m, s, d, w, a, dec, sus, rel, v, o = {}) => {
      const q = C.createOscillator(),
        g = C.createGain(),
        f = hz(m);
      typeof w === 'string' ? (q.type = w) : q.setPeriodicWave(w);
      q.frequency.setValueAtTime(f * (o.sc || 1), s);
      if (o.sc) q.frequency.exponentialRampToValueAtTime(f, s + 0.05);
      if (o.dt) q.detune.value = o.dt;
      if (o.vib && d > 0.22) {
        const l = C.createOscillator(),
          lg = C.createGain();
        l.frequency.value = 5.6;
        lg.gain.setValueAtTime(0, s + 0.16);
        lg.gain.linearRampToValueAtTime(f * o.vib, s + 0.32);
        l.connect(lg);
        lg.connect(q.frequency);
        l.start(s);
        l.stop(s + d + rel);
      }
      g.gain.setValueAtTime(0, s);
      g.gain.linearRampToValueAtTime(v, s + a);
      g.gain.setTargetAtTime(v * sus, s + a, dec);
      g.gain.setTargetAtTime(0, s + Math.max(d, a), rel / 4);
      let e = q;
      if (o.lp) {
        const z = C.createBiquadFilter();
        z.type = 'lowpass';
        z.frequency.setValueAtTime(o.lp, s);
        if (o.lp2) z.frequency.setTargetAtTime(o.lp2, s, o.lt || 0.08);
        z.Q.value = o.q || 1;
        q.connect(z);
        e = z;
      }
      e.connect(g);
      g.connect(ch);
      q.start(s);
      q.stop(s + d + rel + 0.05);
    };
    const INS = {
      marimba: (c, m, s, d, v) => tono(c, m, s, 0.05, W.marim, 0.003, 0.11, 0, 0.7, v * 1.15),
      madera: (c, m, s, d, v) => tono(c, m + 12, s, 0.03, W.marim, 0.002, 0.04, 0, 0.2, v * 0.5),
      flauta: (c, m, s, d, v) => tono(c, m, s, d * 0.92, W.flau, 0.045, 0.3, 0.8, 0.16, v * 0.8, { vib: 0.007 }),
      silbido: (c, m, s, d, v) => tono(c, m + 12, s, d * 0.85, 'sine', 0.025, 0.2, 0.8, 0.12, v * 0.62, { vib: 0.009, sc: 0.94 }),
      bronce: (c, m, s, d, v) => {
        tono(c, m, s, d * 0.88, W.bron, 0.018, 0.14, 0.62, 0.1, v * 0.46, { vib: 0.006, lp: 3400, lp2: 1900, sc: 0.985 });
        tono(c, m - 12, s, d * 0.88, W.pulso, 0.02, 0.14, 0.5, 0.1, v * 0.17, { dt: 6 });
      },
      pua: (c, m, s, d, v) => tono(c, m - 12, s, 0.04, W.pulso, 0.002, 0.09, 0, 0.4, v * 0.5, { lp: 4200, lp2: 900 }),
    };
    const lead = canal(0.08, 0.34, 0.3),
      dob = canal(-0.35, 0.15, 0.25),
      bajo = canal(0, 0.5, 0),
      ac = canal(-0.28, 0.13, 0.18),
      pad = canal(0.25, 0.075, 0.35),
      bat = canal(0.05, 0.5, 0.05);
    for (const n of notas(t)) {
      const s = at(n.b, n.p),
        d = n.l * st;
      INS[t.lead](lead, n.m, s, d, 1);
      if (t.dob && (n.b > 7 || t.una)) INS[t.dob](dob, n.m - (t.dob === 'flauta' ? 12 : 0), s, d, 1);
    }
    acs.forEach((a, b) => {
      const r = 36 + (a.r > 7 ? a.r - 12 : a.r),
        B = (p, m, l, v = 1) => {
          tono(bajo, m, at(b, p), l * st * 0.85, W.org, 0.004, 0.13, 0.35, 0.08, v * 0.62, { lp: 1500, lp2: 420, lt: 0.06 });
          tono(bajo, m, at(b, p), l * st * 0.85, 'triangle', 0.004, 0.2, 0.6, 0.08, v * 0.4);
        },
        q = r + 7;
      if (t.bajo === 'octava') [0, 2, 4, 6, 8, 10, 12, 14].forEach((p, i) => B(p, i === 6 ? q : r + (i % 2 ? 12 : 0), 2, i % 2 ? 0.75 : 1));
      else if (t.bajo === 'salta') {
        B(0, r, 3);
        B(4, q, 2, 0.8);
        B(8, r + 12, 3, 0.9);
        B(12, q, 2, 0.8);
        B(14, r + a.t[1], 2, 0.7);
      } else if (t.bajo === 'tumba') {
        B(0, r, 3);
        B(3, r, 2, 0.7);
        B(6, q, 3, 0.9);
        B(10, r + 12, 2, 0.8);
        B(12, q, 3);
      } else {
        B(0, r, 7);
        B(8, q, 3, 0.8);
        B(12, r + 12, 4, 0.7);
      }
      const vo = a.t
        .map(i => {
          let m = 60 + a.r + i;
          while (m > 71) m -= 12;
          return m;
        })
        .sort((x, y) => x - y);
      if (t.acomp === 'corte') for (const p of [2, 6, 10, 14]) vo.forEach(m => tono(ac, m, at(b, p), st * 0.9, W.org, 0.004, 0.08, 0.4, 0.06, 0.75));
      if (t.acomp === 'rasgueo')
        for (const p of [2, 6, 10, 11, 14])
          vo.forEach((m, i) => tono(ac, m, at(b, p) + i * 0.011, 0.05, W.pulso, 0.002, 0.08, 0, 0.3, p === 11 ? 0.5 : 0.9, { lp: 4000, lp2: 1000 }));
      if (t.acomp === 'arpegio')
        for (let p = 0; p < 16; p += 2) {
          const i = [0, 1, 2, 3, 2, 1, 2, 3][p / 2],
            m = vo[i % vo.length] + 12 * (i >= vo.length ? 1 : 0) + 12;
          tono(ac, m, at(b, p), 0.05, W.marim, 0.003, 0.16, 0, 0.6, 1.3);
        }
      if (t.pad)
        vo.forEach((m, i) => [-7, 7].forEach(dt => tono(pad, m, at(b, 0), 15 * st, 'sawtooth', 0.25, 0.5, 0.8, 0.5, 0.55, { dt, lp: 1300 })));
      const ult = b % 8 === 7;
      (BAT[t.bat] || []).forEach(pt =>
        [...pt].forEach((x, p) => {
          if (x !== '.') golpe(x, at(b, p), 1);
        }),
      );
      if (ult && t.bat !== 'nada' && t.bat !== 'noche')
        [12, 13, 14, 15].forEach((p, i) => golpe(i % 2 ? 'c' : t.bat === 'selva' ? 'C' : 's', at(b, p), 0.9));
    });
    function golpe(x, s, v) {
      const ru = (fr, d, vv, ty = 'highpass') => {
          const n = C.createBufferSource(),
            f = C.createBiquadFilter(),
            g = C.createGain();
          n.buffer = nb;
          f.type = ty;
          f.frequency.value = fr;
          g.gain.setValueAtTime(vv * v, s);
          g.gain.exponentialRampToValueAtTime(0.001, s + d);
          n.connect(f);
          f.connect(g);
          g.connect(bat);
          n.start(s, (s * 7.3) % 0.6, d + 0.02);
        },
        go = (a, b, d, vv, w = 'sine') => {
          const o = C.createOscillator(),
            g = C.createGain();
          o.type = w;
          o.frequency.setValueAtTime(a, s);
          o.frequency.exponentialRampToValueAtTime(b, s + d * 0.6);
          g.gain.setValueAtTime(vv * v, s);
          g.gain.exponentialRampToValueAtTime(0.001, s + d);
          o.connect(g);
          g.connect(bat);
          o.start(s);
          o.stop(s + d + 0.02);
        };
      if (x === 'K') {
        go(150, 46, 0.2, 0.8);
        ru(3000, 0.012, 0.2);
      }
      if (x === 'S' || x === 's') {
        const k = x === 'S' ? 1 : 0.45;
        ru(1500, 0.14, 0.38 * k);
        go(240, 150, 0.09, 0.35 * k, 'triangle');
      }
      if (x === 'H' || x === 'h') ru(8500, x === 'H' ? 0.05 : 0.03, x === 'H' ? 0.16 : 0.08);
      if (x === 'M' || x === 'm') ru(6000, 0.035, x === 'M' ? 0.17 : 0.08);
      if (x === 'C') go(210, 140, 0.2, 0.42);
      if (x === 'c') go(340, 250, 0.13, 0.34);
      if (x === 'W') go(980, 900, 0.05, 0.24, 'triangle');
    }
    const R = await C.startRendering(),
      fin = t.una ? R.length : Math.round(L * SR),
      ch = [0, 1].map(i => R.getChannelData(i));
    let mx = 0.01;
    if (!t.una)
      for (const c of ch) for (let i = fin; i < R.length; i++) c[i - fin] += c[i]; /* la cola del eco vuelve al inicio: el loop no se corta */
    for (const c of ch) for (let i = 0; i < fin; i++) mx = Math.max(mx, Math.abs(c[i]));
    const O = C.createBuffer(2, fin, SR);
    ch.forEach((c, i) => {
      const d = O.getChannelData(i);
      for (let j = 0; j < fin; j++) d[j] = (c[j] * 0.8) / mx;
    });
    return O;
  }
  let ctx,
    vol,
    act = null,
    quiere = null;
  const lista = new Map();
  /* cada tema viene ya grabado en musica/ (mismo sintetizador): armarlo en el telefono tardaba varios segundos en silencio. Si el archivo no llega, se sintetiza aqui.
   El archivo trae .2 s de mas a cada lado y se repite por dentro, asi el relleno del mp3 no corta el loop */
  const MAR = 0.2,
    crudos = new Map(),
    dura = id => (TEMAS[id].ac.split(' ').length * 240) / TEMAS[id].bpm;
  const baja = id => {
    let p = crudos.get(id);
    if (!p) {
      p = fetch('musica/' + id + '.mp3' + VER).then(r => {
        if (!r.ok) throw r.status;
        return r.arrayBuffer();
      });
      crudos.set(id, p);
      p.catch(() => crudos.delete(id));
    }
    return p;
  };
  const archivo = async id => {
    const d = (await baja(id)).slice(0),
      b = await new Promise((s, n) => {
        const p = ctx.decodeAudioData(d, s, n);
        p && p.catch && p.catch(n);
      });
    if (!TEMAS[id].una) b.vuelta = [MAR, MAR + dura(id)];
    return b;
  };
  const pide = id => {
    if (!ctx) return baja(id).catch(() => {});
    let p = lista.get(id);
    if (p) lista.delete(id);
    else
      p = archivo(id)
        .catch(() => sintetiza(id))
        .catch(e => {
          console.warn('musica', e);
          return null;
        });
    lista.set(id, p);
    if (lista.size > 4) lista.delete(lista.keys().next().value);
    return p;
  };
  return {
    TEMAS,
    notas,
    acorde,
    sintetiza,
    pide,
    archivo,
    dura,
    inicia(c) {
      if (ctx) return;
      ctx = c;
      vol = c.createGain();
      vol.gain.value = VOL;
      vol.connect(c.destination);
      if (quiere) {
        const q = quiere;
        quiere = null;
        this.toca(q);
      }
    },
    async toca(id) {
      if (quiere === id) return;
      quiere = id;
      if (!ctx) return;
      const b = await pide(id);
      if (!b) {
        lista.delete(id);
        if (quiere === id) quiere = null;
        return;
      }
      if (quiere !== id) return;
      const t = ctx.currentTime;
      if (act) {
        act.g.gain.setTargetAtTime(0, t, 0.14);
        act.s.stop(t + 0.9);
      }
      const s = ctx.createBufferSource(),
        g = ctx.createGain();
      s.buffer = b;
      s.loop = !TEMAS[id].una;
      if (b.vuelta) {
        s.loopStart = b.vuelta[0];
        s.loopEnd = b.vuelta[1];
      }
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(1, t + (TEMAS[id].una ? 0.02 : 0.25));
      s.connect(g);
      g.connect(vol);
      s.start(0, b.vuelta ? b.vuelta[0] : 0);
      act = { s, g };
    },
    ritmo(r) {
      if (act) act.s.playbackRate.setTargetAtTime(r, ctx.currentTime, 0.2);
    },
    volumen(v) {
      if (ctx) vol.gain.setTargetAtTime(v, ctx.currentTime, 0.05);
    },
  };
})();
