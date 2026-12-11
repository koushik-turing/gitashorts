/* Gita Shorts Studio — canvas renderer (1080 x 1920).
   Draws one frame for time t (seconds since the video started). */
(function () {
  const W = 1080, H = 1920;

  const THEMES = {
    saffron: { name: { te: "కాషాయం", en: "Saffron" }, bg: ["#3b0d02", "#7a2a05", "#1c0601"], accent: "#ff9f1a", gold: "#ffd166", glow: "255,159,26" },
    royal:   { name: { te: "రాజ బంగారం", en: "Royal Gold" }, bg: ["#0b0f2a", "#1c2452", "#05060f"], accent: "#f6c453", gold: "#f6c453", glow: "246,196,83" },
    peacock: { name: { te: "నెమలి నీలం", en: "Peacock" }, bg: ["#03262e", "#05505c", "#021317"], accent: "#3fd0c9", gold: "#f2c94c", glow: "63,208,201" },
    sunrise: { name: { te: "సూర్యోదయం", en: "Sunrise" }, bg: ["#2b0a3d", "#a8343f", "#3a0f1f"], accent: "#ffb347", gold: "#ffd27a", glow: "255,179,71" },
    lotus:   { name: { te: "కమలం", en: "Lotus" }, bg: ["#3a0b2a", "#8a2a5c", "#1d0515"], accent: "#ff8fb1", gold: "#ffd6a5", glow: "255,143,177" },
    tulsi:   { name: { te: "తులసి", en: "Tulsi Green" }, bg: ["#06210f", "#0f4a24", "#03110a"], accent: "#9be15d", gold: "#f2d16b", glow: "155,225,93" },
  };

  const FONTS = {
    te:  (s, w) => `${w || 700} ${s}px "Noto Serif Telugu", "Noto Sans Telugu", "Tiro Devanagari Sanskrit", "Noto Serif", serif`,
    teSans: (s, w) => `${w || 600} ${s}px "Noto Sans Telugu", "Poppins", "Tiro Devanagari Sanskrit", sans-serif`,
    dev: (s) => `${s}px "Tiro Devanagari Sanskrit", "Noto Serif", serif`,
    iast: (s) => `italic 500 ${s}px "Noto Serif", Georgia, serif`,
    en:  (s, w) => `${w || 500} ${s}px "Poppins", "Noto Sans", sans-serif`,
  };

  const seg = (typeof Intl !== "undefined" && Intl.Segmenter) ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
  const graphemes = (s) => seg ? Array.from(seg.segment(s), (x) => x.segment) : Array.from(s);

  // Wrap paragraphs into lines that fit maxW at the current ctx.font.
  function wrap(ctx, paragraphs, maxW) {
    const out = [];
    for (const p of paragraphs) {
      const words = p.split(/\s+/).filter(Boolean);
      let line = "";
      for (const w of words) {
        const test = line ? line + " " + w : w;
        if (ctx.measureText(test).width <= maxW) { line = test; continue; }
        if (line) out.push(line);
        if (ctx.measureText(w).width <= maxW) { line = w; continue; }
        // single word too long: break by letters
        let part = "";
        for (const g of graphemes(w)) {
          if (ctx.measureText(part + g).width > maxW && part) { out.push(part); part = g; } else part += g;
        }
        line = part;
      }
      if (line) out.push(line);
    }
    return out;
  }

  // Largest font size (maxS..minS) where the wrapped text fits in maxW x maxH.
  function fit(ctx, paragraphs, fontFn, maxW, maxH, maxS, minS, lh) {
    for (let s = maxS; s >= minS; s -= 2) {
      ctx.font = fontFn(s);
      const lines = wrap(ctx, paragraphs, maxW);
      const h = lines.length * s * lh;
      const widest = Math.max(0, ...lines.map((l) => ctx.measureText(l).width));
      if (h <= maxH && widest <= maxW) return { size: s, lines, height: h, ok: true, fontFn, lh };
    }
    ctx.font = fontFn(minS);
    const lines = wrap(ctx, paragraphs, maxW);
    const widest = Math.max(0, ...lines.map((l) => ctx.measureText(l).width));
    return { size: minS, lines, height: lines.length * minS * lh, ok: widest <= maxW && lines.length * minS * lh <= maxH, fontFn, lh };
  }

  // Same as fit(), but only accepts sizes where every given line stays on one line.
  function fitNoWrap(ctx, paragraphs, fontFn, maxW, maxH, maxS, minS, lh) {
    for (let s = maxS; s >= minS; s -= 2) {
      ctx.font = fontFn(s);
      const h = paragraphs.length * s * lh;
      if (h <= maxH && paragraphs.every((p) => ctx.measureText(p).width <= maxW))
        return { size: s, lines: paragraphs.slice(), height: h, ok: true, fontFn, lh };
    }
    return null;
  }

  /* ---------- content model ---------- */
  // st: { sh (shloka obj), script: te|dev|en, meaning: te|en|both|none, mTe, mEn, theme, brand, chapterName{te,en} }
  function texts(st) {
    if (st.custom) {
      const c = st.custom, all = c.head + " " + c.lines.join(" ") + " " + c.ref;
      const isEn = !/[ఀ-౿]/.test(all);
      const mTe = (st.meaning === "te" || st.meaning === "both") ? (st.mTe || "") : "";
      const mEn = (st.meaning === "en" || st.meaning === "both") ? (st.mEn || "") : "";
      return { isEn, custom: true, title: c.head || (isEn ? "Bhagavad Gita" : "శ్రీమద్భగవద్గీత"), chip: c.ref || "", chName: "",
        speaker: "", shLines: c.lines, shFont: (s) => FONTS.te(s, 600), mTe, mEn, mLabel: isEn ? "Meaning" : (mTe ? "భావం" : "Meaning") };
    }
    const sh = st.sh;
    const isEn = st.script === "en" && st.meaning === "en";
    const shLines = st.script === "dev" ? sh.dev : st.script === "en" ? sh.en : sh.te;
    const speaker = st.script === "dev" ? sh.sp : st.script === "en" ? sh.sp_en : sh.sp_te;
    const mTe = (st.meaning === "te" || st.meaning === "both") ? (st.mTe || "") : "";
    const mEn = (st.meaning === "en" || st.meaning === "both") ? (st.mEn || "") : "";
    return {
      isEn,
      title: isEn ? "Bhagavad Gita" : "శ్రీమద్భగవద్గీత",
      chip: isEn ? `Chapter ${sh.c} · Verse ${sh.v}` : `అధ్యాయం ${sh.c} · శ్లోకం ${sh.v}`,
      chName: isEn ? (st.chapterName?.en || "") : (st.chapterName?.te || ""),
      speaker, shLines,
      shFont: st.script === "dev" ? FONTS.dev : st.script === "en" ? FONTS.iast : (s) => FONTS.te(s, 600),
      mTe, mEn,
      mLabel: isEn ? "Meaning" : (mTe ? "భావం" : "Meaning"),
    };
  }

  const BOX = { x: 90, w: 900, top: 380, bottom: 1500 };
  const SONG_TOP = 1318;

  function layout(ctx, st) {
    // Try roomy first; if something does not fit, give the shloka less room and allow smaller meaning text.
    let L = null;
    for (const [frac, shrink] of [[0.46, 0], [0.38, 4], [0.32, 8]]) {
      L = layoutPass(ctx, st, frac, shrink);
      if (L.ok) break;
    }
    return L;
  }

  function layoutPass(ctx, st, frac, shrink) {
    const T = texts(st);
    const innerW = BOX.w - 60;
    const bottom = st.song ? SONG_TOP - 20 : BOX.bottom;
    const avail = bottom - BOX.top;
    const hasM = !!(T.mTe || T.mEn);
    const spH = T.speaker ? 56 : 0;
    const shMaxH = (hasM ? avail * frac : avail * 0.8) - spH, shMaxS = hasM ? 64 : 78;
    const sh = fitNoWrap(ctx, T.shLines, T.shFont, innerW, shMaxH, shMaxS, 42 - shrink, 1.55)
            || fit(ctx, T.shLines, T.shFont, innerW, shMaxH, shMaxS, 30 - shrink, 1.55);
    if (!sh.ok && T.custom) Object.assign(sh, fit(ctx, T.shLines, T.shFont, innerW, shMaxH, 30, 22, 1.45));
    let mTe = null, mEn = null;
    const gap = 110;                                   // ornament + label between shloka and meaning
    if (hasM) {
      const left = avail - (sh.height + spH + 60) - gap;
      if (T.mTe && T.mEn) {
        mTe = fit(ctx, [T.mTe], (s) => FONTS.teSans(s, 600), innerW, left * 0.55, 46, 24 - shrink, 1.5);
        mEn = fit(ctx, [T.mEn], (s) => FONTS.en(s, 500), innerW, left - mTe.height - 24, 40, 22 - shrink, 1.45);
      } else if (T.mTe) mTe = fit(ctx, [T.mTe], (s) => FONTS.teSans(s, 600), innerW, left, 50, 26 - shrink, 1.5);
      else mEn = fit(ctx, [T.mEn], (s) => FONTS.en(s, 500), innerW, left, 46, 24 - shrink, 1.45);
    }
    const shBoxH = sh.height + spH + 60;
    const mH = hasM ? gap + (mTe ? mTe.height : 0) + (mEn ? mEn.height : 0) + (mTe && mEn ? 24 : 0) : 0;
    const total = shBoxH + mH;
    const y0 = BOX.top + Math.max(0, (avail - total) / 2);
    const ok = sh.ok && (!mTe || mTe.ok) && (!mEn || mEn.ok) && total <= avail + 1;
    return { T, sh, mTe, mEn, spH, shBoxH, y0, ok, innerW };
  }

  /* ---------- drawing helpers ---------- */
  const ease = (x) => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function drawWheel(ctx, cx, cy, r, ang, color) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang); ctx.strokeStyle = color; ctx.fillStyle = color;
    ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, r - 26, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.16, Math.sin(a) * r * 0.16);
      ctx.lineTo(Math.cos(a) * (r - 26), Math.sin(a) * (r - 26)); ctx.stroke();
      ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawLotus(ctx, cx, cy, s, color, alpha) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(cx, cy); ctx.fillStyle = color;
    const petal = (rot, len, wid) => { ctx.save(); ctx.rotate(rot); ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(wid, -len * 0.55, 0, -len); ctx.quadraticCurveTo(-wid, -len * 0.55, 0, 0); ctx.fill(); ctx.restore(); };
    petal(0, 46 * s, 16 * s); petal(-0.55, 38 * s, 13 * s); petal(0.55, 38 * s, 13 * s); petal(-1.1, 28 * s, 10 * s); petal(1.1, 28 * s, 10 * s);
    ctx.fillRect(-120 * s - 30, 4, 120 * s, 3); ctx.fillRect(30, 4, 120 * s, 3);
    ctx.restore();
  }

  const PARTICLES = Array.from({ length: 34 }, (_, i) => {
    const r = (n) => { const x = Math.sin((i + 1) * 9301 + n * 49297) * 233280; return x - Math.floor(x); };
    return { x: r(1) * W, y: r(2) * H, sp: 18 + r(3) * 40, rad: 2 + r(4) * 4, a: 0.25 + r(5) * 0.55, ph: r(6) * 6.28 };
  });

  let qrCache = { link: "", img: null };
  function qrCanvas(link) {
    if (!link || typeof qrcode === "undefined") return null;
    if (qrCache.link === link) return qrCache.img;
    try {
      const q = qrcode(0, "M"); q.addData(link); q.make();
      const n = q.getModuleCount(), cell = 8, pad = 4 * cell, size = n * cell + pad * 2;
      const c = document.createElement("canvas"); c.width = c.height = size;
      const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, size, size); x.fillStyle = "#111";
      for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect(pad + k * cell, pad + r * cell, cell, cell);
      qrCache = { link, img: c };
      return c;
    } catch (e) { qrCache = { link, img: null }; return null; }
  }

  /* ---------- one frame ---------- */
  function draw(ctx, st, t, L) {
    const th = THEMES[st.theme] || THEMES.saffron;
    const T = L.T;
    ctx.save();
    ctx.textBaseline = "alphabetic";

    // background
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, th.bg[0]); g.addColorStop(0.45, th.bg[1]); g.addColorStop(1, th.bg[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // rays
    ctx.save(); ctx.translate(540, 250); ctx.rotate(t * 0.04);
    for (let i = 0; i < 12; i++) {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1500, (i / 12) * Math.PI * 2 - 0.07, (i / 12) * Math.PI * 2 + 0.07); ctx.closePath();
      ctx.fillStyle = `rgba(${th.glow},0.045)`; ctx.fill();
    }
    ctx.restore();
    const pulse = 0.5 + 0.5 * Math.sin(t * 1.4);
    const sun = ctx.createRadialGradient(540, 250, 20, 540, 250, 620 + pulse * 40);
    sun.addColorStop(0, `rgba(${th.glow},0.32)`); sun.addColorStop(0.5, `rgba(${th.glow},0.08)`); sun.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sun; ctx.fillRect(0, 0, W, H);

    drawWheel(ctx, 540, 250, 250, t * 0.12, `rgba(${th.glow},0.13)`);

    // particles (time based, same speed on every screen)
    for (const p of PARTICLES) {
      const y = ((p.y - p.sp * t) % H + H) % H, x = p.x + Math.sin(t * 0.6 + p.ph) * 14;
      ctx.beginPath(); ctx.arc(x, y, p.rad, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${th.glow},${p.a * (0.6 + 0.4 * Math.sin(t * 2 + p.ph))})`; ctx.fill();
    }

    // frame
    ctx.strokeStyle = `rgba(${th.glow},0.55)`; ctx.lineWidth = 3; ctx.strokeRect(34, 34, W - 68, H - 68);
    ctx.strokeStyle = `rgba(${th.glow},0.25)`; ctx.lineWidth = 1.5; ctx.strokeRect(48, 48, W - 96, H - 96);
    for (const [cx, cy] of [[34, 34], [W - 34, 34], [34, H - 34], [W - 34, H - 34]]) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI / 4); ctx.fillStyle = th.accent; ctx.fillRect(-9, -9, 18, 18); ctx.restore();
    }

    // header
    ctx.textAlign = "center";
    ctx.fillStyle = th.gold; ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 16;
    let ts = 72; ctx.font = T.isEn ? FONTS.en(70, 700) : FONTS.te(ts, 700);
    while (ctx.measureText(T.title).width > 940 && ts > 36) { ts -= 2; ctx.font = T.isEn ? FONTS.en(ts, 700) : FONTS.te(ts, 700); }
    ctx.fillText(T.title, 540, 190);
    ctx.shadowBlur = 0;
    if (T.chip) {
      let cs = 38; ctx.font = T.isEn ? FONTS.en(cs, 600) : FONTS.teSans(cs, 700);
      while (ctx.measureText(T.chip).width > 860 && cs > 24) { cs -= 2; ctx.font = T.isEn ? FONTS.en(cs, 600) : FONTS.teSans(cs, 700); }
      const cw = ctx.measureText(T.chip).width + 70;
      roundRect(ctx, 540 - cw / 2, 228, cw, 66, 33); ctx.fillStyle = th.accent; ctx.fill();
      ctx.fillStyle = "#1a0d04"; ctx.fillText(T.chip, 540, 274);
    }
    if (T.chName) {
      ctx.font = T.isEn ? FONTS.en(30, 500) : FONTS.teSans(30, 600);
      ctx.fillStyle = "rgba(255,255,255,0.82)"; ctx.fillText(T.chName, 540, 340);
    }

    // shloka box
    const nLines = L.sh.lines.length + (T.speaker ? 1 : 0);
    const step = Math.min(0.55, 3.2 / Math.max(1, nLines));       // all lines visible within ~4 s
    const fadeLine = (i) => ease((t - 0.4 - i * step) / 0.6);
    let y = L.y0;
    roundRect(ctx, BOX.x, y, BOX.w, L.shBoxH, 28);
    ctx.fillStyle = "rgba(0,0,0,0.28)"; ctx.fill();
    ctx.strokeStyle = `rgba(${th.glow},0.6)`; ctx.lineWidth = 2.5; ctx.stroke();
    y += 30;
    if (T.speaker) {
      ctx.globalAlpha = fadeLine(0);
      ctx.font = L.T.shFont(32); ctx.fillStyle = th.gold; ctx.fillText(T.speaker, 540, y + 36); y += L.spH;
    }
    const sh = L.sh;
    ctx.font = sh.fontFn(sh.size); ctx.fillStyle = "#fffaf0"; ctx.shadowColor = "rgba(0,0,0,.7)"; ctx.shadowBlur = 10;
    sh.lines.forEach((line, i) => {
      ctx.globalAlpha = fadeLine(i + (T.speaker ? 1 : 0));
      y += sh.size * sh.lh;
      ctx.fillText(line, 540, y - sh.size * (sh.lh - 1) * 0.5 - sh.size * 0.12);
    });
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    y = L.y0 + L.shBoxH;

    // meaning
    if (L.mTe || L.mEn) {
      const a = ease((t - 0.6 - nLines * step) / 0.8);
      ctx.globalAlpha = a;
      drawLotus(ctx, 540, y + 62, 1, th.accent, 0.95 * a);
      ctx.globalAlpha = a;
      ctx.font = T.isEn ? FONTS.en(30, 600) : FONTS.teSans(30, 700); ctx.fillStyle = th.gold;
      ctx.fillText(T.mLabel, 540, y + 100);
      y += 110;
      const block = (m, color) => {
        ctx.font = m.fontFn(m.size); ctx.fillStyle = color;
        for (const line of m.lines) { y += m.size * m.lh; ctx.fillText(line, 540, y - m.size * (m.lh - 1) * 0.5 - m.size * 0.12); }
      };
      ctx.shadowColor = "rgba(0,0,0,.65)"; ctx.shadowBlur = 8;
      if (L.mTe) block(L.mTe, "#ffffff");
      if (L.mTe && L.mEn) y += 24;
      if (L.mEn) block(L.mEn, L.mTe ? "rgba(255,240,220,0.9)" : "#ffffff");
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    }

    // song strip: label, song name and 24 bars that move with the music
    if (st.song) {
      const y0 = SONG_TOP;
      ctx.fillStyle = `rgba(${th.glow},0.4)`; ctx.fillRect(200, y0, 680, 2);
      const n = 24, bw = 10, gap = 8, x0 = 540 - (n * (bw + gap) - gap) / 2;
      for (let i = 0; i < n; i++) {
        const v = st.bars ? st.bars[i] : 0.25 + 0.55 * Math.abs(Math.sin(t * 3.2 + i * 0.45));
        const h = 8 + v * 66;
        ctx.fillStyle = th.accent; roundRect(ctx, x0 + i * (bw + gap), y0 + 52 - h / 2, bw, h, 4); ctx.fill();
      }
      ctx.textAlign = "center";
      ctx.font = T.isEn ? FONTS.en(26, 500) : FONTS.teSans(26, 600); ctx.fillStyle = "rgba(255,255,255,0.7)";
      ctx.fillText(T.isEn ? "🎵 Song" : "🎵 భక్తి గీతం", 540, y0 + 122);
      let ss = 42; ctx.font = FONTS.teSans(ss, 700);
      while (ctx.measureText(st.song).width > 900 && ss > 24) { ss -= 2; ctx.font = FONTS.teSans(ss, 700); }
      ctx.fillStyle = th.gold; ctx.fillText(st.song, 540, y0 + 176);
    }

    // brand zone
    const b = st.brand || {};
    const qr = qrCanvas(b.qr);
    const hasLogo = b.logoImg && b.logoImg.complete && b.logoImg.naturalWidth > 0;
    const zoneTop = 1560;
    ctx.fillStyle = `rgba(${th.glow},0.35)`; ctx.fillRect(140, zoneTop - 22, 800, 2);
    let tx = 540, align = "center", maxTW = 860;
    if (hasLogo || qr) {
      tx = hasLogo ? 290 : 100; align = "left"; maxTW = (qr ? 760 : 960) - tx;
    }
    if (hasLogo) {
      ctx.save(); ctx.beginPath(); ctx.arc(170, zoneTop + 120, 88, 0, Math.PI * 2); ctx.closePath(); ctx.clip();
      const im = b.logoImg, s = Math.max(176 / im.naturalWidth, 176 / im.naturalHeight);
      ctx.drawImage(im, 170 - im.naturalWidth * s / 2, zoneTop + 120 - im.naturalHeight * s / 2, im.naturalWidth * s, im.naturalHeight * s);
      ctx.restore();
      ctx.strokeStyle = th.accent; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(170, zoneTop + 120, 88, 0, Math.PI * 2); ctx.stroke();
    }
    if (qr) {
      const qs = 230, qx = W - 90 - qs, qy = zoneTop + 8;
      roundRect(ctx, qx - 8, qy - 8, qs + 16, qs + 16, 14); ctx.fillStyle = "#fff"; ctx.fill();
      ctx.imageSmoothingEnabled = false; ctx.drawImage(qr, qx, qy, qs, qs); ctx.imageSmoothingEnabled = true;
    }
    ctx.textAlign = align;
    const fitLine = (text, fontFn, size, minSize) => { let s = size; ctx.font = fontFn(s); while (ctx.measureText(text).width > maxTW && s > minSize) { s -= 2; ctx.font = fontFn(s); } };
    let by = zoneTop + 70;
    if (b.name) { fitLine(b.name, (s) => FONTS.teSans(s, 700), 52, 30); ctx.fillStyle = "#fff"; ctx.fillText(b.name, tx, by); by += 60; }
    if (b.handle) { fitLine(b.handle, (s) => FONTS.en(s, 600), 36, 24); ctx.fillStyle = th.gold; ctx.fillText(b.handle, tx, by); by += 56; }
    if (b.cta) { fitLine(b.cta, (s) => FONTS.teSans(s, 600), 34, 22); ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.fillText(b.cta, tx, by); }

    ctx.textAlign = "center"; ctx.font = FONTS.en(22, 500); ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.fillText(st.custom ? (st.custom.ref || "") : `Bhagavad Gita ${st.sh.c}.${st.sh.v}`, 540, H - 62);
    ctx.restore();
  }

  window.GitaRenderer = { W, H, THEMES, FONTS, layout, draw, fit, wrap, texts, BOX, SONG_TOP };
})();
