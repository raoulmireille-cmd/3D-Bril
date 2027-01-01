/* DEEP SIGNAL: al het geluid wordt ter plekke gemaakt met de Web Audio API. Er zijn geen opnames. */
function maakGeluid() {
  let ac, uit, galm, nat, droog, ruisB, diepte, diepteG, adem, ademF, ademG, lagen = [], ademT = 0, hartT = 0, kraakT = 9, roepT = 14, druppelT = 1;
  const G = { aan: false, sterkte: .8 }, rn = (a, b) => a + Math.random() * (b - a);
  const nu = () => ac.currentTime;
  G.start = () => {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)(); uit = ac.createGain(); uit.gain.value = G.sterkte; const cp = ac.createDynamicsCompressor(); uit.connect(cp); cp.connect(ac.destination);
        ruisB = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = ruisB.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = b * .93 + w * .07; d[i] = w * .5 + b * 2; }
        /* galm: lang uitstervende ruis */
        const ir = ac.createBuffer(2, ac.sampleRate * 3.4, ac.sampleRate); for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); let l = 0; for (let i = 0; i < q.length; i++) { const t = i / q.length; l = l * .72 + (Math.random() * 2 - 1) * .28; q[i] = l * Math.pow(1 - t, 2.6); } }
        galm = ac.createConvolver(); galm.buffer = ir; nat = ac.createGain(); nat.gain.value = .9; galm.connect(nat); nat.connect(uit); droog = ac.createGain(); droog.connect(uit);
        /* onderlaag: diep geruis van het water */
        diepte = ac.createBufferSource(); diepte.buffer = ruisB; diepte.loop = true; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 130; diepteG = ac.createGain(); diepteG.gain.value = .25; diepte.connect(f); f.connect(diepteG); diepteG.connect(uit); diepte.start(); G.filter = f;
        /* ademhaling in de helm */
        adem = ac.createBufferSource(); adem.buffer = ruisB; adem.loop = true; ademF = ac.createBiquadFilter(); ademF.type = 'bandpass'; ademF.frequency.value = 700; ademF.Q.value = 1.1; ademG = ac.createGain(); ademG.gain.value = 0; adem.connect(ademF); ademF.connect(ademG); ademG.connect(uit); adem.start(0, 1);
        /* muziek in drie lagen: rust, verwondering, dreiging */
        for (const [fs, type, lp] of [[[55, 82.4, 110.3], 'triangle', 420], [[220, 277.2, 329.6, 415.3], 'sine', 1500], [[41.2, 43.7, 61.7], 'sawtooth', 190]]) { const g = ac.createGain(); g.gain.value = 0; const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; q.connect(g); g.connect(uit); g.connect(galm); fs.forEach((fr, i) => { const o = ac.createOscillator(), v = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.type = type; o.frequency.value = fr; o.detune.value = rn(-6, 6); v.gain.value = .5 / fs.length; l.frequency.value = .05 + i * .037; lg.gain.value = .3 / fs.length; l.connect(lg); lg.connect(v.gain); o.connect(v); v.connect(q); o.start(); l.start(); }); lagen.push(g); }
      }
      ac.resume(); G.aan = true;
    } catch { G.aan = false; }
  };
  G.zet = v => { G.sterkte = v; if (uit) uit.gain.setTargetAtTime(v, nu(), .1); };
  const naar = (x, v, t = .6) => x.setTargetAtTime(v, nu(), t);
  /* plek: [afstand, links/rechts -1..1] */
  const pad = (pl, g, nath = .35) => { const p = ac.createStereoPanner(), v = pl ? 1 / (1 + pl[0] * .12) : 1; p.pan.value = pl ? Math.max(-1, Math.min(1, pl[1])) : 0; const e = ac.createGain(); e.gain.value = v; g.connect(e); e.connect(p); p.connect(droog); const n = ac.createGain(); n.gain.value = nath; p.connect(n); n.connect(galm); };
  const toon = (f1, f2, d, v, type = 'sine', pl, nath, wacht = 0, aanz = .01) => { if (!G.aan) return; const o = ac.createOscillator(), g = ac.createGain(), t = nu() + wacht; o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(f2, 1), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + aanz); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); pad(pl, g, nath); o.start(t); o.stop(t + d + .05); };
  const ruis = (fr, q, d, v, type = 'bandpass', pl, nath, wacht = 0, f2, aanz = .01) => { if (!G.aan) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = nu() + wacht; s.buffer = ruisB; s.loop = true; f.type = type; f.frequency.setValueAtTime(fr, t); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + d); f.Q.value = q; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + aanz); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f); f.connect(g); pad(pl, g, nath); s.start(t, Math.random() * 2); s.stop(t + d + .05); };
  G.toon = toon; G.ruis = ruis;
  G.klik = pl => { toon(900, 300, .05, .12, 'square', pl, .1); ruis(2600, 2, .05, .2, 'bandpass', pl, .1); };
  G.ratel = pl => { ruis(1500, 5, .05, .3, 'bandpass', pl, .3); toon(190, 120, .06, .1, 'triangle', pl, .3); };
  G.pak = pl => { ruis(900, 1, .09, .3, 'bandpass', pl, .2); toon(240, 150, .09, .12, 'triangle', pl, .2); };
  G.vast = pl => { ruis(700, 1.5, .16, .6, 'bandpass', pl, .4); toon(130, 60, .25, .4, 'triangle', pl, .4); toon(1250, 1250, .16, .05, 'sine', pl, .5, .12); };
  G.goed = () => [523, 659, 784, 1046].forEach((f, i) => toon(f, f, .7, .07, 'sine', null, .8, i * .11));
  G.fout = () => [330, 262].forEach((f, i) => toon(f, f, .3, .08, 'triangle', null, .5, i * .16));
  G.raap = () => [880, 1320].forEach((f, i) => toon(f, f * 1.01, .25, .06, 'sine', null, .6, i * .07));
  G.stroom = () => { toon(50, 100, 1.6, .25, 'sawtooth', null, .3, 0, .6); ruis(200, 1, .5, .8, 'lowpass', null, .6); [0, .35, .5, .9].forEach(t => ruis(3800, 3, .05, .2, 'bandpass', null, .4, t)); };
  G.deur = pl => { toon(70, 55, 1.5, .3, 'sawtooth', pl, .6, 0, .2); ruis(500, .8, 1.4, .25, 'bandpass', pl, .5, 0, 220, .2); ruis(160, 1, .4, 1.2, 'lowpass', pl, .8, 1.35); };
  G.sluis = d => { ruis(300, .6, d, .8, 'lowpass', null, .4, 0, 900, 1.2); for (let i = 0; i < d * 5; i++) toon(rn(180, 420), rn(500, 900), .12, .05, 'sine', null, .5, Math.random() * d); };
  G.bel = pl => toon(rn(240, 420), rn(600, 1100), .1, .035, 'sine', pl, .4);
  G.lucht = () => { ruis(1800, .7, .9, .16, 'bandpass', null, .2, 0, 900, .3); for (let i = 0; i < 5; i++) toon(rn(300, 500), rn(800, 1200), .1, .04, 'sine', null, .5, i * .1); };
  G.radio = (d = .5, v = .12) => { ruis(1900, .8, d, v, 'bandpass', null, .05, 0, 1400, .03); for (let i = 0; i < d * 6; i++) ruis(rn(1000, 4200), 9, .04, v * 1.2, 'bandpass', null, .05, Math.random() * d); };
  /* stem: een klinkende zinsmelodie zonder woorden. Dezelfde zin geeft altijd precies hetzelfde geluid. */
  G.stem = (zin, { hoog = 1, ver = 0, v = .11, wacht = 0 } = {}) => { if (!G.aan) return 0; let h = 7; for (const c of zin) h = (h * 31 + c.charCodeAt(0)) % 9973; const r = () => (h = h * 75 % 65537) / 65537, n = Math.max(3, Math.min(26, Math.round(zin.replace(/[^aeiouy]/gi, '').length * .8))); let t = wacht; G.radio(.25, .08); for (let i = 0; i < n; i++) { const d = .1 + r() * .09, f = (118 + r() * 46 - i / n * 22) * hoog, o = ac.createOscillator(), g = ac.createGain(), a = ac.createBiquadFilter(), b = ac.createBiquadFilter(), s = nu() + t; o.type = 'sawtooth'; o.frequency.setValueAtTime(f, s); o.frequency.linearRampToValueAtTime(f * (.92 + r() * .16), s + d); a.type = b.type = 'bandpass'; a.frequency.value = 380 + r() * 480; b.frequency.value = 1100 + r() * 1100; a.Q.value = 6; b.Q.value = 8; g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(v * 4, s + .02); g.gain.linearRampToValueAtTime(.0001, s + d); o.connect(a); o.connect(b); a.connect(g); b.connect(g); pad(null, g, ver); o.start(s); o.stop(s + d + .03); t += d + (r() < .18 ? .14 : .015); } ruis(2000, .6, t - wacht, .035, 'bandpass', null, .05, wacht, null, .05); return t; };
  /* de roep van The Watcher: drie dalende lage tonen die je meer voelt dan hoort */
  G.roep = (pl, v = .5, kort) => { const d = kort ? 1.6 : 4.6; toon(92, 38, d, v, 'sawtooth', pl, 1.6, 0, d * .25); toon(61, 30, d * 1.1, v * 1.2, 'triangle', pl, 1.6, .25, d * .3); toon(184, 71, d * .8, v * .22, 'sine', pl, 2, .5, d * .3); };
  G.klikken = (pl, v = .2) => { for (let i = 0; i < 7; i++) toon(1400, 700, .03, v, 'square', pl, 1.4, i * (.16 - i * .012)); };
  G.golf = () => { toon(70, 20, 1.5, 1.1, 'sine', null, 1, 0, .03); ruis(900, .5, 1.2, 1, 'lowpass', null, 1, 0, 60); };
  G.knip = (f = 1) => [1046 * f, 1318 * f, 1568 * f].forEach((q, i) => toon(q, q * 1.04, .14, .035, 'sine', null, .9, i * .08));
  G.stilte = d => { if (!G.aan) return; uit.gain.cancelScheduledValues(nu()); uit.gain.setTargetAtTime(G.sterkte * .12, nu(), .4); uit.gain.setTargetAtTime(G.sterkte, nu() + d, .5); };
  let ratelT = 0; G.ratelZ = pl => { const t = performance.now(); if (t - ratelT > 90) { ratelT = t; G.ratel(pl); } };
  /* per beeld: q = {onder, lucht 0..1, tempo, dreiging 0..1, wonder 0..1, rust, lek, pauze} */
  G.stap = (dt, q) => {
    if (!G.aan) return; if (q.pauze) { naar(ademG.gain, 0, .2); lagen.forEach(l => naar(l.gain, .01, .5)); return; }
    naar(diepteG.gain, q.onder ? .5 : .22); naar(G.filter.frequency, q.onder ? 150 : 90);
    naar(lagen[0].gain, .09 * (1 - q.dreiging * .7), 1.5); naar(lagen[1].gain, q.wonder * .035 * (1 - q.dreiging), 2); naar(lagen[2].gain, q.dreiging * .2, 1);
    ademT -= dt * q.tempo; if (ademT <= 0) { ademT = 4.2; if (q.onder) { const t = nu(), k = 1 / q.tempo; ademF.frequency.setValueAtTime(1150, t); ademG.gain.cancelScheduledValues(t); ademG.gain.setValueAtTime(.0001, t); ademG.gain.linearRampToValueAtTime(.1, t + .7 * k); ademG.gain.linearRampToValueAtTime(.002, t + 1.25 * k); ademF.frequency.setValueAtTime(480, t + 1.7 * k); ademG.gain.linearRampToValueAtTime(.12, t + 2.1 * k); ademG.gain.linearRampToValueAtTime(.0001, t + 3.5 * k); G.uitadem = 1.7 * k; } }
    if (q.lucht < .25 || q.dreiging > .75) { hartT -= dt * (1 + (q.lucht < .12 ? .7 : 0)); if (hartT <= 0) { hartT = .95; toon(58, 38, .16, .5, 'sine', null, 0); toon(52, 34, .18, .36, 'sine', null, 0, .24); } }
    kraakT -= dt; if (kraakT < 0) { kraakT = rn(9, 24); const pl = [q.onder ? 12 : 3, rn(-1, 1)], f = rn(70, 160); toon(f, f * rn(.6, 1.5), rn(.8, 2.2), .1, 'sawtooth', pl, 1.1, 0, .3); toon(f * 2.7, f * 2.1, rn(.6, 1.4), .03, 'sine', pl, 1.3, .2, .2); }
    roepT -= dt; if (roepT < 0) { roepT = rn(13, 30); if (q.onder) { const f = rn(300, 620), pl = [rn(14, 30), rn(-1, 1)]; for (let i = 0; i < 3; i++) toon(f * (1 + i * .12), f * (1.3 + i * .1), .5, .06, 'sine', pl, 2.2, i * .6, .15); } }
    if (q.lek) { druppelT -= dt; if (druppelT < 0) { druppelT = .09; ruis(rn(900, 2400), 1.5, .14, .09, 'bandpass', [2, -.7], .4); } }
  };
  return G;
}
