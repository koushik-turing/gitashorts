/* Gita Shorts Studio — music library of REAL recordings (free licences, credited).
   The list is in music/tracks.json. Each recording is cut to fit the video:
   long recordings → a part of it ("Another part" picks a different part); short ones → looped with a smooth cross-fade.
   window.GitaMusic = { load, list, cats, byId, autoFor, clip, credit } */
(function () {
  "use strict";
  let DATA = null;
  const cache = new Map();                         // id -> AudioBuffer (only a few kept: phones have little memory)

  async function load() {
    if (!DATA) DATA = await fetch("music/tracks.json", { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error("tracks.json " + r.status); return r.json(); });
    return DATA;
  }
  const list = () => (DATA ? DATA.tracks : []);
  const cats = () => (DATA ? DATA.cats : []);
  const byId = (id) => list().find((t) => t.id === id) || null;

  function autoFor(topic, c, v) {
    const map = (DATA && DATA.auto) || {};
    if (topic && map[topic] && byId(map[topic])) return map[topic];
    const calm = ((DATA && DATA.calm) || []).filter(byId);
    return calm.length ? calm[((c || 0) * 7 + (v || 0)) % calm.length] : (list()[0] || {}).id;
  }

  function decode(actx, t) {                       // keeps the promise, so a recording still loading is not downloaded twice
    if (cache.has(t.id)) return cache.get(t.id);
    const job = fetch(t.file).then((r) => { if (!r.ok) throw new Error(t.file + " " + r.status); return r.arrayBuffer(); })
      .then((ab) => new Promise((res, rej) => { const p = actx.decodeAudioData(ab, res, rej); if (p && p.catch) p.catch(rej); }));
    job.catch(() => { if (cache.get(t.id) === job) cache.delete(t.id); });   // failed: try again next time
    cache.set(t.id, job);
    while (cache.size > 3) cache.delete(cache.keys().next().value);
    return job;
  }
  function preload(actx, id) { const t = byId(id); if (t) decode(actx, t).catch(() => null); }

  // Exactly `secs` seconds of music from recording `id`. part = 0, 1, 2… picks where to start.
  async function clip(actx, id, secs, part) {
    const t = byId(id); if (!t) throw new Error("no track " + id);
    const src = await decode(actx, t);
    const sr = src.sampleRate, n = Math.ceil(secs * sr), len = src.length, chs = src.numberOfChannels;
    const out = actx.createBuffer(2, n, sr);
    const long = src.duration >= secs + 1;
    let start = 0;
    if (long) {
      const room = src.duration - secs, step = Math.max(7, secs * 0.6);   // parts are spread through the recording
      start = Math.floor((((part || 0) * step) % (room + 0.001)) * sr);
    } else start = Math.floor((((part || 0) * 5.3) % Math.max(1, src.duration / 2)) * sr);
    const X = Math.floor(Math.min(2.5, src.duration / 4) * sr);          // cross-fade length for loops
    for (let ch = 0; ch < 2; ch++) {
      const s = src.getChannelData(Math.min(ch, chs - 1)), d = out.getChannelData(ch);
      if (long) d.set(s.subarray(start, start + n));
      else {
        // seamless loop: the first X samples are blended with the last X samples
        const L = len - X, loop = new Float32Array(L);
        loop.set(s.subarray(X, len - X), X);
        for (let i = 0; i < X; i++) { const a = (i / X) * Math.PI / 2; loop[i] = s[i] * Math.sin(a) + s[L + i] * Math.cos(a); }
        for (let i = 0; i < n; i++) d[i] = loop[(start + i) % L];
      }
      const fin = Math.floor((start > 0 ? 0.8 : 0.1) * sr), fout = Math.floor(Math.min(1.8, secs / 5) * sr);
      for (let i = 0; i < fin && i < n; i++) d[i] *= i / fin;
      for (let i = 0; i < fout && i < n; i++) d[n - 1 - i] *= i / fout;
    }
    return out;
  }

  // Credit line for captions, e.g. "Bamboo flute — Ananth Pattabi (CC BY 4.0) freesound.org/s/44337"
  function credit(id, lang) {
    const t = byId(id); if (!t) return "";
    return `${lang === "te" ? t.te : t.en} — ${t.who} (${t.lic}${t.edited ? ", edited" : ""}) ${t.link}${t.link2 ? " & " + t.link2 : ""}`;
  }

  window.GitaMusic = { load, list, cats, byId, autoFor, clip, credit, preload };
})();
