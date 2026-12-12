/* Gita Shorts Studio — app logic (UI, state, sound, recording). */
(function () {
  const R = window.GitaRenderer;
  const $ = (id) => document.getElementById(id);
  const STORE = "gss_v1";
  const params = new URLSearchParams(location.search);
  const TEST_DUR = parseFloat(params.get("testdur")) || 0;

  const I18N = {
    te: {
      title: "గీతా షార్ట్స్ స్టూడియో", subtitle: "భగవద్గీత షార్ట్స్ — తెలుగు & ఇంగ్లీష్ — ఉచితం",
      make: "🎬 వీడియో తయారు చేయి", png: "🖼️ చిత్రం", download: "⬇️ డౌన్‌లోడ్", share: "📤 షేర్",
      s1: "1 · శ్లోకం ఎంచుకోండి", chapter: "అధ్యాయం", shloka: "శ్లోకం", today: "🌅 నేటి శ్లోకం", random: "🔀 ఏదైనా",
      topicsHint: "విషయం వారీగా ప్రసిద్ధ శ్లోకాలు:", searchPh: "వెతకండి: కర్మ, మనసు, 2.47 …",
      s2: "2 · భాష", script: "శ్లోకం ఏ లిపిలో", meaning: "భావం", both: "రెండూ", none: "వద్దు",
      noMeaning: "ఈ శ్లోకానికి భావం ఇంకా చేర్చలేదు. కింద మీ సొంత భావం రాయవచ్చు.",
      ownMeaning: "✍️ మీ సొంత భావం రాయండి (ఐచ్ఛికం)",
      s3: "3 · రూపం", duration: "వీడియో నిడివి",
      s4: "4 · మీ ఛానల్ (ఈ ఫోన్‌లో సేవ్ అవుతుంది)", logo: "లోగో (గుండ్రని చిత్రం)", removeLogo: "లోగో తీసివేయి",
      channel: "ఛానల్ పేరు", handle: "హ్యాండిల్ / వెబ్‌సైట్", cta: "వీడియోపై సందేశం", qrLink: "QR కోడ్ లింక్ (ఉదా: మీ YouTube ఛానల్)",
      s5: "5 · శబ్దం & పాట", drone: "🎵 ప్రశాంత తంబుర", ownMusic: "📁 నా పాట", silent: "🔇 వద్దు", startAt: "ఇక్కడి నుండి", test: "▶ వినండి",
      libMusic: "🎶 సంగీతం", auto: "✨ ఆటో", selected: "ఎంచుకున్నది", newTune: "🔀 వేరే భాగం", nameOnVideo: "🏷️ పేరు వీడియోపై",
      volume: "🔊 శబ్దం", preparing: "🎶 సంగీతం లోడ్ అవుతోంది…", musicFail: "సంగీతం లోడ్ కాలేదు. ఇంటర్నెట్ చూసి మళ్ళీ ప్రయత్నించండి.", autoFor: "విషయానికి తగ్గది",
      musicMade: "నిజమైన కళాకారుల నిజమైన రికార్డింగ్‌లు — ఉచిత లైసెన్స్. క్రెడిట్ మీ క్యాప్షన్‌లో ఆటోమేటిక్‌గా వస్తుంది.", musicCredit: "సంగీతం",
      noEngine: "ఈ బ్రౌజర్‌లో సంగీతం తయారు చేయలేము. Chrome వాడండి.",
      musicHint: "మీకు హక్కు ఉన్న సంగీతం మాత్రమే వాడండి.",
      s6: "6 · YouTube క్యాప్షన్", copy: "📋 కాపీ", about: "గురించి & క్రెడిట్స్",
      inapp: "డౌన్‌లోడ్ చేయడానికి ఈ పేజీని Chrome / Safari లో తెరవండి: ⋮ లేదా ••• నొక్కి \"Open in browser\" ఎంచుకోండి.",
      ctaDefault: "🙏 లైక్ · షేర్ · సబ్‌స్క్రైబ్",
      songName: "పాట పేరు (వీడియోపై కనిపిస్తుంది)", songPh: "పాట పేరు టైప్ చేయండి / పేస్ట్ చేయండి…", searchYT: "▶ YT లో వెతుకు",
      suggestRow: "సూచించిన పాటలు", suggested: "💡 సూచించిన పాట / శ్లోక గానం:", useThis: "ఇది వాడు ↵", on: "ఆన్", off: "ఆఫ్",
      soundType: "వీడియోలో శబ్దం", now: "ఇప్పుడు", clip: "క్లిప్", spanW: "నిడివి",
      playAll: "▶ పాట ప్లే", pause: "⏸ ఆపు", markStart: "🎯 ప్రారంభం గుర్తించు", startSet: "✅ సెట్ అయింది!", stop: "⏹ ఆపు",
      needMusic: "ముందుగా మీ పాట ఫైల్ ఎంచుకోండి.", customTitle: "✍️ మీ సొంత వచనం టైప్ చేయండి (ఏ శ్లోకమైనా / సందేశమైనా)",
      cHeadPh: "శీర్షిక (ఉదా: నేటి గీతా సందేశం)", cTextPh: "వచనం / శ్లోక పంక్తులు…", cRefPh: "ఆధారం (ఉదా: భగవద్గీత 2.47)",
      applyCustom: "⚡ ఈ వచనంతో తయారు చేయి", exitCustom: "↩ శ్లోకాలకు తిరిగి", needText: "ముందుగా వచనం టైప్ చేయండి.",
      recording: (s) => `🔴 రికార్డ్ అవుతోంది… ${s} సె. ఈ ట్యాబ్ మూసివేయకండి.`, ready: "✅ వీడియో సిద్ధం!", copied: "✅ కాపీ అయింది",
      noRec: "ఈ బ్రౌజర్ వీడియో తయారు చేయలేదు. Chrome వాడండి.", webmNote: "ఈ బ్రౌజర్ .webm ఫైల్ ఇస్తుంది. MP4 కోసం Chrome / Safari వాడండి.",
    },
    en: {
      title: "Gita Shorts Studio", subtitle: "Bhagavad Gita Shorts — Telugu & English — free",
      make: "🎬 Make Video", png: "🖼️ Image", download: "⬇️ Download", share: "📤 Share",
      s1: "1 · Choose a shloka", chapter: "Chapter", shloka: "Shloka", today: "🌅 Today's shloka", random: "🔀 Random",
      topicsHint: "Popular shlokas by topic:", searchPh: "Search: karma, mind, 2.47 …",
      s2: "2 · Language", script: "Shloka written in", meaning: "Meaning", both: "Both", none: "None",
      noMeaning: "Meaning for this shloka is not added yet. You can type your own below.",
      ownMeaning: "✍️ Write your own meaning (optional)",
      s3: "3 · Look", duration: "Video length",
      s4: "4 · Your channel (saved on this phone)", logo: "Logo (round image)", removeLogo: "Remove logo",
      channel: "Channel name", handle: "Handle / website", cta: "Message on video", qrLink: "QR code link (e.g. your YouTube channel)",
      s5: "5 · Sound & song", drone: "🎵 Calm drone", ownMusic: "📁 My song", silent: "🔇 None", startAt: "Start from", test: "▶ Preview",
      libMusic: "🎶 Music", auto: "✨ Auto", selected: "Selected", newTune: "🔀 Another part", nameOnVideo: "🏷️ Name on video",
      volume: "🔊 Volume", preparing: "🎶 Loading music…", musicFail: "Could not load the music. Check the internet and try again.", autoFor: "matches the topic",
      musicMade: "Real recordings by real musicians — free licences. The credit is added to your caption automatically.", musicCredit: "Music",
      noEngine: "This browser cannot make the music. Please use Chrome.",
      musicHint: "Use only music you have rights to.",
      s6: "6 · Caption for YouTube", copy: "📋 Copy", about: "About & credits",
      inapp: "To download, open this page in Chrome / Safari: tap ⋮ or ••• → \"Open in browser\".",
      ctaDefault: "🙏 Like · Share · Subscribe",
      songName: "Song name (shown on video)", songPh: "Type or paste song name…", searchYT: "▶ Search YT",
      suggestRow: "Suggested songs", suggested: "💡 Suggested song / chant:", useThis: "Use this ↵", on: "ON", off: "OFF",
      soundType: "Sound in the video", now: "Now", clip: "Clip", spanW: "Length",
      playAll: "▶ Play song", pause: "⏸ Pause", markStart: "🎯 Mark start", startSet: "✅ Start set!", stop: "⏹ Stop",
      needMusic: "Choose your song file first.", customTitle: "✍️ Type your own text (any shloka / message)",
      cHeadPh: "Heading (e.g. Today's Gita message)", cTextPh: "Text / shloka lines…", cRefPh: "Reference (e.g. Bhagavad Gita 2.47)",
      applyCustom: "⚡ Make from this text", exitCustom: "↩ Back to shlokas", needText: "Type some text first.",
      recording: (s) => `🔴 Recording… ${s}s left. Keep this tab open.`, ready: "✅ Video ready!", copied: "✅ Copied",
      noRec: "This browser cannot make videos. Please use Chrome.", webmNote: "This browser gives a .webm file. Use Chrome / Safari for MP4.",
    },
  };

  const DEFAULTS = { uiLang: "te", script: "te", meaning: "both", theme: "saffron", dur: 30, sound: "lib", music: "auto", vol: 0.9, part: 0, song: "", suggest: true,
    brand: { name: "", handle: "", cta: "", qr: "", logo: "" }, last: { c: 2, v: 47 } };

  let S = load();
  let DATA = null, MEAN = null, cur = null, L = null, animStart = performance.now(), recording = false, customMode = false;
  const cv = $("cv"), ctx = cv.getContext("2d");
  const logoImg = new Image();

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE) || "{}");
      if (s.sound === "drone") s.sound = "lib";                                   // old settings from earlier versions
      delete s.bells; delete s.tune;
      return { ...DEFAULTS, ...s, brand: { ...DEFAULTS.brand, ...(s.brand || {}) } };
    }
    catch (e) { return JSON.parse(JSON.stringify(DEFAULTS)); }
  }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { /* storage full: ignore */ } }
  const tr = (k) => (I18N[S.uiLang] || I18N.en)[k];

  /* ---------- UI language ---------- */
  function applyUiLang() {
    document.documentElement.lang = S.uiLang;
    document.querySelectorAll("[data-i18n]").forEach((el) => { const v = tr(el.dataset.i18n); if (typeof v === "string") el.textContent = v; });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = tr(el.dataset.i18nPh); });
    $("uiTe").classList.toggle("active", S.uiLang === "te"); $("uiEn").classList.toggle("active", S.uiLang === "en");
    $("brandCta").placeholder = tr("ctaDefault");
    fillChapters(); buildTopics(); buildThemes(); updateMeaningNote();
    if (DATA) { paintSuggest(); paintPlayBtns(); paintStyles(); }
  }

  /* ---------- data ---------- */
  const key = (c, v) => `${c}.${v}`;
  function find(c, v) { return DATA.find((s) => s.c === c && s.v === v); }
  function chName(c) { return MEAN.chapters[String(c)] || { te: "", en: "" }; }

  function fillChapters() {
    const sel = $("selChapter"); const keep = cur ? cur.c : S.last.c; sel.innerHTML = "";
    for (let c = 1; c <= 18; c++) {
      const o = document.createElement("option"); o.value = c;
      o.textContent = `${c}. ${S.uiLang === "te" ? chName(c).te : chName(c).en}`; sel.appendChild(o);
    }
    sel.value = keep;
  }
  function fillVerses(c) {
    const sel = $("selVerse"); sel.innerHTML = "";
    DATA.filter((s) => s.c === c).forEach((s) => {
      const o = document.createElement("option"); o.value = s.v;
      o.textContent = `${s.v}${MEAN.meanings[key(s.c, s.v)] ? " ★" : ""}`; sel.appendChild(o);
    });
  }

  function select(c, v) {
    const s = find(c, v); if (!s) return;
    cur = s; S.last = { c, v }; save(); customMode = false;
    $("selChapter").value = c; fillVerses(c); $("selVerse").value = v;
    $("ownTe").value = ""; $("ownEn").value = "";
    updateMeaningNote(); paintSuggest(); paintStyles(); relayout(true);
  }

  function meaningFor(s) {
    const m = customMode ? {} : (MEAN.meanings[key(s.c, s.v)] || {});
    const ownTe = $("ownTe").value.trim(), ownEn = $("ownEn").value.trim();
    return { te: ownTe || m.te || "", en: ownEn || m.en || "" };
  }
  function updateMeaningNote() {
    if (!cur) return;
    const has = !!MEAN.meanings[key(cur.c, cur.v)];
    $("meaningNote").classList.toggle("hidden", has || S.meaning === "none");
    $("meaningNote").textContent = tr("noMeaning");
  }

  /* ---------- render state ---------- */
  function renderState() {
    const m = meaningFor(cur);
    return { sh: cur, script: S.script, meaning: S.meaning, mTe: m.te, mEn: m.en, theme: S.theme,
      chapterName: chName(cur.c), brand: { ...S.brand, cta: S.brand.cta || tr("ctaDefault"), logoImg },
      song: (S.song || "").trim(), bars: barLevels(), custom: customMode ? customText() : null };
  }
  function relayout(restart) {
    if (!cur) return;
    L = R.layout(ctx, renderState());
    if (restart) animStart = performance.now();
    updateCaption();
  }
  function frame(now) {
    if (cur && L) {
      const t = (now - animStart) / 1000;
      R.draw(ctx, renderState(), t, L);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- pickers ---------- */
  const App = {};
  App.onChapter = () => { const c = +$("selChapter").value; select(c, 1); };
  App.onVerse = () => select(cur.c, +$("selVerse").value);
  App.step = (d) => { const i = DATA.indexOf(cur); const n = DATA[(i + d + DATA.length) % DATA.length]; select(n.c, n.v); };
  App.random = () => { const pool = Object.keys(MEAN.meanings); const k = pool[Math.floor(Math.random() * pool.length)].split("."); select(+k[0], +k[1]); };
  App.today = () => {
    const pool = Object.keys(MEAN.meanings);                       // shlokas that have meanings
    const istDay = Math.floor((Date.now() + 5.5 * 3600e3) / 86400e3);  // changes at midnight IST
    const k = pool[istDay % pool.length].split("."); select(+k[0], +k[1]);
  };
  App.redraw = () => relayout(false);

  function chip(label, onClick, active) {
    const b = document.createElement("button"); b.className = "chip" + (active ? " active" : ""); b.textContent = label; b.onclick = onClick; return b;
  }
  let activeTopic = "";
  function buildTopics() {
    const box = $("topicChips"); box.innerHTML = "";
    Object.entries(MEAN.topics).forEach(([id, t]) => box.appendChild(chip(S.uiLang === "te" ? t.te : t.en, () => { activeTopic = activeTopic === id ? "" : id; buildTopics(); }, activeTopic === id)));
    const list = $("topicList"); list.innerHTML = "";
    if (!activeTopic) return;
    Object.entries(MEAN.meanings).filter(([, m]) => m.t.includes(activeTopic)).forEach(([k, m]) => {
      const txt = (S.uiLang === "te" ? m.te : m.en);
      list.appendChild(chip(`${k} · ${txt.slice(0, 28)}…`, () => { const [c, v] = k.split(".").map(Number); select(c, v); }));
    });
  }
  function buildThemes() {
    const box = $("themeChips"); box.innerHTML = "";
    Object.entries(R.THEMES).forEach(([id, th]) => box.appendChild(chip(S.uiLang === "te" ? th.name.te : th.name.en, () => { S.theme = id; save(); buildThemes(); relayout(false); }, S.theme === id)));
  }

  const strip = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  App.onSearch = () => {
    const q = $("search").value.trim(); const box = $("searchResults"); box.innerHTML = "";
    if (!q) return;
    const m = q.match(/^(\d{1,2})\s*[.:\s-]\s*(\d{1,2})$/);
    if (m && find(+m[1], +m[2])) { box.appendChild(chip(`${+m[1]}.${+m[2]}`, () => select(+m[1], +m[2]), true)); return; }
    const qq = strip(q); let n = 0;
    for (const s of DATA) {
      const mm = MEAN.meanings[key(s.c, s.v)] || {};
      const hay = strip([s.en.join(" "), s.te.join(" "), mm.te || "", mm.en || "", (mm.t || []).join(" ")].join(" "));
      if (hay.includes(qq)) { box.appendChild(chip(`${s.c}.${s.v} · ${(mm.te && S.uiLang === "te" ? mm.te : mm.en || s.en[0]).slice(0, 26)}…`, () => select(s.c, s.v))); if (++n >= 40) break; }
    }
  };

  /* ---------- segmented controls ---------- */
  function seg(id, field, after) {
    const el = $(id);
    const paint = () => el.querySelectorAll("button").forEach((b) => b.classList.toggle("active", String(S[field]) === b.dataset.v));
    el.querySelectorAll("button").forEach((b) => b.onclick = () => { S[field] = field === "dur" ? +b.dataset.v : b.dataset.v; save(); paint(); after && after(); });
    paint();
  }

  /* ---------- brand ---------- */
  function fillBrand() {
    $("brandName").value = S.brand.name; $("brandHandle").value = S.brand.handle; $("brandCta").value = S.brand.cta; $("brandQr").value = S.brand.qr;
    if (S.brand.logo) logoImg.src = S.brand.logo;
  }
  App.onBrand = () => {
    S.brand.name = $("brandName").value.trim(); S.brand.handle = $("brandHandle").value.trim();
    S.brand.cta = $("brandCta").value.trim(); S.brand.qr = $("brandQr").value.trim(); save(); relayout(false);
  };
  App.onLogo = (e) => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image();
    img.onload = () => {                       // shrink to 320px so it fits in phone storage
      const s = 320 / Math.max(img.width, img.height), c = document.createElement("canvas");
      c.width = Math.round(img.width * Math.min(1, s)); c.height = Math.round(img.height * Math.min(1, s));
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      S.brand.logo = c.toDataURL("image/png"); save(); logoImg.src = S.brand.logo; URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(f);
  };
  App.clearLogo = () => { S.brand.logo = ""; save(); logoImg.removeAttribute("src"); $("logoFile").value = ""; };
  logoImg.onload = () => relayout(false);

  /* ---------- sound ---------- */
  let actx = null, musicEl = null, musicNode = null, musicGain = null, analyser = null, bins = null, monitorOn = false;
  function audio() {
    if (!actx) {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      analyser = actx.createAnalyser(); analyser.fftSize = 64; analyser.smoothingTimeConstant = 0.7;
      bins = new Uint8Array(analyser.frequencyBinCount); analyser.connect(actx.destination);
    }
    return actx;
  }
  // 24 bar heights (0..1) from the music that is playing; null = nothing playing (bars move gently)
  function barLevels() {
    if (!analyser || !monitorOn) return null;
    analyser.getByteFrequencyData(bins);
    return Array.from({ length: 24 }, (_, i) => bins[Math.min(bins.length - 1, i + 1)] / 255);
  }

  /* ---------- music library: real recordings (music.js + music/tracks.json) ---------- */
  const M = window.GitaMusic;
  let musicReady = false;
  function topicOf() { const m = !customMode && cur && MEAN.meanings[key(cur.c, cur.v)]; return m && m.t ? m.t[0] : ""; }
  function styleNow() {
    if (!musicReady) return "";
    return S.music !== "auto" && M.byId(S.music) ? S.music : M.autoFor(customMode ? "" : topicOf(), cur && cur.c, cur && cur.v);
  }
  const tName = (t) => (S.uiLang === "te" ? t.te : t.en);
  let libBuf = null, libKey = "", libGain = null;
  async function libBuffer(secs) {
    if (!musicReady) await M.load().then(() => { musicReady = true; });
    const id = styleNow(), k = [id, secs, S.part || 0].join("|");
    if (k === libKey && libBuf) return libBuf;
    const p = $("musicPrep"); p.textContent = tr("preparing"); p.classList.remove("hidden");
    await new Promise((r) => setTimeout(r, 30));                    // let the message paint first
    try { libBuf = await M.clip(audio(), id, secs, S.part || 0); libKey = k; }
    finally { p.classList.add("hidden"); }
    return libBuf;
  }
  function playBuffer(buf, outs) {
    const a = audio(), src = a.createBufferSource(), g = a.createGain();
    src.buffer = buf; g.gain.value = S.vol; src.connect(g); outs.forEach((o) => g.connect(o));
    src.start(); libGain = g;
    return () => { try { src.stop(); } catch (e) { } try { g.disconnect(); } catch (e) { } if (libGain === g) libGain = null; };
  }
  function paintStyles() {
    if (!musicReady) return;
    const box = $("styleChips"); box.innerHTML = "";
    box.appendChild(chip(tr("auto"), () => pickStyle("auto"), S.music === "auto"));
    M.cats().forEach((c) => {
      const items = M.list().filter((t) => t.cat === c.id); if (!items.length) return;
      const h = document.createElement("div"); h.className = "cat-label"; h.textContent = `${c.e} ${S.uiLang === "te" ? c.te : c.en}`; box.appendChild(h);
      items.forEach((t) => box.appendChild(chip(tName(t), () => pickStyle(t.id), S.music === t.id)));
    });
    const t = M.byId(styleNow());
    $("styleLbl").textContent = t ? (S.music === "auto" ? `${tr("auto")} → ` : "") + `${tName(t)} — ${t.who} · ${t.lic}` : "—";
    updateCaption();
  }
  function pickStyle(id) {
    S.music = id; S.part = 0; save(); stopAllPlay(); paintStyles();
    if (id !== "auto") M.preload(audio(), id);
  }
  App.newTune = () => { S.part = (S.part || 0) + 1; save(); stopAllPlay(); App.testMusic(); };
  App.styleToSong = () => { const t = M.byId(styleNow()); if (!t) return; $("songName").value = `${tName(t)} · ${t.who}`; App.onSong(); };
  function paintCredits() {
    const box = $("musicCredits"); if (!box || !musicReady) return; box.innerHTML = "";
    M.list().forEach((t) => {
      const li = document.createElement("li"); const a = document.createElement("a");
      a.href = t.src; a.target = "_blank"; a.rel = "noopener"; a.textContent = `${t.en} — ${t.who}`;
      li.appendChild(a);
      if (t.src2) { const b = document.createElement("a"); b.href = t.src2; b.target = "_blank"; b.rel = "noopener"; b.textContent = " + " + t.orig2; li.appendChild(b); }
      li.appendChild(document.createTextNode(` · ${t.lic}${t.edited ? " (trimmed, volume levelled)" : ""}`)); box.appendChild(li);
    });
  }
  App.onVol = () => {
    S.vol = +$("vol").value; save();
    const a = actx; if (!a) return;
    if (libGain) libGain.gain.setValueAtTime(S.vol, a.currentTime);
    if (musicGain && !recording) musicGain.gain.setValueAtTime(S.vol, a.currentTime);
  };

  const span = () => TEST_DUR || S.dur;
  const fmt = (x) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, "0")}`;
  let trimStart = 0, playMode = "", stopTimer = null, libStop = null;

  App.onMusic = (e) => {
    const f = e.target.files[0]; if (!f) return;
    stopAllPlay();
    if (musicEl) { musicEl.pause(); try { musicNode.disconnect(); } catch (er) { } }
    const a = audio();
    musicEl = new Audio(); musicEl.src = URL.createObjectURL(f); musicEl.preload = "auto";
    musicEl.ontimeupdate = () => { $("nowLbl").textContent = fmt(musicEl.currentTime); };
    musicEl.onloadedmetadata = () => { trimStart = 0; clampTrim(); };
    musicEl.onended = () => { if (playMode === "all") stopAllPlay(); };
    musicNode = a.createMediaElementSource(musicEl); musicGain = a.createGain(); musicGain.gain.value = S.vol;
    musicNode.connect(musicGain); musicGain.connect(analyser);
  };
  function clampTrim() {
    const max = musicEl && isFinite(musicEl.duration) ? Math.max(0, musicEl.duration - span()) : 0;
    trimStart = Math.min(Math.max(0, trimStart), max);
    const r = $("musicStart"); r.max = max; r.value = trimStart;
    $("clipLbl").textContent = `${fmt(trimStart)} ➔ ${fmt(trimStart + span())}`;
    $("spanLbl").textContent = `${span()}s`;
  }
  App.onMusicStart = () => { trimStart = +$("musicStart").value; clampTrim(); };
  function paintPlayBtns() {
    $("btnPlayAll").textContent = playMode === "all" ? tr("pause") : tr("playAll");
    $("btnMark").textContent = tr("markStart");
    $("btnTest").textContent = playMode === "test" ? tr("stop") : tr("test");
    $("btnTest").classList.toggle("stopping", playMode === "test");
  }
  let playGen = 0;                                                  // bumps on every stop: a slow load that finishes late is ignored
  function stopAllPlay() {
    playGen++; clearTimeout(stopTimer);
    if (musicEl) musicEl.pause();
    if (libStop) { libStop(); libStop = null; }
    monitorOn = false; playMode = ""; if (DATA) paintPlayBtns();
  }
  App.playAll = async () => {
    if (!musicEl) { alert(tr("needMusic")); return; }
    if (playMode === "all") { stopAllPlay(); return; }
    stopAllPlay(); await audio().resume(); await musicEl.play();
    monitorOn = true; playMode = "all"; paintPlayBtns();
  };
  App.markStart = (btn) => {
    if (!musicEl) { alert(tr("needMusic")); return; }
    trimStart = musicEl.currentTime; clampTrim();
    btn.textContent = tr("startSet"); setTimeout(() => { btn.textContent = tr("markStart"); }, 1200);
  };
  App.testMusic = async () => {
    const a = audio(); await a.resume();
    if (playMode === "test") { stopAllPlay(); return; }
    stopAllPlay();
    if (S.sound === "lib") {
      if (!M) { alert(tr("noEngine")); return; }
      $("btnTest").disabled = true; const gen = playGen;
      let buf; try { buf = await libBuffer(span()); } catch (e) { console.warn(e); alert(tr("musicFail")); return; } finally { $("btnTest").disabled = false; }
      if (gen !== playGen) return;                                  // another recording was chosen meanwhile
      libStop = playBuffer(buf, [analyser]);
    }
    else if (S.sound === "file") { if (!musicEl) { alert(tr("needMusic")); return; } musicEl.currentTime = trimStart; await musicEl.play(); }
    else return;
    monitorOn = true; playMode = "test"; paintPlayBtns();
    stopTimer = setTimeout(stopAllPlay, span() * 1000);
  };

  /* ---------- song name, YouTube search, suggestions ---------- */
  function suggestionFor() {
    const songs = MEAN.songs || { default: ["Bhagavad Gita chanting"], topics: {} };
    if (customMode || !cur) return songs.default[songs.default.length - 1];
    const m = MEAN.meanings[key(cur.c, cur.v)];
    const list = (m && m.t && songs.topics[m.t[0]]) || songs.default;
    return list[(cur.c * 7 + cur.v) % list.length].replace("{c}", cur.c).replace("{v}", cur.v);
  }
  function paintSuggest() {
    $("suggestCard").classList.toggle("hidden", !S.suggest);
    $("suggestToggle").textContent = S.suggest ? tr("on") : tr("off");
    $("suggestToggle").classList.toggle("active", S.suggest);
    $("suggestName").textContent = suggestionFor();
  }
  App.onSong = () => { S.song = $("songName").value; save(); relayout(false); };
  App.searchYT = () => {
    const q = ($("songName").value.trim() || suggestionFor());
    window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, "_blank", "noopener");
  };
  App.toggleSuggest = () => { S.suggest = !S.suggest; save(); paintSuggest(); };
  App.useSuggest = () => { $("songName").value = suggestionFor(); App.onSong(); };

  /* ---------- own text ---------- */
  function customText() {
    const lines = $("cText").value.split("\n").map((x) => x.trim()).filter(Boolean);
    return { head: $("cHead").value.trim(), lines, ref: $("cRef").value.trim() };
  }
  App.applyCustom = () => {
    if (!customText().lines.length) { alert(tr("needText")); return; }
    customMode = true; updateMeaningNote(); paintSuggest(); paintStyles(); relayout(true);
  };
  App.exitCustom = () => { if (customMode) select(cur.c, cur.v); };
  App.onCustomInput = () => { if (customMode) { if (!customText().lines.length) return; relayout(false); } };

  function soundUi() {
    $("fileMusicBox").classList.toggle("hidden", S.sound !== "file");
    $("libMusicBox").classList.toggle("hidden", S.sound !== "lib");
    $("volRow").classList.toggle("hidden", S.sound === "none");
    $("btnTest").classList.toggle("hidden", S.sound === "none");
    document.querySelectorAll(".file-only").forEach((b) => b.classList.toggle("hidden", S.sound !== "file"));
  }

  /* ---------- recording ---------- */
  function pickMime() {
    const list = ["video/mp4;codecs=avc1.42E01F,mp4a.40.2", "video/mp4;codecs=avc1,mp4a.40.2", "video/mp4",
      "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
    return list.find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || "";
  }
  let lastBlob = null, lastName = "";
  App.makeVideo = async () => {
    if (recording || !cur) return;
    if (!window.MediaRecorder || !cv.captureStream) { alert(tr("noRec")); return; }
    await document.fonts.ready; relayout(false);
    const secs = TEST_DUR || S.dur;
    stopAllPlay();
    let buf = null;
    if (S.sound === "lib") {
      if (!M) { alert(tr("noEngine")); return; }
      $("btnMake").disabled = true;
      try { buf = await libBuffer(secs); } catch (e) { console.warn(e); alert(tr("musicFail")); $("btnMake").disabled = false; return; }
    }
    const stream = cv.captureStream(30);
    let stopSound = () => {};
    if (S.sound !== "none") {
      const a = audio(); await a.resume();
      const dest = a.createMediaStreamDestination();
      if (S.sound === "lib") { stopSound = playBuffer(buf, [dest, analyser]); monitorOn = true; }
      else if (S.sound === "file" && musicEl) {
        musicGain.connect(dest); musicEl.currentTime = trimStart;
        const g = musicGain.gain; g.cancelScheduledValues(a.currentTime); g.setValueAtTime(S.vol, a.currentTime);
        g.setValueAtTime(S.vol, a.currentTime + Math.max(0, secs - 1.2)); g.linearRampToValueAtTime(0, a.currentTime + secs);
        await musicEl.play(); monitorOn = true;
        stopSound = () => { musicEl.pause(); try { musicGain.disconnect(dest); } catch (e) { }
          musicGain.gain.cancelScheduledValues(a.currentTime); musicGain.gain.setValueAtTime(S.vol, a.currentTime); };
      }
      dest.stream.getAudioTracks().forEach((tk) => stream.addTrack(tk));
    }
    const mime = pickMime();
    const rec = new MediaRecorder(stream, { mimeType: mime || undefined, videoBitsPerSecond: 8_000_000, audioBitsPerSecond: 128_000 });
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    const done = new Promise((res) => rec.onstop = res);
    recording = true; $("btnMake").disabled = true; $("resultBox").classList.add("hidden");
    const st = $("recStatus"); st.classList.remove("hidden");
    animStart = performance.now();
    rec.start(1000);
    let left = Math.ceil(secs); st.textContent = tr("recording")(left);
    const iv = setInterval(() => { left--; if (left > 0) st.textContent = tr("recording")(left); }, 1000);
    await new Promise((r) => setTimeout(r, secs * 1000));
    rec.stop(); clearInterval(iv); stopSound(); monitorOn = false;
    await done;
    stream.getTracks().forEach((tk) => tk.stop());
    const type = (rec.mimeType || mime || "video/webm").split(";")[0];
    const ext = type.includes("mp4") ? "mp4" : "webm";
    lastBlob = new Blob(chunks, { type });
    lastName = customMode ? `GitaShort_custom.${ext}` : `BhagavadGita_${cur.c}_${cur.v}_${S.meaning}.${ext}`;
    const url = URL.createObjectURL(lastBlob);
    $("resultVideo").src = url; $("btnDownload").href = url; $("btnDownload").download = lastName;
    $("fileNote").textContent = `${lastName} · ${(lastBlob.size / 1048576).toFixed(1)} MB` + (ext === "webm" ? " · " + tr("webmNote") : "");
    const file = new File([lastBlob], lastName, { type });
    $("btnShare").classList.toggle("hidden", !(navigator.canShare && navigator.canShare({ files: [file] })));
    $("resultBox").classList.remove("hidden"); st.textContent = tr("ready");
    recording = false; $("btnMake").disabled = false;
    window.__lastVideo = { type, size: lastBlob.size, name: lastName, blob: lastBlob };
  };
  App.shareVideo = async () => {
    if (!lastBlob) return;
    const file = new File([lastBlob], lastName, { type: lastBlob.type });
    try { await navigator.share({ files: [file], title: "Bhagavad Gita", text: $("caption").value.split("\n")[0] }); } catch (e) { /* cancelled */ }
  };
  App.downloadPng = () => {
    R.draw(ctx, renderState(), 60, L);                 // fully revealed frame
    const a = document.createElement("a"); a.download = `BhagavadGita_${cur.c}_${cur.v}.png`; a.href = cv.toDataURL("image/png"); a.click();
  };

  /* ---------- caption ---------- */
  // Credit is always added when library music is used (needed by the CC BY licence).
  function musicLine() {
    if (S.sound !== "lib" || !musicReady || !styleNow()) return [];
    return [`🎵 ${tr("musicCredit")}: ${M.credit(styleNow(), S.uiLang)}`, ""];
  }
  function updateCaption() {
    if (!cur) return;
    if (customMode) {
      const c = customText();
      $("caption").value = [c.head || "భగవద్గీత", "", ...c.lines, "", c.ref, "", ...(S.song ? ["🎵 " + S.song, ""] : []), ...musicLine(),
        "#BhagavadGita #భగవద్గీత #Gita #Krishna #శ్రీకృష్ణ #TeluguShorts #Shorts"].join("\n");
      return;
    }
    const m = meaningFor(cur), ch = chName(cur.c);
    const first = (m.te || m.en || "").split(/[.।]/)[0];
    const title = `భగవద్గీత ${cur.c}.${cur.v} | ${first}`.slice(0, 95);
    const lines = [title, "", ...(cur.sp_te ? [cur.sp_te] : []), ...cur.te, ""];
    if (m.te) lines.push("భావం: " + m.te);
    if (m.en) lines.push("Meaning: " + m.en);
    if (S.song) lines.push("", "🎵 " + S.song);
    if (musicLine().length) lines.push((S.song ? "" : "\n") + musicLine()[0]);
    lines.push("", `Bhagavad Gita ${cur.c}.${cur.v} · ${ch.en} (${ch.te})`, "",
      "#BhagavadGita #భగవద్గీత #Gita #Krishna #శ్రీకృష్ణ #GitaShloka #TeluguShorts #Shorts #Sanatana #Dharma");
    $("caption").value = lines.join("\n");
  }
  App.copyCaption = async (btn) => {
    try { await navigator.clipboard.writeText($("caption").value); } catch (e) { $("caption").select(); document.execCommand("copy"); }
    const b = btn || document.activeElement; const old = b.textContent; b.textContent = tr("copied"); setTimeout(() => b.textContent = old, 1500);
  };

  App.setUiLang = (l) => { S.uiLang = l; save(); applyUiLang(); };

  /* ---------- start ---------- */
  async function start() {
    if (/Instagram|FBAN|FBAV|FB_IAB|FBIOS|WhatsApp|Line\/|Snapchat|; wv\)/i.test(navigator.userAgent)) $("inappBanner").classList.remove("hidden");
    const [d, m] = await Promise.all([fetch("packs/gita_shlokas.json").then((r) => r.json()), fetch("packs/gita_meanings.json").then((r) => r.json())]);
    DATA = d.shlokas; MEAN = m;
    fillBrand(); applyUiLang();
    seg("segScript", "script", () => relayout(true));
    seg("segMeaning", "meaning", () => { updateMeaningNote(); relayout(true); });
    seg("segDur", "dur", clampTrim);
    seg("segSound", "sound", () => { stopAllPlay(); soundUi(); updateCaption(); }); soundUi();
    $("vol").value = S.vol;
    $("songName").value = S.song || ""; clampTrim();
    const last = find(S.last.c, S.last.v) ? S.last : DEFAULTS.last;
    select(last.c, last.v); paintSuggest(); paintPlayBtns();
    M.load().then(() => {
      musicReady = true;
      if (S.music !== "auto" && !M.byId(S.music)) { S.music = "auto"; save(); }      // old or removed choice
      paintStyles(); paintCredits();
    })
      .catch((e) => { console.warn(e); $("styleLbl").textContent = tr("musicFail"); });
    // Fonts arrive from Google Fonts after the first paint: lay out again once they are in.
    await Promise.all(["Noto Serif Telugu", "Noto Sans Telugu", "Tiro Devanagari Sanskrit", "Noto Serif", "Poppins"].map((f) =>
      document.fonts.load(`700 40px "${f}"`, "అआa").catch(() => null)));
    await document.fonts.ready;
    relayout(true);
    window.__ready = true;
    requestAnimationFrame(frame);
  }
  App._state = () => ({ S, cur, L, customMode, trimStart, playMode, bars: barLevels(), style: styleNow(), libKey, musicReady });
  App._select = select;
  window.App = App;
  start().catch((e) => { console.error(e); document.body.insertAdjacentHTML("afterbegin", `<div class="banner">Error: ${e.message}</div>`); });
})();
