/* Gita Shorts Studio — built-in music, made in code on the visitor's own device.
   No recordings are used, so there is nothing to license. Ragas are traditional scales;
   every tune is generated here (seeded, so the same shloka gives the same tune).
   window.GitaMusic.render(styleId, seconds, seed, {bells}) -> Promise<AudioBuffer> */
(function () {
  "use strict";
  const SEMI = (n) => Math.pow(2, n / 12);

  function rng(seed) {                                  // mulberry32
    let a = (seed >>> 0) || 1;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0; let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  const pick = (rnd, arr) => arr[Math.floor(rnd() * arr.length)];

  // Semitones from Sa: S0 r1 R2 g3 G4 m5 M6 P7 d8 D9 n10 N11
  const RAGAS = {
    mayamalavagowla: { te: "మాయామాళవగౌళ", en: "Mayamalavagowla", up: [0, 1, 4, 5, 7, 8, 11], rest: [0, 7, 4] },
    chakravakam: { te: "చక్రవాకం", en: "Chakravakam", up: [0, 1, 4, 5, 7, 9, 10], rest: [0, 5, 7] },
    todi: { te: "తోడి", en: "Todi", up: [0, 1, 3, 5, 7, 8, 10], rest: [0, 5, 7] },
    mohanam: { te: "మోహనం", en: "Mohanam", up: [0, 2, 4, 7, 9], rest: [0, 4, 7] },
    hindolam: { te: "హిందోళం", en: "Hindolam", up: [0, 3, 5, 8, 10], rest: [0, 5], first: "M" },
    hamsadhwani: { te: "హంసధ్వని", en: "Hamsadhwani", up: [0, 2, 4, 7, 11], rest: [0, 7, 4] },
    shuddhasaveri: { te: "శుద్ధ సావేరి", en: "Shuddha Saveri", up: [0, 2, 5, 7, 9], rest: [0, 7, 5] },
    kalyani: { te: "కళ్యాణి", en: "Kalyani", up: [0, 2, 4, 6, 7, 9, 11], rest: [0, 4, 7] },
    shivaranjani: { te: "శివరంజని", en: "Shivaranjani", up: [0, 2, 3, 7, 9], rest: [0, 7, 3] },
    desh: { te: "దేశ్", en: "Desh", up: [0, 2, 5, 7, 11], down: [0, 2, 4, 5, 7, 9, 10], rest: [0, 7, 2] },
    revati: { te: "రేవతి", en: "Revati", up: [0, 1, 5, 7, 10], rest: [0, 7, 5] },
    madhyamavati: { te: "మధ్యమావతి", en: "Madhyamavati", up: [0, 2, 5, 7, 10], rest: [0, 7, 2] },
  };
  const INST = {
    flute: { te: "వేణువు", en: "Flute" }, veena: { te: "వీణ", en: "Veena" }, tanpura: { te: "తంబుర", en: "Tanpura" },
    om: { te: "ఓంకారం", en: "Om" }, temple: { te: "శంఖం & గంటలు", en: "Conch & bells" }, drum: { te: "మృదంగం", en: "Mridangam" },
  };

  const C = 138.59, D = 146.83, E = 164.81, G = 196.0;
  // inst: melody instrument; bpm; dens: how busy the melody is (0..1); layer flags
  const STYLES = [
    { id: "tanpura", e: "🎵", te: "తంబుర C#", en: "Tanpura C#", sa: C, inst: "tanpura", tan: 1 },
    { id: "tanpura_d", e: "🎵", te: "తంబుర D", en: "Tanpura D", sa: D, inst: "tanpura", tan: 1 },
    { id: "tanpura_e", e: "🎵", te: "తంబుర E", en: "Tanpura E", sa: E, inst: "tanpura", tan: 1 },
    { id: "tanpura_g", e: "🎵", te: "తంబుర G", en: "Tanpura G", sa: G, inst: "tanpura", tan: 1 },
    { id: "morning", e: "🌅", te: "ఉదయం", en: "Morning", raga: "mayamalavagowla", inst: "flute", bpm: 66, dens: 0.8, tan: 0.7 },
    { id: "dawn", e: "🌄", te: "ప్రభాతం", en: "Dawn", raga: "chakravakam", inst: "veena", bpm: 60, dens: 0.7, tan: 0.7 },
    { id: "devotion", e: "🙏", te: "భక్తి", en: "Devotion", raga: "todi", inst: "flute", bpm: 56, dens: 0.7, tan: 0.7, bells: "soft" },
    { id: "peace", e: "🕊️", te: "ప్రశాంతం", en: "Peace", raga: "mohanam", inst: "veena", bpm: 50, dens: 0.6, tan: 0.7 },
    { id: "meditation", e: "🧘", te: "ధ్యానం", en: "Meditation", raga: "hindolam", inst: "flute", bpm: 40, dens: 0.35, pad: 1, om: 1, tan: 0.5 },
    { id: "krishna", e: "🦚", te: "కృష్ణ మురళి", en: "Krishna flute", raga: "hamsadhwani", inst: "flute", bpm: 72, dens: 0.9, tan: 0.6 },
    { id: "uplift", e: "🌟", te: "ఉత్సాహం", en: "Uplifting", raga: "hamsadhwani", inst: "veena", bpm: 84, dens: 0.9, tan: 0.5, drum: 0.7 },
    { id: "courage", e: "💪", te: "ధైర్యం", en: "Courage", raga: "shuddhasaveri", inst: "veena", bpm: 92, dens: 0.9, tan: 0.5, drum: 1 },
    { id: "evening", e: "🌙", te: "సాయంత్రం", en: "Evening", raga: "kalyani", inst: "flute", bpm: 58, dens: 0.7, tan: 0.7 },
    { id: "emotional", e: "💧", te: "భావోద్వేగం", en: "Emotional", raga: "shivaranjani", inst: "flute", bpm: 50, dens: 0.6, tan: 0.7 },
    { id: "rain", e: "🌧️", te: "వర్షం", en: "Rain", raga: "desh", inst: "flute", bpm: 60, dens: 0.6, tan: 0.5, rain: 1 },
    { id: "river", e: "🌊", te: "నది", en: "River", raga: "mohanam", inst: "veena", bpm: 56, dens: 0.6, tan: 0.5, river: 1 },
    { id: "vedic", e: "📿", te: "వేద నాదం", en: "Vedic", raga: "revati", inst: "veena", bpm: 44, dens: 0.35, pad: 1, om: 1, tan: 0.6 },
    { id: "temple", e: "🛕", te: "ఆలయం", en: "Temple", inst: "temple", tan: 1, conch: 1, bells: "temple" },
    { id: "auspicious", e: "🌸", te: "శుభం", en: "Auspicious", raga: "madhyamavati", inst: "veena", bpm: 66, dens: 0.8, tan: 0.6, bells: "soft" },
    { id: "rhythm", e: "🥁", te: "తాళం", en: "Soft rhythm", inst: "drum", bpm: 80, tan: 1, drum: 1 },
  ];
  const TOPIC = { karma: "uplift", peace: "peace", mind: "meditation", anger: "evening", courage: "courage", soul: "vedic",
    grief: "emotional", devotion: "devotion", faith: "temple", students: "morning", duty: "uplift", balance: "peace" };
  const GENTLE = ["peace", "krishna", "devotion", "evening", "morning", "dawn", "auspicious"];

  // Loudness of each layer before the final normalise (tuned by measuring RMS of each layer alone).
  const LVL = { tanpura: 1.45, flute: 0.19, veena: 2.1, pad: 0.8, om: 0.38, bells: 0.19, conch: 0.33, drum: 0.63, rain: 0.41, river: 0.38 };

  function styleById(id) { return STYLES.find((s) => s.id === id) || STYLES[0]; }
  function autoStyle(topic, c, v) {
    if (topic && TOPIC[topic]) return TOPIC[topic];
    return GENTLE[((c || 0) * 7 + (v || 0)) % GENTLE.length];
  }
  function label(id, lang) {
    const s = styleById(id), L = lang === "te" ? "te" : "en";
    const parts = [];
    if (s.raga) parts.push(L === "te" ? `${RAGAS[s.raga].te} రాగం` : `Raga ${RAGAS[s.raga].en}`);
    parts.push(INST[s.inst][L]);
    return parts.join(" · ");
  }

  /* ---------- small helpers that work inside an OfflineAudioContext ---------- */
  const cacheKS = new Map(), cacheNoise = new Map();
  function noiseBuf(ctx, secs, kind, seed) {
    const k = `${ctx.sampleRate}|${secs}|${kind}|${seed}`;
    if (cacheNoise.has(k)) return cacheNoise.get(k);
    const rnd = rng(seed), len = Math.floor(secs * ctx.sampleRate), b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch); let b0 = 0, b1 = 0, b2 = 0, br = 0;
      for (let i = 0; i < len; i++) {
        const w = rnd() * 2 - 1;
        if (kind === "brown") { br = (br + 0.02 * w) / 1.02; d[i] = br * 3.5; }
        else if (kind === "pink") { b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0527; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2; }
        else d[i] = w;
      }
      if (kind === "rain") {                               // pink bed + random droplets
        let p0 = 0, p1 = 0;
        for (let i = 0; i < len; i++) { const w = rnd() * 2 - 1; p0 = 0.99 * p0 + w * 0.1; p1 = 0.9 * p1 + w * 0.3; d[i] = (p0 + p1) * 0.35; }
        const drops = Math.floor(secs * 14);
        for (let k2 = 0; k2 < drops; k2++) {
          const at = Math.floor(rnd() * (len - 2000)), f = 1800 + rnd() * 4200, a = 0.15 + rnd() * 0.35, dl = 0.004 + rnd() * 0.01;
          for (let j = 0; j < 1600; j++) { const tt = j / ctx.sampleRate; d[at + j] += a * Math.sin(2 * Math.PI * f * tt) * Math.exp(-tt / dl); }
        }
      }
      // smooth the loop point
      const fade = Math.min(len >> 2, Math.floor(0.05 * ctx.sampleRate));
      for (let i = 0; i < fade; i++) { const g = i / fade; d[i] *= g; d[len - 1 - i] *= g; }
    }
    cacheNoise.set(k, b); return b;
  }
  // Karplus–Strong plucked string. Returns {buf, f0} where f0 is the exact pitch of the buffer.
  function ksBuf(ctx, N, secs, t60, bright) {
    const k = `${ctx.sampleRate}|${N}|${secs}|${t60}|${bright}`;
    if (cacheKS.has(k)) return cacheKS.get(k);
    const sr = ctx.sampleRate, len = Math.floor(secs * sr), b = ctx.createBuffer(1, len, sr), y = b.getChannelData(0);
    const f0 = sr / (N + 0.5), damp = Math.pow(0.001, 1 / (f0 * t60));
    const rnd = rng(N * 977 + 13); let lp = 0, m = 0;
    for (let i = 0; i < N; i++) { lp += bright * ((rnd() * 2 - 1) - lp); y[i] = lp; m += lp; }
    m /= N; for (let i = 0; i < N; i++) y[i] -= m;
    for (let i = N; i < len; i++) y[i] = damp * 0.5 * (y[i - N] + (i - N - 1 >= 0 ? y[i - N - 1] : 0));
    const fade = Math.floor(0.08 * sr); for (let i = 0; i < fade; i++) y[len - 1 - i] *= i / fade;
    const r = { buf: b, f0 }; cacheKS.set(k, r); return r;
  }
  function comp(ctx, out) {                                  // gentle compressor: tames sharp plucks / drum hits
    const c = ctx.createDynamicsCompressor(); c.threshold.value = -26; c.knee.value = 8; c.ratio.value = 5;
    c.attack.value = 0.002; c.release.value = 0.2; c.connect(out); return c;
  }
  function osc(ctx, type, f) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; return o; }
  function gain(ctx, v) { const g = ctx.createGain(); g.gain.value = v; return g; }
  function filt(ctx, type, f, q) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q != null) b.Q.value = q; return b; }
  /* ---------- instruments ---------- */
  // Tanpura: 4 strings (Pa/Ma low, Sa, Sa, Sa low) plucked in a loop, with a buzzing "jawari" brightness.
  const CYCLE = 3.8;                                    // 4 plucks × 0.95 s; each rings 3.6 s (< one cycle)
  function tanpura(ctx, out, sa, secs, first) {
    const lp = filt(ctx, "lowpass", 2400); lp.connect(out);
    const firstF = first === "M" ? sa * SEMI(-7) : sa * SEMI(-5);
    const pattern = [firstF, sa, sa, sa / 2];
    for (let k = 0, t = 0; t < secs; k++, t += 0.95) {
      const f = pattern[k % 4], end = Math.min(secs, t + 3.6);
      [[f, "sawtooth", 0.05], [f * 2.002, "triangle", 0.03]].forEach(([fr, type, vol]) => {
        const o = osc(ctx, type, fr), g = gain(ctx, 0.0001);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);
        o.connect(g); g.connect(lp); o.start(t); o.stop(end);
      });
      const bz = osc(ctx, "sawtooth", f), bp = filt(ctx, "bandpass", 900, 4), bg = gain(ctx, 0.0001);   // jawari swirl
      bp.frequency.setValueAtTime(900, t); bp.frequency.linearRampToValueAtTime(2600, t + 2.4);
      bg.gain.setValueAtTime(0.0001, t); bg.gain.exponentialRampToValueAtTime(0.05, t + 0.4); bg.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
      bz.connect(bp); bp.connect(bg); bg.connect(lp); bz.start(t); bz.stop(Math.min(secs, t + 3.3));
    }
  }
  // One seamless tanpura cycle (the steady part of a 2-cycle render), cached and looped.
  const cacheTan = new Map();
  async function tanpuraLoop(sr, sa, first) {
    const k = `${sr}|${sa}|${first}`; if (cacheTan.has(k)) return cacheTan.get(k);
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const c = new OAC(1, Math.ceil(2 * CYCLE * sr), sr);
    tanpura(c, c.destination, sa, 2 * CYCLE, first);
    const full = await renderCtx(c), n = Math.round(CYCLE * sr), from = Math.round(CYCLE * sr);
    const b = c.createBuffer(1, n, sr); b.getChannelData(0).set(full.getChannelData(0).subarray(from, from + n));
    cacheTan.set(k, b); return b;
  }
  // One-shot samples made in plain JS (much faster than many audio nodes).
  const cacheShot = new Map();
  function shot(ctx, k, secs, fill) {
    const key = `${ctx.sampleRate}|${k}`; if (cacheShot.has(key)) return cacheShot.get(key);
    const sr = ctx.sampleRate, b = ctx.createBuffer(1, Math.floor(secs * sr), sr); fill(b.getChannelData(0), sr);
    cacheShot.set(key, b); return b;
  }
  const env = (t, atk, dec) => (t < atk ? t / atk : Math.exp(-6.9 * (t - atk) / dec));   // reaches 0.001 after dec
  function bellBuf(ctx, f) {
    const P = [[1, 1, 3.2], [2.32, 0.55, 2.2], [4.25, 0.35, 1.4], [6.63, 0.2, 0.9], [9.38, 0.12, 0.6]];
    return shot(ctx, "bell" + f, 3.3, (d, sr) => {
      for (const [r, a, dec] of P) { const w = 2 * Math.PI * f * r / sr; for (let i = 0; i < d.length; i++) d[i] += a * Math.sin(w * i) * env(i / sr, 0.004, dec); }
    });
  }
  function drumBuf(ctx, kind, sa) {
    return shot(ctx, "drum" + kind + sa, kind === "tha" ? 0.5 : 0.8, (d, sr) => {
      if (kind === "tha") {
        let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; const f = 62 + 68 * Math.exp(-t / 0.05); ph += 2 * Math.PI * f / sr; d[i] = Math.sin(ph) * env(t, 0.006, 0.45); }
        return;
      }
      const dec = kind === "dhi" ? 0.75 : kind === "nam" ? 0.4 : 0.13, f = sa * 2;
      [[1, 1], [2, 0.45], [3, 0.22]].forEach(([r, a], j) => {
        const w = 2 * Math.PI * f * r / sr, dj = dec / (1 + j * 0.6);
        for (let i = 0; i < d.length; i++) d[i] += 0.6 * a * Math.sin(w * i) * env(i / sr, 0.004, dj);
      });
      const rnd = rng(kind.length * 99 + 7); let hp = 0, prev = 0;                      // stick click
      for (let i = 0; i < Math.floor(0.04 * sr); i++) { const w = rnd() * 2 - 1; hp = 0.7 * (hp + w - prev); prev = w; d[i] += 0.35 * hp * env(i / sr, 0.002, 0.04); }
    });
  }
  function playShot(ctx, out, buf, t, v, rate) {
    const s = ctx.createBufferSource(); s.buffer = buf; if (rate) s.playbackRate.value = rate;
    const g = gain(ctx, v); s.connect(g); g.connect(out); s.start(t);
  }

  let fluteWave = null;
  function flutePhrase(ctx, out, notes, noise) {
    if (!fluteWave || fluteWave.ctx !== ctx) {
      const real = new Float32Array([0, 0, 0, 0, 0, 0]), imag = new Float32Array([0, 1, 0.22, 0.08, 0.035, 0.01]);
      fluteWave = { ctx, w: ctx.createPeriodicWave(real, imag) };
    }
    const t0 = notes[0].t, last = notes[notes.length - 1], end = last.t + last.d;
    const o = ctx.createOscillator(); o.setPeriodicWave(fluteWave.w);
    o.frequency.setValueAtTime(notes[0].f, t0);
    const env = gain(ctx, 0); env.connect(out);
    env.gain.setValueAtTime(0, t0); env.gain.linearRampToValueAtTime(notes[0].v, t0 + 0.12);
    notes.forEach((n, i) => {
      if (!i) return;
      o.frequency.setTargetAtTime(n.f, n.t - 0.02, n.slide ? 0.09 : 0.018);
      if (!n.slide) { env.gain.setTargetAtTime(n.v * 0.6, n.t - 0.03, 0.012); env.gain.setTargetAtTime(n.v, n.t + 0.02, 0.04); }
    });
    env.gain.setTargetAtTime(0, end - 0.05, 0.12);
    const lfo = osc(ctx, "sine", 5.1), lg = gain(ctx, 0);              // gentle vibrato
    lg.gain.setValueAtTime(0, t0); lg.gain.linearRampToValueAtTime(11, t0 + 0.8);
    lfo.connect(lg); lg.connect(o.detune);
    const og = gain(ctx, 1); o.connect(og); og.connect(env);
    const ns = ctx.createBufferSource(); ns.buffer = noise; ns.loop = true;   // breath
    const nb = filt(ctx, "bandpass", 1600, 1.2), ng = gain(ctx, 0.16); ns.connect(nb); nb.connect(ng); ng.connect(env);
    const stop = end + 0.8;
    o.start(t0); o.stop(stop); lfo.start(t0); lfo.stop(stop); ns.start(t0, (t0 * 1.37) % 4); ns.stop(stop);
  }
  function veenaNote(ctx, out, n, nextT) {
    const sr = ctx.sampleRate, N = Math.max(8, Math.round(sr / n.f - 0.5));
    const { buf, f0 } = ksBuf(ctx, N, 3, 2.6, 0.32);
    const s = ctx.createBufferSource(); s.buffer = buf;
    const r = n.f / f0;
    if (n.slide && n.from) { s.playbackRate.setValueAtTime(n.from / f0, n.t); s.playbackRate.linearRampToValueAtTime(r, n.t + 0.14); }
    else s.playbackRate.setValueAtTime(r, n.t);
    const g = gain(ctx, n.v); s.connect(g); g.connect(out);
    const stopAt = Math.min(n.t + 3 / r, nextT != null ? nextT + 0.06 : n.t + 3 / r);
    if (nextT != null && nextT < n.t + 3 / r) g.gain.setTargetAtTime(0, nextT, 0.025);
    s.start(n.t); s.stop(stopAt + 0.1);
  }
  function conch(ctx, out, t, len, f) {
    const env = gain(ctx, 0); env.connect(out);
    env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(1, t + 0.6);
    env.gain.setValueAtTime(1, t + len - 0.7); env.gain.linearRampToValueAtTime(0, t + len);
    const bp = filt(ctx, "bandpass", 750, 0.9), lp = filt(ctx, "lowpass", 2400); bp.connect(lp); lp.connect(env);
    [1, 1.004].forEach((m) => {
      const o = osc(ctx, "sawtooth", f * m * 0.9);
      o.frequency.setTargetAtTime(f * m, t, 0.25); o.frequency.setTargetAtTime(f * m * 0.94, t + len - 0.6, 0.2);
      const lfo = osc(ctx, "sine", 5.6), lg = gain(ctx, 9); lfo.connect(lg); lg.connect(o.detune);
      o.connect(bp); o.start(t); o.stop(t + len + 0.1); lfo.start(t); lfo.stop(t + len + 0.1);
    });
  }
  function om(ctx, out, t, len, f) {
    const src = osc(ctx, "sawtooth", f), lfo = osc(ctx, "sine", 4.5), lg = gain(ctx, 6);
    lfo.connect(lg); lg.connect(src.detune);
    const env = gain(ctx, 0); env.connect(out);
    env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(1, t + 0.5);
    env.gain.setValueAtTime(1, t + len - 1.2); env.gain.linearRampToValueAtTime(0, t + len);
    const close = t + len * 0.45;                                            // "O" opens, then closes to "mmm"
    const f1 = filt(ctx, "bandpass", 520, 5), g1 = gain(ctx, 2.2);
    f1.frequency.setValueAtTime(520, t); f1.frequency.setValueAtTime(520, close - 0.3); f1.frequency.linearRampToValueAtTime(280, close + 0.3);
    const f2 = filt(ctx, "bandpass", 880, 7), g2 = gain(ctx, 1.4);
    g2.gain.setValueAtTime(1.4, close - 0.3); g2.gain.linearRampToValueAtTime(0.08, close + 0.3);
    const f3 = filt(ctx, "lowpass", 320, 0.7), g3 = gain(ctx, 0.05);
    g3.gain.setValueAtTime(0.05, close - 0.3); g3.gain.linearRampToValueAtTime(0.5, close + 0.3);
    [[f1, g1], [f2, g2], [f3, g3]].forEach(([fl, g]) => { src.connect(fl); fl.connect(g); g.connect(env); });
    src.start(t); src.stop(t + len + 0.05); lfo.start(t); lfo.stop(t + len + 0.05);
  }
  function pad(ctx, out, sa, secs) {
    const lp = filt(ctx, "lowpass", 800, 0.4), lfo = osc(ctx, "sine", 0.07), lg = gain(ctx, 280);
    lfo.connect(lg); lg.connect(lp.frequency); lp.connect(out);
    [0.5, 0.75, 1, 1.5].forEach((r, i) => [-7, 7].forEach((c) => {
      const o = osc(ctx, "sawtooth", sa * r), g = gain(ctx, i === 0 ? 0.07 : 0.045); o.detune.value = c;
      o.connect(g); g.connect(lp); o.start(0); o.stop(secs);
    }));
    lfo.start(0); lfo.stop(secs);
  }

  /* ---------- melody: phrases that move along the raga's scale ---------- */
  function ladder(arr, lo, hi) {
    const out = []; for (let o = -1; o <= 1; o++) arr.forEach((x) => { const v = x + 12 * o; if (v >= lo && v <= hi) out.push(v); });
    return out.sort((a, b) => a - b);
  }
  function melody(raga, secs, bpm, dens, rnd) {
    const R = RAGAS[raga], b = 60 / bpm, LO = -5, HI = 12;
    const upL = ladder(R.up, LO, HI), dnL = ladder(R.down || R.up, LO, HI);
    const next = (p, dir) => dir > 0 ? upL.find((x) => x > p) : [...dnL].reverse().find((x) => x < p);
    const restNear = (p) => ladder(R.rest, LO, HI).reduce((best, x) => Math.abs(x - p) < Math.abs(best - p) ? x : best, 0);
    const CELLS = [[2], [1, 1], [1, 0.5, 0.5], [0.5, 0.5, 1], [1.5, 0.5], [0.5, 0.5, 0.5, 0.5], [1, 1, 1]];
    const notes = []; const endT = secs - 2.4;
    let t = 1.6, p = 0, prev = null, first = true;
    const push = (n, d, slide) => { if (t + d * b > endT + 0.6) return false; notes.push({ t, d: d * b, n, v: 0.75 + rnd() * 0.25, slide }); t += d * b; return true; };
    while (t < endT - 1.5) {
      let ph;
      if (first) { const up1 = next(0, 1); ph = [[0, 3], [up1, 2], [0, 3]]; first = false; }
      else if (prev && rnd() < 0.3) ph = prev;
      else {
        ph = []; let dir = p > 5 ? -1 : p < 0 ? 1 : (rnd() < 0.5 ? 1 : -1); const want = 3 + Math.floor(rnd() * (2 + dens * 4));
        const durs = []; while (durs.length < want) durs.push(...pick(rnd, CELLS)); durs.length = want;
        for (const d of durs) {
          const r = rnd();
          if (r > 0.1) {
            if (p >= 9 && rnd() < 0.5) dir = -1; else if (p <= -2 && rnd() < 0.5) dir = 1; else if (rnd() < 0.22) dir = -dir;
            let q = next(p, dir); if (q == null) { dir = -dir; q = next(p, dir); }
            if (r > 0.8) { const q2 = next(q, dir); if (q2 != null) q = q2; }
            p = q;
          }
          ph.push([p, d]);
        }
        p = restNear(p); ph.push([p, 2 + Math.floor(rnd() * 3)]);
      }
      let lastN = null;
      for (const [n, d] of ph) { if (!push(n, d, lastN != null && Math.abs(n - lastN) <= 4 && rnd() < 0.2)) break; lastN = n; }
      p = ph[ph.length - 1][0]; prev = ph;
      t += b * pick(rnd, dens > 0.6 ? [0.5, 1, 1, 2] : [1, 2, 3, 4]);
    }
    if (notes.length && t < secs - 2.2 && notes[notes.length - 1].n !== 0) { notes.push({ t, d: Math.min(3 * b, secs - 2 - t), n: 0, v: 0.8 }); }
    return notes;
  }

  /* ---------- render one piece of music ---------- */
  function makeCtx(secs) {
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC) throw new Error("no OfflineAudioContext");
    for (const sr of [32000, 44100]) { try { return new OAC(2, Math.ceil(secs * sr), sr); } catch (e) { /* try next */ } }
    throw new Error("OfflineAudioContext failed");
  }
  function renderCtx(ctx) {
    return new Promise((res, rej) => {
      ctx.oncomplete = (e) => res(e.renderedBuffer);
      const p = ctx.startRendering(); if (p && p.then) p.then(res, rej);
    });
  }
  // only: render just one layer (used by tests to balance levels)
  async function render(id, secs, seed, opts) {
    opts = opts || {}; secs = Math.max(3, secs);
    const st = styleById(id), only = opts.only, on = (k) => !only || only === k;
    const ctx = makeCtx(secs), rnd = rng((seed >>> 0) ^ hash(id));
    const sa = st.sa || 138.59, R = st.raga ? RAGAS[st.raga] : null;
    // channel 0 = dry mix, channel 1 = reverb send (the reverb itself is added in JS afterwards: fast)
    const merger = ctx.createChannelMerger(2); merger.connect(ctx.destination);
    const dry = gain(ctx, 1), wet = gain(ctx, 1); dry.connect(merger, 0, 0); wet.connect(merger, 0, 1);
    const bus = (lvl, wetAmt) => { const g = gain(ctx, lvl); g.connect(dry); if (wetAmt) { const s = gain(ctx, wetAmt); g.connect(s); s.connect(wet); } return g; };
    const white = noiseBuf(ctx, 4, "white", 3);

    if (st.tan && on("tanpura")) {
      const b = bus(LVL.tanpura * st.tan, 0.3), loop = ctx.createBufferSource();
      loop.buffer = await tanpuraLoop(ctx.sampleRate, sa, R && R.first); loop.loop = true; loop.connect(b); loop.start(0); loop.stop(secs);
      const pd = osc(ctx, "sine", sa / 2), pg = gain(ctx, 0.06); pd.connect(pg); pg.connect(b); pd.start(0); pd.stop(secs);
    }
    if (st.pad && on("pad")) pad(ctx, bus(LVL.pad, 0.6), sa, secs);
    if (st.om && on("om")) { const b = bus(LVL.om, 0.7); for (let t = 1.0; t + 6 < secs - 1; t += 10 + rnd() * 3) om(ctx, b, t, 6.5, sa); }
    if (R && (st.inst === "flute" || st.inst === "veena") && on(st.inst)) {
      const notes = melody(st.raga, secs, st.bpm, st.dens, rnd), mel = sa * 2;
      notes.forEach((n, i) => { n.f = mel * SEMI(n.n); n.from = i ? notes[i - 1].f : null; });
      if (st.inst === "flute") {
        const b = bus(LVL.flute, 0.55); let grp = [];
        const flush = () => { if (grp.length) flutePhrase(ctx, b, grp, white); grp = []; };
        notes.forEach((n) => { const g = grp[grp.length - 1]; if (g && n.t - (g.t + g.d) > 0.05) flush(); grp.push(n); });
        flush();
      } else {
        const lp = filt(ctx, "lowpass", 3200); lp.connect(comp(ctx, bus(LVL.veena, 0.45)));
        notes.forEach((n, i) => {
          const nx = notes[i + 1]; veenaNote(ctx, lp, n, nx ? nx.t : null);
          if (i === 0 || n.t - (notes[i - 1].t + notes[i - 1].d) > 0.3) veenaNote(ctx, lp, { t: n.t + 0.01, f: mel / 2, v: 0.3 }, null);  // side drone string
        });
      }
    }
    const bellsKind = st.bells || (opts.bells ? "soft" : "");
    if (bellsKind && on("bells")) {
      const b = bus(LVL.bells, 0.5);
      const hi = bellBuf(ctx, sa * 8), lo = bellBuf(ctx, sa * 6);
      if (bellsKind === "temple") {
        for (let t = 0.4; t < Math.min(secs - 2, 5); t += 0.17 + rnd() * 0.06) playShot(ctx, b, hi, t, 0.4 + rnd() * 0.3, 1 + (rnd() - 0.5) * 0.004);
        for (let t = 7; t < secs - 2.5; t += 5 + rnd() * 3) playShot(ctx, b, lo, t, 0.9);
      } else for (let t = 2; t < secs - 2.5; t += 8) playShot(ctx, b, lo, t, 0.8);
    }
    if (st.conch && on("conch")) conch(ctx, bus(LVL.conch, 0.5), 0.3, Math.min(3.8, secs - 1), sa * 2);
    if (st.drum && on("drum")) {
      const b = comp(ctx, bus(LVL.drum * st.drum, 0.2)), e = 60 / st.bpm / 2;
      const BAR = [["tha", "dhi"], ["ta"], ["nam"], ["ta"], ["tha"], ["ta"], ["dhi"], ["ta"]];
      const FILL = [["ta"], ["ta"], ["dhi"], ["ta"], ["ta"], ["dhi"], ["tha", "dhi"], ["dhi"]];
      const start = st.inst === "drum" ? 1.0 : 1.6 + 8 * e;
      for (let bar = 0, t = start; t < secs - 2.5; bar++) {
        const pat = bar % 4 === 3 ? FILL : BAR;
        pat.forEach((hits, k) => { const tt = t + k * e; if (tt < secs - 2.5) hits.forEach((h) => playShot(ctx, b, drumBuf(ctx, h, sa), tt, (k % 4 === 0 ? 0.9 : 0.6) * (0.85 + rnd() * 0.15))); });
        t += 8 * e;
      }
    }
    if (st.rain && on("rain")) { const s = ctx.createBufferSource(); s.buffer = noiseBuf(ctx, 9, "rain", 11); s.loop = true;
      const hp = filt(ctx, "highpass", 450), lp = filt(ctx, "lowpass", 7000); s.connect(hp); hp.connect(lp); lp.connect(bus(LVL.rain, 0.2)); s.start(0); s.stop(secs); }
    if (st.river && on("river")) { const s = ctx.createBufferSource(); s.buffer = noiseBuf(ctx, 9, "brown", 12); s.loop = true;
      const lp = filt(ctx, "lowpass", 900, 0.6), lfo = osc(ctx, "sine", 0.13), lg = gain(ctx, 380); lfo.connect(lg); lg.connect(lp.frequency);
      s.connect(lp); lp.connect(bus(LVL.river, 0.3)); s.start(0); s.stop(secs); lfo.start(0); lfo.stop(secs); }

    const raw = await renderCtx(ctx), sr = raw.sampleRate, n = raw.length;
    const d = raw.getChannelData(0), [vl, vr] = reverb(raw.getChannelData(1), sr);
    const buf = ctx.createBuffer(2, n, sr), L = buf.getChannelData(0), Rr = buf.getChannelData(1);
    const fin = Math.floor(1.2 * sr), fout = Math.floor(2 * sr);
    for (let i = 0; i < n; i++) {
      const g = Math.min(1, i / fin, (n - 1 - i) / fout);
      L[i] = (d[i] + 0.28 * vl[i]) * g; Rr[i] = (d[i] + 0.28 * vr[i]) * g;
    }
    if (!opts.raw) normalise(buf);
    return buf;
  }
  // Freeverb-style reverb in plain JS: 8 comb + 4 all-pass filters per side.
  function reverb(x, sr) {
    const sc = sr / 44100, CB = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], AP = [556, 441, 341, 225];
    const side = (spread) => {
      const out = new Float32Array(x.length);
      const combs = CB.map((l) => ({ b: new Float32Array(Math.round((l + spread) * sc)), i: 0, f: 0 }));
      for (const c of combs) {
        const b = c.b, L = b.length; let i = 0, f = 0;
        for (let k = 0; k < x.length; k++) { const y = b[i]; f = y * 0.8 + f * 0.2; b[i] = x[k] * 0.015 + f * 0.84; out[k] += y; if (++i >= L) i = 0; }
      }
      for (const l of AP) {
        const b = new Float32Array(Math.round((l + spread) * sc)), L = b.length; let i = 0;
        for (let k = 0; k < x.length; k++) { const bo = b[i], v = out[k]; out[k] = bo - v; b[i] = v + bo * 0.5; if (++i >= L) i = 0; }
      }
      return out;
    };
    return [side(0), side(23)];
  }
  function stats(buf) {
    let peak = 0, sum = 0, n = 0;
    for (let ch = 0; ch < buf.numberOfChannels; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > peak) peak = a; sum += d[i] * d[i]; } n += d.length; }
    return { peak, rms: Math.sqrt(sum / Math.max(1, n)) };
  }
  // Bring every style to the same loudness; a soft limiter rounds off rare loud peaks (no harsh clipping).
  function normalise(buf) {
    const { peak, rms } = stats(buf); if (!peak) return;
    const g = Math.min(0.16 / Math.max(rms, 1e-6), 1.3 / peak), K = 0.75, room = 0.98 - K;
    for (let ch = 0; ch < buf.numberOfChannels; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < d.length; i++) {
        const x = d[i] * g, a = Math.abs(x);
        d[i] = a <= K ? x : Math.sign(x) * (K + room * Math.tanh((a - K) / room));
      }
    }
  }

  window.GitaMusic = { STYLES, RAGAS, TOPIC, styleById, autoStyle, label, render, stats, hash, _melody: melody };
})();
