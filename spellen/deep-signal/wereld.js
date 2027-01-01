/* DEEP SIGNAL: NEREUS-9, de wereld.
   Alle vormen worden hier in code gebouwd. Er zijn geen modellen, foto's of geluiden van anderen gebruikt.

   Maten zijn in meters.  Station: duikruimte rond (0,0), luchtsluis rechts daarvan, het bos begint bij x = 12.
   PLAATS bevat de plekken die het spel nodig heeft.                                                              */
const PLAATS = {
  raam: [0, 1.5, -3], bureau: [0, 0, -2.6], hendel: [-3.86, 1.35, .7], wiel: [-3.72, 1.15, -1.5],
  rek: [1.55, .42, 2.62], vuller: [3.0, .78, 2.62], pak: [3.72, 1.25, 1.75], lader: [-.6, .98, 2.5], bank: [-1.7, .93, 2.5], radio: [.95, .86, -2.5],
  sluisBinnen: [4.55, 1.25, -1.02], sluisDeur: [4.0, 0, 0], buitenDeur: [6.6, 0, 0],
  posten: [[27, -8], [52, 15], [77, -9]],
  longen: [[19, 5], [38, -17], [42, 7], [61, -3], [66, 15], [72, -17]],
  kasDeur: [-4, 0, -.6], stenen: [[34, 16], [67, -23]], mond: [57, 27],
  grotten: [[34, -3, .6], [47, 20, 2.2], [58, 4, 3.9], [69, -11, 5.1]],
};

function maakWereld(T, scene) {
  const PI = Math.PI, W = { tijd: { value: 0 }, gloed: { value: 1 }, water: { value: -9 }, kamer: { value: 1 } };
  let zaad = 11; const R = () => (zaad = zaad * 16807 % 2147483647) / 2147483647, rn = (a, b) => a + R() * (b - a);
  const klem = (x, a, b) => Math.max(a, Math.min(b, x)), zacht = (x, a, b) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

  /* ---------- Bodem ---------- */
  function hoogte(x, z) {
    let h = -1.3 + 1.0 * Math.sin(x * .09 + .6) * Math.cos(z * .11) + .5 * Math.sin(x * .23 + z * .17) + .22 * Math.sin(x * .61 - z * .47);
    h += 7 * zacht(Math.abs(z), 24, 46) + 5 * zacht(x, 88, 108) + 4 * zacht(-x, 14, 30);
    h += 2.4 * Math.exp(-((x - 77) ** 2 + (z + 9) ** 2) / 110);
    const d = Math.hypot(Math.max(0, Math.abs(x + 2.6) - 9.6), Math.max(0, Math.abs(z) - 4));
    return -1.35 + (h + 1.35) * zacht(d, 0, 9);
  }

  /* ---------- Ruis voor vuil, roest en zand ---------- */
  const ruis = (() => {
    const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, n, n);
    const plek = (x, y, r, k) => { for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { if (x + dx + r < 0 || x + dx - r > n || y + dy + r < 0 || y + dy - r > n) continue; const q = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); q.addColorStop(0, k); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r); } };
    for (let i = 0; i < 90; i++) { const v = R() < .55 ? 20 : 235; plek(R() * n, R() * n, 8 + R() * 46, `rgba(${v},${v},${v},${.06 + R() * .2})`); }
    for (let i = 0; i < 2600; i++) { const v = R() < .5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${R() * .22})`; g.fillRect(R() * n | 0, R() * n | 0, 1 + R() * 2, 1 + R() * 2); }
    g.lineWidth = 1; for (let i = 0; i < 46; i++) { g.strokeStyle = `rgba(${R() < .5 ? '255,255,255' : '20,20,20'},${.08 + R() * .2})`; const x = R() * n, y = R() * n, a = R() * 6.3, l = 6 + R() * 30; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
  })();

  /* ---------- Eén aanpassing voor alle materialen ----------
     gl = hoeveel een punt zelf licht geeft, zw = hoe ver het meedeint, rd = afstand tot de rand van een vlak (voor lichte randen). */
  function verf(mat, { vuil = .5, schaal = .6, kamer = false, slang = false, nat = false, rond = false } = {}) {
    mat.vertexColors = true;
    mat.onBeforeCompile = s => {
      s.uniforms.tijd = W.tijd; s.uniforms.gloed = mat.userData.gloed || W.gloed; s.uniforms.ruis = { value: ruis }; s.uniforms.uWater = W.water;
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
        attribute float gl; attribute float zw; attribute vec4 rd; uniform float tijd; varying float vGl; varying vec4 vRd; varying vec3 vWp; varying vec3 vWn; varying float vF;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
        vGl=gl; vRd=rd; float fa=0.;
        #ifdef USE_INSTANCING
          fa=instanceMatrix[3].x*1.7+instanceMatrix[3].z*.9;
        #endif
        vF=fa;
        ${slang ? 'float wv=-position.z; transformed.x+=sin(wv*.16-tijd*.75)*wv*.055*zw; transformed.y+=sin(wv*.11-tijd*.5)*wv*.03*zw;'
          : 'transformed.x+=sin(tijd*.75+fa+position.y*.45)*zw; transformed.z+=cos(tijd*.55+fa*1.3+position.y*.35)*zw*.7;'}
        vec4 wq=vec4(transformed,1.); vec3 wn=objectNormal;
        #ifdef USE_INSTANCING
          wq=instanceMatrix*wq; wn=mat3(instanceMatrix)*wn;
        #endif
        vWp=(modelMatrix*wq).xyz; vWn=mat3(modelMatrix)*wn;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        uniform float tijd; uniform float gloed; uniform float uWater; uniform sampler2D ruis; varying float vGl; varying vec4 vRd; varying vec3 vWp; varying vec3 vWn; varying float vF;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 an=abs(vWn); vec2 tu=an.y>an.x&&an.y>an.z?vWp.xz:(an.x>an.z?vWp.zy:vWp.xy);
        ${rond ? `vec3 w3=pow(an,vec3(4.)); w3/=w3.x+w3.y+w3.z; vec3 wv=vWp*${schaal.toFixed(2)}; float ru=texture2D(ruis,wv.zy).r*w3.x+texture2D(ruis,wv.xz).r*w3.y+texture2D(ruis,wv.xy).r*w3.z; ru=mix(ru,texture2D(ruis,(wv.xz+wv.y)*3.1).r,.35);` : `float ru=texture2D(ruis,tu*${schaal.toFixed(2)}).r;`}
        diffuseColor.rgb*=mix(1.,.35+1.25*ru,${vuil.toFixed(2)}*(1.-vGl));
        vec2 ra=min(vRd.xy,vRd.zw-vRd.xy); float rm=min(ra.x,ra.y); float aa=fwidth(rm)+.0005;
        diffuseColor.rgb*=1.-.38*(1.-smoothstep(.0,.05,rm))*(1.-vGl);
        diffuseColor.rgb+=diffuseColor.rgb*(1.-smoothstep(.006,.006+aa*1.5,rm))*.6*ru*(1.-vGl)*(1.-smoothstep(.002,.007,aa));
        ${kamer ? `{ vec3 d=vec3(${(kamer[2] || 4).toFixed(2)}-abs(vWp.x-(${(kamer[0] || 0).toFixed(2)})),min(vWp.y,${(kamer[4] || 2.72).toFixed(2)}-vWp.y),${(kamer[3] || 3).toFixed(2)}-abs(vWp.z-(${(kamer[1] || 0).toFixed(2)}))); d=max(d,vec3(0.)); diffuseColor.rgb*=(.45+.55*smoothstep(0.,.7,d.y))*(.62+.38*smoothstep(0.,.8,min(d.x+.25*step(${((kamer[2] || 4) - .1).toFixed(2)},abs(vWp.x-(${(kamer[0] || 0).toFixed(2)}))),d.z+.25))); }` : ''}
        ${nat ? 'if(vWp.y<uWater) diffuseColor.rgb*=vec3(.38,.78,.9)*(.75+.5*pow(.5+.5*sin(vWp.x*7.+sin(vWp.z*6.+tijd)*1.5+tijd*1.3),3.));' : ''}`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance+=vColor*vGl*gloed*(.82+.18*sin(tijd*1.1+vF+vWp.y*.6));`);
    };
    mat.customProgramCacheKey = () => 'ds' + [vuil, schaal, kamer, slang, nat, rond].join('_');
    return mat;
  }

  /* ---------- Bouwer: losse vormen samenvoegen tot één net ---------- */
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S1 = new T.Vector3(1, 1, 1), P0 = new T.Vector3(), N3 = new T.Matrix3(), v3 = new T.Vector3();
  class Bouwer {
    constructor() { this.p = []; this.n = []; this.c = []; this.g = []; this.z = []; this.r = []; this.i = []; this.basis = null; }
    /* kl mag een functie zijn van de plaatselijke positie; gl en zw ook */
    voeg(geo, kl, x = 0, y = 0, z = 0, { rx = 0, ry = 0, rz = 0, s = 1, gl = 0, zw = 0, rand = null } = {}) {
      const st = this.p.length / 3, pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv, k = new T.Color();
      M4.compose(P0.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), Array.isArray(s) ? v3.set(...s).clone() : S1.clone().multiplyScalar(s)); if (this.basis) M4.premultiply(this.basis); N3.getNormalMatrix(M4);
      if (typeof kl !== 'function') k.set(kl);
      for (let i = 0; i < pos.count; i++) {
        const lx = pos.getX(i), ly = pos.getY(i), lz = pos.getZ(i);
        if (typeof kl === 'function') k.set(kl(lx, ly, lz));
        v3.set(lx, ly, lz).applyMatrix4(M4); this.p.push(v3.x, v3.y, v3.z); this.c.push(k.r, k.g, k.b);
        this.g.push(typeof gl === 'function' ? gl(lx, ly, lz) : gl); this.z.push(typeof zw === 'function' ? zw(v3.x, v3.y, v3.z) : zw);
        v3.set(nor.getX(i), nor.getY(i), nor.getZ(i)).applyMatrix3(N3).normalize(); this.n.push(v3.x, v3.y, v3.z);
        if (rand) { const f = i >> 2, w = f < 2 ? rand[2] : rand[0], h = f === 2 || f === 3 ? rand[2] : rand[1]; this.r.push(uv.getX(i) * w, uv.getY(i) * h, w, h); } else this.r.push(5, 5, 10, 10);
      }
      if (geo.index) for (let i = 0; i < geo.index.count; i++) this.i.push(st + geo.index.getX(i)); else for (let i = 0; i < pos.count; i++) this.i.push(st + i);
      return this;
    }
    box(w, h, d, kl, x, y, z, o = {}) { return this.voeg(new T.BoxGeometry(w, h, d), kl, x, y, z, { ...o, rand: [w, h, d] }); }
    cyl(a, b, h, kl, x, y, z, o = {}) { return this.voeg(new T.CylinderGeometry(a, b, h, o.seg || 14, o.hs || 1, !!o.open), kl, x, y, z, o); }
    bol(r, kl, x, y, z, o = {}) { return this.voeg(new T.SphereGeometry(r, o.seg || 14, o.hs || 10), kl, x, y, z, o); }
    tor(r, b, kl, x, y, z, o = {}) { return this.voeg(new T.TorusGeometry(r, b, o.rs || 8, o.seg || 24, o.boog || PI * 2), kl, x, y, z, o); }
    buis(pts, r, kl, o = {}) { return this.voeg(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), o.n || 16, r, o.seg || 7, false), kl, 0, 0, 0, o); }
    geo() { const g = new T.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new T.Float32BufferAttribute(a, k)); f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('gl', this.g, 1); f('zw', this.z, 1); f('rd', this.r, 4); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
    net(mat, ouder) { const m = new T.Mesh(this.geo(), mat); ouder?.add(m); return m; }
  }

  const mKamer = verf(new T.MeshPhongMaterial({ shininess: 38, specular: '#3a444a', fog: false }), { vuil: .75, schaal: .5, kamer: true });
  const mSluis = verf(new T.MeshPhongMaterial({ shininess: 30, specular: '#33444a' }), { vuil: .75, schaal: .5, nat: true });
  const mRomp = verf(new T.MeshPhongMaterial({ shininess: 18, specular: '#22343a' }), { vuil: .95, schaal: .32 });
  const mDing = verf(new T.MeshPhongMaterial({ shininess: 46, specular: '#4a555a' }), { vuil: .4, schaal: 2.2 });
  const mBodem = verf(new T.MeshLambertMaterial(), { vuil: .8, schaal: .16 });
  const mPlant = verf(new T.MeshLambertMaterial({ side: T.DoubleSide }), { vuil: .5, schaal: .45 });
  const mDier = verf(new T.MeshLambertMaterial({ side: T.DoubleSide }), { vuil: .25, schaal: .9 });

  /* ---------- Borden en schermen ---------- */
  const doek = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f?.(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const LET = '"Saira Semi Condensed","Arial Narrow",Arial,sans-serif';
  const bord = (ouder, w, h, tekst, x, y, z, ry = 0, { k = '#e9f1ee', bg = '#12313b', mist = false, rx = 0, sub = '' } = {}) => {
    const t = doek(Math.round(w * 400), Math.round(h * 400), (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); c.fillStyle = k; c.textAlign = 'center'; c.textBaseline = 'middle'; let p = H2 * (sub ? .46 : .6); c.font = `700 ${p}px ${LET}`; const m = c.measureText(tekst).width; if (m > W2 * .9) p *= W2 * .9 / m; c.font = `700 ${p}px ${LET}`; c.fillText(tekst, W2 / 2, H2 * (sub ? .36 : .54)); if (sub) { c.font = `500 ${H2 * .22}px ${LET}`; c.fillText(sub, W2 / 2, H2 * .76); } for (let i = 0; i < W2 * H2 / 260; i++) { c.fillStyle = `rgba(0,0,0,${R() * .35})`; c.fillRect(R() * W2, R() * H2, 1 + R() * 3, 1 + R() * 2); } });
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: t, fog: mist, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .22 })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); ouder.add(m); return m;
  };

  const binnen = new T.Group(), sluis = new T.Group(), buiten = new T.Group(); scene.add(binnen, sluis, buiten);

  /* ================= DUIKRUIMTE ================= */
  const WIT = '#c9cfca', GRIJS = '#7d8a8c', DONKER = '#2d393d', STAAL = '#98a3a5', ORANJE = '#d9652a', GEEL = '#e0b23c', RUBBER = '#1b2224', TEAL = '#1f5560';
  {
    const b = new Bouwer(), A = 4, C = 3, H = 2.72;
    /* vloer: roosterplaten met kieren */
    b.box(8.1, .06, 6.1, '#151d20', 0, -.07, 0); for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) b.box(.965, .05, .965, (i + j) % 5 === 2 ? '#525e60' : '#616d6f', -3.5 + i, -.025, -2.5 + j);
    b.box(7.6, .006, .07, GEEL, 0, .003, 1.9).box(.07, .006, 1.5, GEEL, 3.5, .003, 0);
    /* wandpanelen; raam in de achterwand, deur rechts */
    const wand = (x, z, ry, n, overslaan) => { for (let i = 0; i < n; i++) { const u = -n / 2 + .5 + i, px = x + Math.cos(ry) * u, pz = z - Math.sin(ry) * u; if (overslaan?.(u)) continue; b.box(.985, .92, .08, TEAL, px, .5, pz, { ry }); b.box(.985, 1.3, .08, WIT, px, 1.62, pz, { ry }); b.box(.985, .07, .1, ORANJE, px, .99, pz, { ry }); b.box(.34, .2, .1, GRIJS, px, 2.05, pz, { ry }); b.box(.3, .03, .115, DONKER, px, 2.0, pz, { ry }).box(.3, .03, .115, DONKER, px, 2.06, pz, { ry }).box(.3, .03, .115, DONKER, px, 2.11, pz, { ry }); } };
    wand(0, -C, 0, 8, u => Math.abs(u) < 2); wand(0, C, PI, 8); wand(-A, 0, PI / 2, 6, u => u === .5 || u === 1.5); b.box(.08, .92, .66, TEAL, -A, .5, -1.66).box(.08, 1.3, .66, WIT, -A, 1.62, -1.66).box(.1, .07, .66, ORANJE, -A, .99, -1.66).box(.08, .42, 1.5, WIT, -A, 2.52, -.6).box(.3, 2.2, .12, STAAL, -A, 1.1, -1.31).box(.3, 2.2, .12, STAAL, -A, 1.1, .11).box(.3, .14, 1.54, STAAL, -A, 2.23, -.6).box(.32, .03, 1.3, GEEL, -A, .01, -.6); wand(A, 0, -PI / 2, 6, u => Math.abs(u) < 1);
    b.box(4, .78, .08, TEAL, 0, .39, -C).box(4, .5, .08, WIT, 0, 2.5, -C).box(.5, 1.5, .08, WIT, -1.75, 1.5, -C).box(.5, 1.5, .08, WIT, 1.75, 1.5, -C);
    /* raamlijst: zware ring met bouten */
    const ring = new T.Shape(); ring.moveTo(-1.72, -.86); const hk = (s, w, h, r) => { s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); return s; };
    const sh = hk(new T.Shape(), 1.72, .9, .42); sh.holes.push(hk(new T.Path(), 1.48, .68, .32)); b.voeg(new T.ExtrudeGeometry(sh, { depth: .16, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 2, curveSegments: 8 }), STAAL, 0, 1.5, -C - .04);
    for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2, x = klem(Math.cos(a) * 2, -1.6, 1.6), y = klem(Math.sin(a) * 1.3, -.79, .79); b.cyl(.026, .026, .03, DONKER, x * (Math.abs(y) > .7 && Math.abs(x) > 1.35 ? .92 : 1), 1.5 + y * (Math.abs(x) > 1.35 && Math.abs(y) > .7 ? .92 : 1), -C + .155, { rx: PI / 2, seg: 6 }); }
    /* plafond met balken, lampbakken, kabelgoten en leidingen */
    b.box(8.1, .08, 6.1, '#8b9694', 0, H + .03, 0); for (const x of [-3, -1, 1, 3]) b.box(.16, .2, 6, GRIJS, x, H - .1, 0); for (const z of [-2.9, 2.9]) b.box(8, .3, .3, GRIJS, 0, H - .08, z, { rx: PI / 4 });
    for (const x of [-2, 2]) b.box(.3, .08, 2.6, STAAL, x, H - .06, 0);
    b.buis([[-3.9, 2.42, -1.2], [-1, 2.42, -1.25], [2, 2.42, -1.2], [3.9, 2.42, -1.3]], .05, ORANJE, { seg: 10 }).buis([[-3.9, 2.45, -1.42], [0, 2.44, -1.42], [3.9, 2.45, -1.5]], .035, STAAL, { seg: 10 }).buis([[-3.9, 2.48, 1.1], [-1, 2.36, 1.0], [1, 2.3, 1.2], [3.9, 2.5, 1.0]], .018, RUBBER).buis([[-1, 2.5, 1.1], [-.6, 2.0, 1.15], [-.1, 1.92, 1.0], [.2, 2.5, .9]], .016, RUBBER);
    /* leiding en kraan links achter */
    b.cyl(.07, .07, 2.5, STAAL, -3.84, 1.28, -1.5).tor(.085, .03, GRIJS, -3.84, .5, -1.5, { rx: PI / 2, seg: 14 }).tor(.085, .03, GRIJS, -3.84, 2.0, -1.5, { rx: PI / 2, seg: 14 }).cyl(.05, .05, .12, DONKER, -3.79, 1.15, -1.5, { rz: PI / 2 }).bol(.11, STAAL, -3.84, 1.15, -1.5);
    /* schakelkast */
    b.box(.14, .95, .8, DONKER, -3.93, 1.45, .7).box(.03, .85, .7, '#45545a', -3.86, 1.45, .7).box(.05, .5, .07, '#141a1c', -3.84, 1.45, .7); for (let i = 0; i < 6; i++) b.box(.03, .05, .05, i === 2 ? ORANJE : '#1b2427', -3.84, 1.78 - i * .12, .46);
    /* bureau onder het raam */
    b.box(3.3, .06, .62, '#4b585c', 0, .77, -2.66).box(3.3, .03, .05, ORANJE, 0, .77, -2.34).box(.5, .7, .5, TEAL, -1.35, .38, -2.68).box(.5, .7, .5, TEAL, 1.35, .38, -2.68); for (let i = 0; i < 3; i++) b.box(.44, .19, .02, '#2a6a76', 1.35, .17 + i * .215, -2.42).box(.14, .025, .03, STAAL, 1.35, .2 + i * .215, -2.4);
    b.box(.74, .44, .07, RUBBER, -.72, 1.08, -2.78, { rx: -.12 }).box(.1, .1, .1, RUBBER, -.72, .83, -2.78).box(.5, .34, .24, '#3b494d', .95, .97, -2.72).box(.5, .03, .18, '#20292c', -.72, .815, -2.48); for (let r = 0; r < 4; r++) for (let k = 0; k < 11; k++) b.box(.034, .016, .03, r === 3 && k > 3 && k < 8 ? '#9aa7a6' : '#6f7d7d', -.93 + k * .042, .838, -2.55 + r * .038);
    b.cyl(.04, .036, .1, ORANJE, -.2, .85, -2.5).tor(.027, .007, ORANJE, -.155, .85, -2.5, { seg: 12 }); b.box(.21, .004, .29, '#dfe2d6', .22, .803, -2.56, { ry: .2 }).box(.21, .004, .29, '#cfd6cc', .3, .806, -2.5, { ry: -.14 }); b.box(.16, .025, .22, '#8a2f24', .5, .815, -2.62, { ry: .35 });
    for (let i = 0; i < 5; i++) b.cyl(.02, .02, .025, i === 1 ? ORANJE : STAAL, .8 + i * .07, .87, -2.59, { rx: PI / 2, seg: 10 }); b.buis([[1.2, 1.0, -2.66], [1.42, 1.06, -2.5], [1.38, .84, -2.44], [1.28, .83, -2.5]], .009, RUBBER);
    /* stoel */
    b.cyl(.03, .03, .4, STAAL, -.5, .25, -1.9).cyl(.24, .24, .07, TEAL, -.5, .48, -1.9, { seg: 20 }).box(.42, .42, .06, TEAL, -.42, .8, -1.68, { ry: .35, rx: .1 }).box(.05, .3, .03, STAAL, -.4, .6, -1.64, { ry: .35 }); for (let i = 0; i < 5; i++) b.box(.28, .03, .05, DONKER, -.5 + Math.cos(i * 1.257) * .14, .05, -1.9 - Math.sin(i * 1.257) * .14, { ry: i * 1.257 });
    /* werkbank achter je */
    b.box(3.1, .07, .62, '#566468', -1.75, .88, 2.66).box(3.1, .03, .05, GEEL, -1.75, .88, 2.34); for (const x of [-3.2, -1.75, -.3]) b.box(.07, .86, .5, GRIJS, x, .43, 2.66); b.box(2.9, .05, .5, GRIJS, -1.75, .3, 2.66);
    for (const [x, w, h, k] of [[-2.9, .42, .3, '#3f6a6a'], [-2.35, .36, .22, '#8a5a34'], [-1.1, .5, .34, '#4e5c60'], [-.65, .3, .25, '#8c9694']]) b.box(w, h, .36, k, x, .33 + h / 2, 2.66).box(w * .5, .03, .02, STAAL, x, .33 + h * .7, 2.47);
    /* gereedschapswand */
    b.box(2.4, .8, .04, '#34454a', -1.9, 1.5, 2.93); for (let i = 0; i < 8; i++) { const x = -2.9 + i * .28; b.cyl(.012, .012, .05, STAAL, x, 1.78, 2.89, { rx: PI / 2, seg: 6 }); if (i % 3 === 0) b.box(.035, .34, .02, STAAL, x, 1.58, 2.88).tor(.045, .014, STAAL, x, 1.39, 2.88, { seg: 10, boog: 4.6 }); else if (i % 3 === 1) b.cyl(.018, .014, .16, ORANJE, x, 1.68, 2.88).cyl(.008, .008, .18, STAAL, x, 1.5, 2.88, { seg: 6 }); else b.box(.03, .28, .025, '#7a4f30', x, 1.6, 2.88).box(.13, .055, .05, DONKER, x, 1.74, 2.87); }
    /* maakplek: kleine pers op de bank */
    b.box(.46, .05, .36, DONKER, -1.7, .94, 2.6).box(.05, .42, .05, STAAL, -1.9, 1.15, 2.72).box(.05, .42, .05, STAAL, -1.5, 1.15, 2.72).box(.46, .09, .16, ORANJE, -1.7, 1.38, 2.7).cyl(.05, .05, .14, STAAL, -1.7, 1.28, 2.68);
    /* lader voor de handlamp */
    b.box(.26, .05, .24, DONKER, -.6, .94, 2.55).box(.26, .24, .05, '#3b494d', -.6, 1.05, 2.68);
    /* rek met flessen, vulstation, duikpak */
    b.box(1.15, .05, .5, GRIJS, 1.25, .08, 2.68).box(1.15, .04, .06, ORANJE, 1.25, .62, 2.46).box(1.15, .04, .06, ORANJE, 1.25, .95, 2.82); for (const x of [.68, 1.82]) b.box(.05, 1.05, .5, GRIJS, x, .55, 2.68);
    for (const x of [.95, 1.25]) { b.cyl(.105, .105, .56, x > 1 ? '#7e8b8a' : '#8a938c', x, .42, 2.66, { seg: 18 }).bol(.105, '#7e8b8a', x, .7, 2.66).cyl(.03, .03, .1, DONKER, x, .83, 2.66); }
    b.box(.62, 1.5, .34, '#3a4b50', 3.0, .75 + .2, 2.84).cyl(.15, .16, .12, DONKER, 3.0, .42, 2.62, { seg: 20 }).tor(.15, .018, ORANJE, 3.0, .49, 2.62, { rx: PI / 2 }).box(.07, .5, .07, STAAL, 2.76, .72, 2.64).box(.07, .5, .07, STAAL, 3.24, .72, 2.64).buis([[3.2, 1.62, 2.68], [3.34, 1.5, 2.5], [3.2, 1.28, 2.44], [3.05, 1.2, 2.56]], .018, RUBBER);
    /* pak aan de wand bij de sluis: ruggestel met slang en helm erboven */
    b.box(.08, 1.1, .7, DONKER, 3.9, 1.2, 1.75).box(.1, .9, .08, ORANJE, 3.82, 1.2, 1.5).box(.1, .9, .08, ORANJE, 3.82, 1.2, 2.0).box(.08, .1, .5, STAAL, 3.8, .84, 1.75).tor(.14, .02, STAAL, 3.72, 1.02, 1.75, { rx: PI / 2 }).tor(.14, .02, STAAL, 3.72, 1.42, 1.75, { rx: PI / 2 });
    b.bol(.2, '#d8ddd6', 3.72, 2.02, 1.75, { seg: 20, hs: 14 }).bol(.17, '#0c2a33', 3.64, 2.02, 1.75, { s: [1, .8, .95], seg: 18 }).tor(.17, .025, ORANJE, 3.62, 2.02, 1.75, { ry: PI / 2, s: [1, .84, 1] }).box(.2, .04, .4, STAAL, 3.85, 1.79, 1.75);
    /* kist, plant, laarzen, slaapbank */
    b.box(.7, .42, .45, '#39606a', 3.3, .21, -2.55).box(.72, .05, .47, '#2a4850', 3.3, .44, -2.55).box(.34, .3, .34, '#8a5a34', 3.2, .61, -2.6, { ry: .3 });
    b.cyl(.13, .09, .2, '#8d5b3f', 2.35, .1, -2.72); for (let i = 0; i < 7; i++) b.box(.05, .36, .008, '#5f6a3a', 2.35 + Math.sin(i * .9) * .1, .34, -2.72 + Math.cos(i * .9) * .1, { ry: i * .9, rx: .5 });
    b.box(.8, .35, 1.5, '#4b585c', -3.5, .18, 2.0 - .4).box(.76, .1, 1.45, '#b9b7a6', -3.5, .4, 1.6).box(.5, .1, .3, '#e0ddcf', -3.5, .49, 1.05).box(.74, .06, .8, '#7c3b2c', -3.5, .47, 1.9);
    /* deurlijst naar de sluis */
    b.box(.3, 2.2, .14, STAAL, 4, 1.1, -.72).box(.3, 2.2, .14, STAAL, 4, 1.1, .72).box(.3, .16, 1.58, STAAL, 4, 2.24, 0).box(.08, .42, 2, WIT, 4, 2.52, 0).box(.08, 2.3, .25, WIT, 4, 1.15, -.88).box(.08, 2.3, .25, WIT, 4, 1.15, .88).box(.32, .03, 1.3, GEEL, 4, .01, 0);
    b.net(mKamer, binnen);
  }
  /* lichtbakken, noodlamp, schermen */
  const mLicht = new T.MeshBasicMaterial({ color: '#f4fbf2', fog: false }), mNood = new T.MeshBasicMaterial({ color: '#ff3a20', fog: false });
  for (const x of [-2, 2]) { const m = new T.Mesh(new T.BoxGeometry(.22, .02, 2.4), mLicht); m.position.set(x, 2.615, 0); binnen.add(m); }
  for (const [x, z] of [[-3.86, -.6], [3.78, -1.5]]) { const m = new T.Mesh(new T.SphereGeometry(.07, 12, 8), mNood); m.position.set(x, x < 0 ? 2.46 : 2.3, z); binnen.add(m); }
  bord(binnen, 1.5, .24, 'NEREUS-9  DUIKRUIMTE', 0, 2.5, -2.945, 0, { bg: '#1f5560' }); bord(binnen, .8, .2, 'LUCHTSLUIS', 3.94, 2.47, 0, -PI / 2, { bg: ORANJE, k: '#16110c' }); bord(binnen, .5, .13, 'HOOFDSTROOM', -3.855, 2.02, .7, PI / 2, { bg: '#e0b23c', k: '#1b1508' }); bord(binnen, .42, .13, 'LUCHT VULLEN', 3.0, 1.62, 2.665, PI, { bg: '#1f5560' }); bord(binnen, .44, .13, 'WERKBANK', -1.7, 1.72, 2.9, PI, { bg: '#e0b23c', k: '#1b1508' });
  const scherm = (w, h, pw, ph, x, y, z, rx, ry, ouder = binnen) => { const t = doek(pw, ph), m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, fog: false })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); ouder.add(m); return { t, c: t.image.getContext('2d'), m, w: pw, h: ph }; };
  W.schermA = scherm(.68, .38, 512, 286, -.72, 1.085, -2.742, -.12, 0); W.schermR = scherm(.3, .13, 300, 130, .88, 1.04, -2.597, 0, 0); W.schermV = scherm(.3, .2, 240, 160, 3.0, 1.42, 2.665, 0, PI);
  /* glas */
  { const g = new T.Mesh(new T.PlaneGeometry(3, 1.4), new T.MeshPhongMaterial({ color: '#0b2b35', transparent: true, opacity: .16, shininess: 120, specular: '#bfe8f0', fog: false, depthWrite: false })); g.position.set(0, 1.5, -2.95); binnen.add(g); }
  /* plas op de vloer */
  W.plas = new T.Mesh(new T.CircleGeometry(1.5, 30), new T.MeshPhongMaterial({ color: '#0d3540', transparent: true, opacity: .62, shininess: 160, specular: '#d8f4fa', fog: false, depthWrite: false })); W.plas.rotation.x = -PI / 2; W.plas.position.set(-2.9, .012, -1.4); W.plas.scale.set(1, 1.2, 1); binnen.add(W.plas);

  /* ================= LUCHTSLUIS ================= */
  {
    const b = new Bouwer(); b.box(2.5, .06, 2.5, '#1a2427', 5.3, -.06, 0); for (let i = 0; i < 9; i++) b.box(.2, .04, 2.3, '#6a7678', 4.35 + i * .25, -.02, 0);
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { b.box(.82, 1.1, .08, TEAL, 4.5 + i * .84, .56, s * 1.24).box(.82, 1.35, .08, '#b7c0bd', 4.5 + i * .84, 1.82, s * 1.24); } b.box(2.5, .09, .12, ORANJE, 5.34, 1.14, s * 1.22).buis([[4.2, .3, s * 1.14], [5.3, .3, s * 1.14], [6.4, .3, s * 1.14]], .04, STAAL).buis([[4.2, 2.3, s * 1.1], [5.3, 2.32, s * 1.1], [6.4, 2.3, s * 1.1]], .03, GEEL); }
    b.box(2.6, .08, 2.6, '#7c8987', 5.3, 2.6, 0); for (const x of [4.7, 5.9]) b.box(.14, .14, 2.5, GRIJS, x, 2.5, 0);
    for (const x of [4.15, 6.6]) for (const s of [-1, 1]) b.box(.14, 2.6, .58, '#8b9694', x, 1.3, s * .96); b.box(.14, .45, 1.4, '#8b9694', 4.15, 2.4, 0).box(.14, .45, 1.4, '#8b9694', 6.6, 2.4, 0);
    b.box(.34, 2.2, .1, STAAL, 6.6, 1.1, -.7).box(.34, 2.2, .1, STAAL, 6.6, 1.1, .7).box(.34, .12, 1.5, STAAL, 6.6, 2.2, 0);
    b.box(.34, .44, .1, DONKER, 4.55, 1.28, -1.16); for (const z of [-.6, .6]) b.cyl(.09, .07, .06, DONKER, 5.3, .01, z);
    b.net(mSluis, sluis); bord(sluis, .5, .13, 'SLUIS', 4.55, 1.62, -1.19, 0, { bg: ORANJE, k: '#16110c', mist: true });
  }
  const deur = (x, luik) => { const g = new T.Group(), b = new Bouwer(); b.box(.1, 2.12, 1.3, luik ? '#a8553a' : '#b9c2be', 0, 1.06, 0).box(.14, .12, 1.3, DONKER, 0, .08, 0).box(.14, .12, 1.3, DONKER, 0, 2.06, 0).box(.13, 1.9, .1, GRIJS, 0, 1.06, -.58).box(.13, 1.9, .1, GRIJS, 0, 1.06, .58).tor(.24, .03, STAAL, 0, 1.5, 0, { ry: PI / 2 }).tor(.17, .022, STAAL, -.09, .85, 0, { ry: PI / 2 }).cyl(.03, .03, .2, STAAL, -.03, .85, 0, { rz: PI / 2 }); for (let i = 0; i < 3; i++) b.box(.02, .34, .02, STAAL, -.09, .85, 0, { rx: i * PI / 3 }); b.cyl(.21, .21, .11, '#0b2e39', 0, 1.5, 0, { rz: PI / 2, seg: 22 }); b.net(mSluis, g); g.position.set(x, 0, 0); scene.add(g); return g; };
  W.deurA = deur(4.0, false); W.deurB = deur(6.6, true);
  W.sluisWater = new T.Mesh(new T.PlaneGeometry(2.36, 2.44, 16, 16), new T.MeshPhongMaterial({ color: '#2f8ea0', transparent: true, opacity: .55, shininess: 120, specular: '#e6fbff', side: T.DoubleSide, depthWrite: false })); W.sluisWater.rotation.x = -PI / 2; W.sluisWater.position.set(5.34, -1, 0); scene.add(W.sluisWater); W.sluisWater.visible = false;
  W.sluisLamp = new T.Mesh(new T.BoxGeometry(.5, .06, .5), new T.MeshBasicMaterial({ color: '#9feaf0' })); W.sluisLamp.position.set(5.3, 2.5, 0); sluis.add(W.sluisLamp);

  /* ================= STATION VAN BUITEN ================= */
  {
    const b = new Bouwer(), K = '#aab2ab', K2 = '#8c5a3c';
    b.box(8.7, .35, 6.7, K, 0, 3.0, 0).box(8.7, .3, 6.7, '#5b686a', 0, -.3, 0).box(.2, 3.1, 1.9, K, -4.3, 1.4, -2.4).box(.2, 3.1, 3.1, K, -4.3, 1.4, 1.8).box(.2, .7, 1.7, K, -4.3, 2.6, -.6).box(8.7, 3.1, .2, K, 0, 1.4, 3.28); for (const s of [-1, 1]) { b.box(2.5, 3.1, .2, K, s * 3.05, 1.4, -3.3).box(.2, 3.1, 1.9, K, 4.3, 1.4, s * 2.3); } b.box(3.7, .9, .2, K, 0, 2.6, -3.3).box(3.7, .8, .2, K, 0, .2, -3.3);
    for (const x of [-4.2, -2.1, 2.1, 4.2]) for (const s of [-1, 1]) b.box(.22, 3.5, .22, K2, x, 1.35, s * 3.38); for (const x of [-3.6, 0, 3.6]) for (const s of [-1, 1]) b.cyl(.16, .2, 1.6, '#55625f', x, -1, s * 2.6).cyl(.5, .6, .18, '#4a5654', x, -1.35, s * 2.6);
    b.box(2.9, .3, 3, K, 5.4, 2.85, 0).box(2.9, .3, 3, '#5b686a', 5.4, -.3, 0); for (const s of [-1, 1]) b.box(2.9, 3, .2, K, 5.4, 1.3, s * 1.42).box(.2, 3, .7, K, 6.78, 1.3, s * 1.1).box(.16, 3.2, .16, K2, 6.8, 1.3, s * 1.45); b.box(.2, .6, 1.6, K, 6.78, 2.5, 0);
    /* daktanks en mast */
    for (const z of [-1.4, .2, 1.8]) b.cyl(.55, .55, 3.6, '#98a49c', -1.6, 3.7, z, { rz: PI / 2, seg: 18 }).bol(.55, '#98a49c', .2, 3.7, z).bol(.55, '#98a49c', -3.4, 3.7, z).tor(.57, .05, K2, -2.6, 3.7, z, { ry: PI / 2 }).tor(.57, .05, K2, -.6, 3.7, z, { ry: PI / 2 });
    b.cyl(.06, .09, 4.4, '#6d7a78', 3, 5.3, -1.6).cyl(.02, .02, 1.8, '#6d7a78', 3, 6.8, -1.6, { rz: 1.2 }).cyl(.02, .02, 1.4, '#6d7a78', 3, 6.1, -1.6, { rx: 1.3 });
    /* losgescheurde module links en brokstukken */
    b.cyl(1.9, 1.9, 7, K, -10.5, .3, 7.4, { rz: PI / 2 - .17, ry: .35, seg: 22 }).tor(1.95, .12, K2, -7.3, .85, 6.15, { ry: PI / 2 + .35, rx: .1 }).tor(1.95, .12, K2, -10.5, .3, 7.4, { ry: PI / 2 + .35 }); b.cyl(1.7, 1.7, .06, '#0a1214', -7.02, .9, 6.08, { rz: PI / 2 - .17, ry: .35, seg: 22 });
    for (let i = 0; i < 22; i++) { const x = rn(-9, 0), z = rn(4, 12); b.box(rn(.2, 1.5), rn(.04, .1), rn(.2, .9), i % 3 ? K : K2, x, hoogte(x, z) + .1, z, { rx: rn(-.5, .5), ry: R() * 6, rz: rn(-.4, .4) }); }
    /* schijnwerpers */
    for (const [x, y, z, ry] of [[6.9, 2.9, -1.2, PI / 2], [6.9, 2.9, 1.2, PI / 2], [-1.6, 3.1, -3.5, PI]]) b.box(.34, .26, .26, DONKER, x, y, z, { ry: ry + PI / 2 });
    b.net(mRomp, buiten); W.naambord = bord(buiten, 3, .6, 'NEREUS-9', 5.4, 2.2, -1.53, PI, { bg: '#aab2ab', k: '#a5401e', mist: true }); bord(buiten, 3, .6, 'NEREUS-9', 5.4, 2.2, 1.53, 0, { bg: '#aab2ab', k: '#a5401e', mist: true }); bord(buiten, 1.1, .3, 'NEREUS-9', 6.9, 2.52, 0, PI / 2, { bg: '#aab2ab', k: '#a5401e', mist: true });
  }
  W.ramen = new T.Mesh(new T.PlaneGeometry(2.9, 1.3), new T.MeshBasicMaterial({ color: '#ffd9a0' })); W.ramen.position.set(0, 1.5, -3.2); W.ramen.rotation.y = PI; W.ramen.visible = false; buiten.add(W.ramen);

  /* lichtbundels: gewone kegels met een verlooptekening, dus goedkoop */
  const mBundel = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { k: { value: new T.Color('#8fd8e0') }, a: { value: .2 }, tijd: W.tijd }, vertexShader: 'varying vec2 u; varying float f; varying float d; void main(){u=uv; vec3 n=normalize(normalMatrix*normal); vec4 m=modelViewMatrix*vec4(position,1.); f=abs(dot(n,normalize(-m.xyz))); d=-m.z; gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform vec3 k; uniform float a; uniform float tijd; varying vec2 u; varying float f; varying float d; void main(){float s=.85+.15*sin(u.x*40.+tijd*.4); gl_FragColor=vec4(k*a*pow(u.y,1.6)*pow(f,1.5)*s*exp(-d*.03)*smoothstep(.3,2.,d),1.);}' });
  W.bundels = new T.Group(); buiten.add(W.bundels);
  for (const [x, y, z, ry, tilt, l] of [[7, 2.9, -1.2, .25, -.32, 15], [7, 2.9, 1.2, -.25, -.32, 15], [-1.6, 3.1, -3.6, PI / 2, -.4, 11]]) { const g = new T.CylinderGeometry(.12, l * .24, l, 20, 1, true); g.translate(0, -l / 2, 0); const m = new T.Mesh(g, mBundel); m.position.set(x, y, z); m.rotation.set(0, ry, PI / 2 + tilt, 'YXZ'); W.bundels.add(m); }

  /* ================= BODEM, ROTSEN, WRAK ================= */
  {
    const g = new T.PlaneGeometry(200, 140, 100, 70); g.rotateX(-PI / 2); g.translate(42, 0, 0); const p = g.attributes.position, n = p.count, kl = new Float32Array(n * 3), k = new T.Color(), k2 = new T.Color();
    for (let i = 0; i < n; i++) p.setY(i, hoogte(p.getX(i), p.getZ(i))); g.computeVertexNormals();
    for (let i = 0; i < n; i++) { const st = g.attributes.normal.getY(i), x = p.getX(i), z = p.getZ(i); k.set('#4b6a66').lerp(k2.set('#1d3438'), klem((1 - st) * 5, 0, 1)); k.lerp(k2.set('#35525e'), .5 + .5 * Math.sin(x * .3 + Math.sin(z * .4) * 2)); kl.set([k.r, k.g, k.b], i * 3); }
    g.setAttribute('color', new T.BufferAttribute(kl, 3)); g.setAttribute('gl', new T.BufferAttribute(new Float32Array(n), 1)); g.setAttribute('zw', new T.BufferAttribute(new Float32Array(n), 1)); g.setAttribute('rd', new T.BufferAttribute(new Float32Array(n * 4).map((_, i) => i % 4 < 2 ? 5 : 10), 4)); g.deleteAttribute('uv');
    const m = new T.Mesh(g, mBodem); buiten.add(m);
  }
  const PAD = [[6.9, 0], [14, 1], [21, -5], ...[PLAATS.posten[0]], [34, -5], [41, 6], ...[PLAATS.posten[1]], [60, 12], [68, 1], ...[PLAATS.posten[2]]];
  const padKr = new T.CatmullRomCurve3(PAD.map(([x, z]) => new T.Vector3(x, 0, z))), padP = padKr.getSpacedPoints(150); for (const p of padP) p.y = Math.max(hoogte(p.x, p.z) + .07, -9);
  const vrij = (x, z, r) => { if (Math.abs(x - 1.2) < 7.5 + r && Math.abs(z) < 5 + r) return false; if (x < -3 && z > -6 && z < 11 && x > -16) return false; for (const p of padP) if ((p.x - x) ** 2 + (p.z - z) ** 2 < r * r) return false; for (const [a, b] of [...PLAATS.posten, ...PLAATS.longen, ...PLAATS.grotten, ...PLAATS.stenen, PLAATS.mond]) if ((a - x) ** 2 + (b - z) ** 2 < (r + 1.4) ** 2) return false; return true; };
  /* verdelen in vakken, zodat wat buiten beeld valt niet wordt getekend */
  const VAK = [[-40, 12], [12, 26], [26, 40], [40, 54], [54, 68], [68, 82], [82, 120]], GLOEI = []; W.vakken = [];
  function zaai(geo, mat, n, r, plek, opt = {}) { const lijst = []; for (let t = 0; t < n * 12 && lijst.length < n; t++) { const [x, z] = plek(); if (!vrij(x, z, r)) continue; lijst.push([x, z]); } for (const [a, b] of VAK) { const d = lijst.filter(q => q[0] >= a && q[0] < b); if (!d.length) continue; const m = new T.InstancedMesh(geo, mat, d.length); d.forEach(([x, z], i) => { const s = rn(opt.min || .8, opt.max || 1.25); M4.compose(P0.set(x, hoogte(x, z) + (opt.y || -.06), z), Q.setFromEuler(E.set(opt.scheef ? rn(-.3, .3) : 0, R() * 6.3, opt.scheef ? rn(-.3, .3) : 0)), v3.set(s, s * rn(.85, 1.2), s)); m.setMatrixAt(i, M4); if (opt.kl) m.setColorAt(i, new T.Color(opt.kl[R() * opt.kl.length | 0])); }); m.computeBoundingSphere(); buiten.add(m); W.vakken.push(m); if (opt.pods) for (let i = 0; i < d.length; i++) { m.getMatrixAt(i, M4); const fa = M4.elements[12] * 1.7 + M4.elements[14] * .9, sc = Math.hypot(M4.elements[0], M4.elements[2]); for (const q of opt.pods) { v3.set(q[0], q[1], q[2]).applyMatrix4(M4); GLOEI.push([v3.x, v3.y, v3.z, q[3], q[4] * sc, fa, q[1], opt.maat * sc]); } } } return lijst; }
  const rotsGeo = (s, k = '#33494c') => { const g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { v3.fromBufferAttribute(p, i); const f = 1 + .22 * Math.sin(v3.x * 3.1 + s) * Math.cos(v3.y * 2.7 - s) + .16 * Math.sin(v3.z * 5.3 + s * 2) + .06 * Math.sin(v3.x * 11 + v3.y * 9); p.setXYZ(i, v3.x * f * 1.15, v3.y * f * .72, v3.z * f); } g.computeVertexNormals(); return new Bouwer().voeg(g, (x, y) => y > .35 ? '#4a6a62' : k).geo(); };
  const overal = () => [rn(-20, 100), rn(-38, 38)], bos = () => { if (R() < .14) return [rn(-32, -15), rn(-16, 14)]; const x = 12 + Math.sqrt(R()) * 82; return [x, rn(-1, 1) * 32]; }, langs = () => { const p = padP[10 + (R() * (padP.length - 12) | 0)], a = R() * 6.3, d = rn(2, 8); return [p.x + Math.cos(a) * d, p.z + Math.sin(a) * d]; };
  zaai(rotsGeo(1), mBodem, 30, 2.2, overal, { min: .6, max: 2.6, scheef: 1, y: -.2 }); zaai(rotsGeo(4, '#2b3f46'), mBodem, 34, 1.2, langs, { min: .2, max: .8, scheef: 1, y: -.05 });
  /* schuilplekken: bogen van rots waar je onder kunt */
  { const b = new Bouwer(); for (const [x, z, r] of PLAATS.grotten) { const h = hoogte(x, z); b.basis = new T.Matrix4().makeRotationY(r).setPosition(x, h, z); const g = new T.TorusGeometry(1.9, .62, 9, 20, PI), p = g.attributes.position; for (let i = 0; i < p.count; i++) { v3.fromBufferAttribute(p, i); const f = 1 + .13 * Math.sin(v3.x * 2.3 + v3.z * 3 + r) + .09 * Math.sin(v3.y * 5 + r * 3); p.setXYZ(i, v3.x * f, v3.y * f, v3.z * f * 2.3); } g.computeVertexNormals(); b.voeg(g, (x2, y) => y > 1.9 ? '#47665f' : '#30474b', 0, -.3, 0); for (let i = 0; i < 9; i++) b.bol(.05, '#58e0c0', Math.cos(.3 + i * .3) * 1.22, Math.sin(.3 + i * .3) * 1.2 - .25, rn(-.8, .8), { gl: 1.2, seg: 6, hs: 4 }); } b.net(mBodem, buiten); }
  /* in de verte: de boeg van een schip, het derde gebied van het hele spel */
  { const b = new Bouwer(), h = hoogte(57, -41); b.basis = new T.Matrix4().makeRotationFromEuler(new T.Euler(.1, .5, -.28)).setPosition(57, h - 1, -41); const s = new T.Shape(); s.moveTo(-4, 0); s.lineTo(-5.5, 9); s.lineTo(9, 10.5); s.lineTo(5, 0); s.closePath(); b.voeg(new T.ExtrudeGeometry(s, { depth: 6, bevelEnabled: true, bevelSize: 1.6, bevelThickness: 2.4, bevelSegments: 2 }), '#40383a', 0, 0, -3); b.box(6, 4, 5, '#4a4a48', -2, 11.5, 0).cyl(.2, .25, 9, '#3a3a3a', 1, 15, 0); for (let i = 0; i < 9; i++) b.box(.1, 1.2, .1, '#3a3a3a', -4 + i * 1.5, 10.8 + i * .1, 3.9); b.net(mRomp, buiten); }

  /* ================= LICHTGEVEND BOS ================= */
  const TIP = ['#39e6c8', '#4aa8ff', '#8a6bff'];
  /* zuilwier: hoge gedraaide stelen met een hangende kroon */
  for (let v = 0; v < 3; v++) {
    const pods = [], b = new Bouwer(), h = 6.5 + v * 2.6, sw = (x, y) => .012 * y * y * (5 / h); const pts = []; for (let i = 0; i <= 6; i++) { const q = i / 6; pts.push([Math.sin(q * 4 + v * 2) * .45 * q, h * q, Math.cos(q * 3.4 + v) * .4 * q]); } const top = pts[6];
    const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 10, .2, 5, false), p = g.attributes.position, cu = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))); for (let i = 0; i < p.count; i++) { const q = klem(p.getY(i) / h, 0, 1), c = cu.getPointAt(Math.floor(i / 6) / 10), f = 1.35 - q * .95; p.setXYZ(i, c.x + (p.getX(i) - c.x) * f, c.y + (p.getY(i) - c.y) * f, c.z + (p.getZ(i) - c.z) * f); }
    b.voeg(g, (x, y) => y < h * .4 ? '#1f4448' : '#28595a', 0, 0, 0, { zw: sw, gl: (x, y) => .05 * y / h });
    const n = 7 + v; for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + v, r = 1.3 + (i % 3) * .35, d = 1.5 + (i % 2) * .9 + v * .3, c = Math.cos(a), s = Math.sin(a), q = [[top[0], top[1], top[2]], [top[0] + c * r * .6, top[1] + .35, top[2] + s * r * .6], [top[0] + c * r, top[1] - d * .35, top[2] + s * r], [top[0] + c * r * .95, top[1] - d, top[2] + s * r * .95]]; b.buis(q, .035, '#2f6e68', { n: 5, seg: 3, zw: sw, gl: .1 }); b.bol(.13, TIP[(i + v) % 3], ...q[3], { s: [1, 1.7, 1], seg: 6, hs: 4, gl: .85, zw: sw }); pods.push([...q[3], (i + v) % 3, sw(0, q[3][1])]); }
    for (let i = 0; i < 6; i++) { const q = cu.getPointAt(.25 + i * .11); b.bol(.055, TIP[(v + 1) % 3], q.x + .12 * Math.cos(i * 2), q.y, q.z + .12 * Math.sin(i * 2), { seg: 4, hs: 3, gl: .8, zw: sw }); }
    zaai(b.geo(), mPlant, 22, 1.9, bos, { min: .75, max: 1.3, pods, maat: 1.15 });
  }
  /* lampstruik */
  { const pods = [], b = new Bouwer(), sw = (x, y) => .03 * y; for (let i = 0; i < 7; i++) { const a = i * .9, r = .25 + (i % 3) * .2, h = .7 + (i * 37 % 10) * .1, x = Math.cos(a) * r, z = Math.sin(a) * r; b.buis([[0, 0, 0], [x * .7, h * .6, z * .7], [x * 1.5, h, z * 1.5]], .028, '#2c5a50', { n: 3, seg: 3, zw: sw }); b.bol(.085, TIP[i % 2], x * 1.5, h, z * 1.5, { seg: 5, hs: 4, gl: .85, zw: sw }); if (i % 2 === 0) pods.push([x * 1.5, h, z * 1.5, i % 2, sw(0, h)]); } for (let i = 0; i < 5; i++) b.voeg(new T.ConeGeometry(.1, .7, 4, 1, true), '#1f4a48', Math.cos(i * 1.3) * .2, .3, Math.sin(i * 1.3) * .2, { rx: Math.sin(i) * .5, rz: Math.cos(i) * .5, zw: sw, s: [1, 1, .3] }); zaai(b.geo(), mPlant, 92, 1.1, () => R() < .6 ? langs() : bos(), { min: .7, max: 1.5, pods, maat: .6 }); }
  /* veldgras met lichte punten */
  { const b = new Bouwer(); for (let i = 0; i < 7; i++) { const g = new T.PlaneGeometry(.05, .55 + R() * .4, 1, 2); g.translate(0, .3, 0); const p = g.attributes.position; for (let j = 0; j < p.count; j++) { const y = p.getY(j); p.setX(j, p.getX(j) * (1.1 - y)); p.setZ(j, y * y * .5); } g.computeVertexNormals(); b.voeg(g, (x, y) => y > .5 ? '#49cdb4' : '#1f4c48', rn(-.3, .3), 0, rn(-.3, .3), { ry: R() * 6.3, zw: (x, y) => .07 * y, gl: (x, y) => y > .5 ? .55 : 0 }); } zaai(b.geo(), mPlant, 340, .7, () => R() < .7 ? langs() : bos(), { min: .7, max: 1.7 }); }
  /* waaierkoraal */
  { const b = new Bouwer(); const tak = (x, y, a, l, d) => { const x2 = x + Math.sin(a) * l, y2 = y + Math.cos(a) * l; b.buis([[x, y, 0], [(x + x2) / 2, (y + y2) / 2, .03], [x2, y2, 0]], .018 + d * .009, d > 1 ? '#5a3a4a' : '#8a4a62', { n: 2, seg: 3, gl: d ? 0 : .2 }); if (d) for (const q of [-.42, .05, .46]) tak(x2, y2, a + q, l * .74, d - 1); else b.bol(.028, '#ff8fb0', x2, y2, 0, { seg: 4, hs: 2, gl: .7 }); }; tak(0, 0, 0, .42, 2); tak(0, 0, .5, .34, 2); zaai(b.geo(), mPlant, 42, 1.1, langs, { min: .8, max: 1.7 }); }
  /* longbloem: geeft zuurstof */
  W.longen = PLAATS.longen.map(([x, z], i) => { const g = new T.Group(), b = new Bouwer(); for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2; b.voeg(new T.SphereGeometry(.5, 8, 6), (x2, y) => y > .1 ? '#e8ffe9' : '#63c98a', Math.cos(a) * .5, .5, Math.sin(a) * .5, { s: [.42, 1.1, .16], ry: -a + PI / 2, rx: .5, gl: (x2, y) => .1 + .3 * klem(y * 2, 0, 1), zw: .02 }); } b.bol(.42, '#7dffae', 0, .42, 0, { s: [1, .9, 1], gl: .6 }); b.cyl(.2, .5, .4, '#2c5a50', 0, .1, 0); const m = new T.MeshLambertMaterial({ side: T.DoubleSide }), gl = { value: 1 }; m.userData.gloed = gl; b.net(verf(m, { vuil: .2 }), g); g.position.set(x, hoogte(x, z), z); g.scale.setScalar(1.25); buiten.add(g); return { g, gl, p: new T.Vector3(x, hoogte(x, z) + 1.1, z), vol: 1 }; });

  /* zachte gloed om elk lichtje: één puntenwolk in plaats van een dure nabewerking */
  { const n = GLOEI.length, p = new Float32Array(n * 3), k = new Float32Array(n * 3), e = new Float32Array(n * 4), K = TIP.map(c => new T.Color(c)); GLOEI.forEach((q, i) => { p.set(q.slice(0, 3), i * 3); const c = K[q[3]]; k.set([c.r, c.g, c.b], i * 3); e.set(q.slice(4), i * 4); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('k', new T.BufferAttribute(k, 3)); g.setAttribute('e', new T.BufferAttribute(e, 4));
    W.gloeiM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { tijd: W.tijd, gloed: W.gloed, px: { value: 700 } }, vertexShader: 'attribute vec3 k; attribute vec4 e; uniform float tijd; uniform float gloed; uniform float px; varying vec3 c; void main(){vec3 p=position; p.x+=sin(tijd*.75+e.y+e.z*.45)*e.x; p.z+=cos(tijd*.55+e.y*1.3+e.z*.35)*e.x*.7; vec4 m=modelViewMatrix*vec4(p,1.); float d=-m.z; c=k*gloed*(.75+.25*sin(tijd*1.1+e.y+p.y*.6))*exp(-d*.055)*smoothstep(.4,2.,d)*.62; gl_PointSize=d>38.?0.:min(px*e.w*.95/max(d,.2),220.); gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec3 c; void main(){float r=length(gl_PointCoord-.5)*2.; float a=pow(max(0.,1.-r),2.4); gl_FragColor=vec4(c*a,1.);}' });
    const m = new T.Points(g, W.gloeiM); m.frustumCulled = false; buiten.add(m); W.gloeiN = m; }

  /* ================= KABEL EN LUISTERPOSTEN ================= */
  { const b = new Bouwer(); b.voeg(new T.TubeGeometry(new T.CatmullRomCurve3(padP.filter((_, i) => i % 2 === 0)), 130, .045, 5, false), '#20292b'); b.net(mBodem, buiten);
    const n = 76, g = new T.InstancedMesh(new T.SphereGeometry(.07, 6, 5), new T.MeshBasicMaterial({ color: '#ffffff' }), n); for (let i = 0; i < n; i++) { const p = padP[Math.min(150, i * 2)]; M4.makeTranslation(p.x, p.y + .07, p.z); g.setMatrixAt(i, M4); g.setColorAt(i, new T.Color('#221405')); } g.frustumCulled = false; buiten.add(g); W.kabelLicht = g; W.kabelN = n; W.padP = padP; }
  W.posten = PLAATS.posten.map(([x, z], i) => {
    const g = new T.Group(), b = new Bouwer(), y = hoogte(x, z); for (let k = 0; k < 3; k++) { const a = k * 2.094 + .5; b.cyl(.05, .07, 1.5, '#7b6a4e', Math.cos(a) * .5, .5, Math.sin(a) * .5, { rz: Math.cos(a) * .5, rx: -Math.sin(a) * .5, seg: 8 }).cyl(.2, .24, .1, '#4a5654', Math.cos(a) * .85, -.05, Math.sin(a) * .85); }
    b.cyl(.14, .18, 3.4, '#a0a79c', 0, 1.9, 0, { seg: 12 }).box(.5, .95, .74, '#c98436', -.18, 1.35, 0).box(.06, .85, .64, '#28353a', -.43, 1.35, 0).box(.56, .07, .8, '#3a4648', -.18, 1.85, 0).box(.56, .07, .8, '#3a4648', -.18, .86, 0);
    for (const s of [0, 2.094, 4.188]) { b.voeg(new T.ConeGeometry(.5, .6, 16, 1, true), '#b9bfae', Math.cos(s) * .6, 3.2, Math.sin(s) * .6, { rz: PI / 2, ry: -s }); b.cyl(.03, .03, .7, '#6d7a78', Math.cos(s) * .35, 3.2, Math.sin(s) * .35, { rz: PI / 2, ry: -s, seg: 6 }); } b.tor(.16, .03, '#6d7a78', 0, 3.62, 0, { rx: PI / 2 });
    b.net(mRomp, g); const lamp = new T.Mesh(new T.SphereGeometry(.17, 14, 10), new T.MeshBasicMaterial({ color: '#ff8a2a' })); lamp.position.y = 3.8; g.add(lamp); g.position.set(x, y, z); buiten.add(g); bord(g, .5, .16, 'POST ' + (i + 1), -.47, 1.73, 0, -PI / 2, { mist: true, bg: '#28353a' }); return { g, lamp, p: new T.Vector3(x - .46, y + 1.35, z), top: new T.Vector3(x, y + 3.8, z) };
  });

  /* ================= LOSSE DINGEN ================= */
  const ding = f => { const g = new T.Group(), b = new Bouwer(); f(b); b.net(mDing, g); return g; };
  W.wiel = k => ding(b => { b.tor(.17, .022, k || '#c23a22', 0, 0, 0, { seg: 28 }).cyl(.04, .04, .07, STAAL, 0, 0, 0, { rx: PI / 2 }); for (let i = 0; i < 3; i++) b.box(.32, .026, .02, k || '#c23a22', 0, 0, 0, { rz: i * PI / 3 }); b.bol(.03, '#f0e9d8', 0, .17, .02, { seg: 8, hs: 6 }); });
  W.hendel = () => ding(b => { b.cyl(.018, .018, .26, STAAL, 0, 0, .13, { rx: PI / 2 }).cyl(.03, .03, .2, '#d8351f', 0, 0, .27, { rz: PI / 2 }).tor(.03, .008, '#1b2224', -.07, 0, .27, { ry: PI / 2, seg: 12 }).tor(.03, .008, '#1b2224', .07, 0, .27, { ry: PI / 2, seg: 12 }); });
  W.fles = () => ding(b => { b.cyl(.105, .105, .54, ORANJE, 0, 0, 0, { seg: 20 }).bol(.105, ORANJE, 0, .27, 0).bol(.105, '#2a3336', 0, -.27, 0, { s: [1.03, .5, 1.03] }).cyl(.03, .03, .1, STAAL, 0, .4, 0).box(.14, .04, .05, DONKER, 0, .45, 0).tor(.108, .012, '#1b2224', 0, .1, 0, { rx: PI / 2 }).tor(.108, .012, '#1b2224', 0, -.1, 0, { rx: PI / 2 }).box(.1, .12, .01, WIT, 0, 0, .104); });
  W.lampje = () => ding(b => { b.cyl(.04, .036, .13, DONKER, 0, 0, 0, { rx: PI / 2, seg: 16 }).cyl(.055, .042, .05, ORANJE, 0, 0, -.08, { rx: -PI / 2, seg: 16 }).cyl(.046, .046, .005, '#f6fbe8', 0, 0, -.107, { rx: PI / 2, gl: 1, seg: 16 }).box(.05, .02, .08, '#1b2224', 0, -.045, .01); });
  W.stekker = () => ding(b => { b.cyl(.05, .05, .13, GEEL, 0, 0, 0, { rz: PI / 2, seg: 14 }).cyl(.036, .036, .05, STAAL, .085, 0, 0, { rz: PI / 2 }).cyl(.03, .045, .07, RUBBER, -.095, 0, 0, { rz: -PI / 2 }); for (let i = 0; i < 3; i++) b.cyl(.007, .007, .03, '#d8c26a', .12, Math.sin(i * 2.1) * .018, Math.cos(i * 2.1) * .018, { rz: PI / 2, seg: 6 }); });
  W.stopcontact = () => ding(b => { b.cyl(.075, .085, .05, DONKER, 0, 0, 0, { rz: PI / 2, seg: 18 }).cyl(.045, .045, .052, '#05090a', 0, 0, 0, { rz: PI / 2, seg: 16 }).tor(.075, .01, GEEL, -.03, 0, 0, { ry: PI / 2 }); });
  W.draaiknop = () => ding(b => { b.cyl(.09, .1, .06, DONKER, 0, 0, 0, { rx: PI / 2, seg: 24 }).cyl(.075, .08, .05, '#d9ddd2', 0, 0, .05, { rx: PI / 2, seg: 24 }).box(.014, .06, .012, '#d8351f', 0, .04, .08); for (let i = 0; i < 12; i++) b.box(.012, .012, .05, '#a9aea4', Math.cos(i * .5236) * .078, Math.sin(i * .5236) * .078, .05, { rz: i * .5236 }); });
  W.drukknop = k => ding(b => { b.cyl(.06, .065, .03, DONKER, 0, 0, 0, { rx: PI / 2, seg: 20 }).cyl(.042, .045, .04, k, 0, 0, .025, { rx: PI / 2, seg: 20, gl: .5 }); });
  W.lokbaken = () => ding(b => { b.cyl(.05, .05, .16, DONKER, 0, 0, 0).bol(.06, '#ffb04a', 0, .1, 0, { gl: 1.6 }).tor(.055, .01, ORANJE, 0, -.04, 0, { rx: PI / 2 }); });
  W.raap = { metaal: () => ding(b => { b.box(.22, .03, .16, '#98a3a5', 0, 0, 0, { rz: .3 }).box(.12, .1, .025, '#a8553a', .06, .05, .02, { ry: .5, rx: .3 }).cyl(.03, .03, .12, '#b9c2be', -.06, .05, 0, { rz: 1.1 }); }), spoor: () => ding(b => { b.bol(.075, '#ffcf5a', 0, .06, 0, { gl: 1.5, seg: 9, hs: 7 }).bol(.045, '#ffe7a0', .08, .02, .04, { gl: 1.4, seg: 7, hs: 5 }).bol(.035, '#ffcf5a', -.05, 0, .07, { gl: 1.4, seg: 7, hs: 5 }); }), spons: () => ding(b => { for (let i = 0; i < 4; i++) b.cyl(.045, .03, .14 + i * .03, '#a9f0ff', Math.cos(i * 1.6) * .06, .06, Math.sin(i * 1.6) * .06, { open: true, seg: 8, gl: .35, rx: Math.sin(i * 1.6) * .3, rz: -Math.cos(i * 1.6) * .3 }); }), chip: () => ding(b => { b.box(.2, .05, .14, ORANJE, 0, .03, 0).box(.14, .012, .08, '#0c2a33', 0, .06, 0).box(.03, .02, .03, '#9ff0e0', .07, .06, .04, { gl: 1.6 }); }) };

  /* duikhandschoen met vingers die kunnen sluiten */
  W.handschoen = s => { const g = new T.Group(), b = new Bouwer(); b.box(.075, .032, .085, '#20282b', 0, 0, .01).bol(.045, '#20282b', 0, 0, .045, { s: [.9, .55, 1] }).cyl(.04, .046, .09, ORANJE, 0, 0, .1, { rx: PI / 2 }).tor(.043, .009, '#141a1c', 0, 0, .065, { seg: 16 }).box(.06, .014, .06, '#39474b', 0, .02, .005); b.net(mDing, g); const v = new T.Group(), c = new Bouwer(); for (let i = 0; i < 4; i++) { const x = -.03 + i * .02, l = [.055, .065, .062, .05][i]; c.cyl(.0095, .0105, l, '#2a3437', x, 0, -l / 2, { rx: PI / 2, seg: 8 }).bol(.0105, '#39474b', x, 0, -l, { seg: 8, hs: 6 }); } c.net(mDing, v); v.position.z = -.032; g.add(v); const w = new T.Group(), e = new Bouwer(); for (let i = 0; i < 4; i++) { const x = -.03 + i * .02; e.cyl(.0085, .0095, .035, '#2a3437', x, 0, -.0175, { rx: PI / 2, seg: 8 }).bol(.009, ORANJE, x, 0, -.035, { seg: 8, hs: 6 }); } e.net(mDing, w); w.position.z = -.06; v.add(w); const d = new T.Group(), f = new Bouwer(); f.cyl(.01, .012, .055, '#2a3437', 0, 0, -.027, { rx: PI / 2, seg: 8 }).bol(.011, ORANJE, 0, 0, -.055, { seg: 8, hs: 6 }); f.net(mDing, d); d.position.set(-s * .038, -.004, .02); d.rotation.y = s * .75; g.add(d); g.userData.sluit = q => { v.rotation.x = -q * 1.25; w.rotation.x = -q * 1.3; d.rotation.set(-q * .5, s * (.75 - q * .5), 0); }; g.userData.sluit(.15); return g; };

  /* ================= DIEREN ================= */
  /* glasdraadjes: kleine school, ongevaarlijk */
  { const b = new Bouwer(); b.bol(.05, '#bfe9ff', 0, 0, 0, { s: [.35, .8, 2.3], seg: 5, hs: 4, gl: .25 }).voeg(new T.ConeGeometry(.05, .08, 3), '#7ac8ff', 0, 0, -.14, { rx: PI / 2, s: [.25, 1, 1], gl: .4 }).bol(.013, '#eaffff', 0, .012, .08, { gl: 1.4, seg: 5, hs: 4 }); const n = 72, m = new T.InstancedMesh(b.geo(), mDier, n); m.frustumCulled = false; buiten.add(m); W.vissen = { m, n, d: Array.from({ length: n }, (_, i) => ({ s: i / 18 | 0, a: R() * 6.3, r: rn(.6, 2.8), h: rn(-1, 1), v: rn(.35, .7), x: rn(-1, 1), y: 0, z: rn(-1, 1) })) }; W.scholen = [[18, 1.8, -6], [36, 2.6, 3], [55, 3, 8], [70, 2.6, -2]].map(p => new T.Vector3(...p)); }
  /* sluierkwal: drijft, kleurt het water */
  { const b = new Bouwer(), g = new T.SphereGeometry(.5, 12, 6, 0, PI * 2, 0, PI * .55); b.voeg(g, (x, y) => y > .25 ? '#c9b3ff' : '#6b4fd8', 0, 0, 0, { s: [1, .8, 1], gl: (x, y) => .35 + .4 * (1 - y * 2), zw: .015 }).bol(.16, '#ffd0f0', 0, .1, 0, { gl: 1.1, seg: 8, hs: 6 }); for (let i = 0; i < 9; i++) { const a = i * .698, r = i % 3 ? .36 : .1, g2 = new T.PlaneGeometry(.06, 1.9, 1, 5); g2.translate(0, -.95, 0); b.voeg(g2, '#8f7bff', Math.cos(a) * r, 0, Math.sin(a) * r, { ry: a, gl: (x, y) => .5 + y * .22, zw: (x, y) => .07 * -y }); } const n = 13, m = new T.InstancedMesh(b.geo(), mDier, n); m.frustumCulled = false; buiten.add(m); W.kwallen = { m, n, d: Array.from({ length: n }, () => { const [x, z] = bos(); return { x, z, y: rn(2.5, 6), f: R() * 6, s: rn(.7, 1.7) }; }) }; }
  /* knipper: nieuwsgierig dier dat met licht praat */
  { const g = new T.Group(), b = new Bouwer(), lf = new T.SphereGeometry(.16, 18, 12); b.voeg(lf, (x, y) => y > .03 ? '#7fa39c' : '#3f7a78', 0, 0, 0, { s: [1.25, .62, 1], gl: .22 }); for (const s of [-1, 1]) b.bol(.055, '#f6fbf2', s * .11, .035, .11, { gl: .5 }).bol(.034, '#05090b', s * .122, .037, .148, { seg: 10, hs: 8 }).bol(.01, '#ffffff', s * .116, .052, .178, { gl: 2, seg: 5, hs: 4 }); for (let i = 0; i < 9; i++) { const a = PI + (i - 4) * .3, c = Math.sin(a), d = Math.cos(a); b.buis([[c * .1, -.03, d * .1], [c * .2, -.1, d * .2], [c * .24, -.2, d * .27], [c * .2, -.27, d * .33]], .014, '#3f8f88', { n: 6, seg: 5, zw: (x, y) => .05 * -y, gl: .2 }); } const m1 = new T.MeshLambertMaterial(); W.knipGl = { value: 1 }; m1.userData.gloed = W.knipGl; b.net(verf(m1, { vuil: .1 }), g); const c = new Bouwer(); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; c.bol(.016, '#ffffff', Math.sin(a) * .195, -.012, Math.cos(a) * .158, { seg: 6, hs: 5 }); } c.tor(.07, .009, '#ffffff', 0, .098, -.01, { rx: PI / 2, seg: 18 }); W.knipM = new T.MeshBasicMaterial({ color: '#39e6c8' }); c.net(W.knipM, g); buiten.add(g); W.knipper = g; g.scale.setScalar(1.15); }

  /* THE WATCHER: geen tanden, geen ogen zoals wij. Een donkere klok met een ring van honderden luisterende lichtjes. */
  {
    const g = new T.Group(), b = new Bouwer(), prof = [[0, 2.6], [1.0, 3.1], [1.9, 4.1], [2.5, 4.9], [2.85, 4.7], [3.15, 3.7], [3.45, 2], [3.3, 0], [2.9, -3], [2.5, -7], [2.0, -12], [1.4, -18], [.8, -25], [.25, -33], [0, -35]];
    const lg = new T.LatheGeometry(prof.map(p => new T.Vector2(p[0], p[1])), 30); lg.rotateX(PI / 2); b.voeg(lg, (x, y, z) => { if (z > 2.5 && Math.hypot(x, y) < 2.55) return '#010304'; const a = Math.atan2(y, x), s = Math.sin(a * 9) > .72; return s ? '#16333c' : y > 0 ? '#14262c' : '#0b171b'; }, 0, 0, 0, { s: [1.18, .82, 1], zw: 1, gl: 0 });
    /* zijzomen die golven als een mantel */
    for (const s of [-1, 1]) { const p = new T.PlaneGeometry(1, 1, 4, 34), a = p.attributes.position; for (let i = 0; i < a.count; i++) { const u = a.getX(i) + .5, v = .5 - a.getY(i), z = 2.5 - v * 33, w = 3.6 * Math.sin(PI * Math.pow(v, .7)) * u, rz = 3.55 * (1 - v * .85); a.setXYZ(i, s * (rz + w), -.3 - u * u * .9 + Math.sin(v * 22) * u * .5, z); } p.computeVertexNormals(); b.voeg(p, (x, y, z) => '#12262d', 0, 0, 0, { zw: 1, gl: 0 }); for (let i = 0; i < 30; i++) { const v = .05 + i / 32, z = 2.5 - v * 33; b.bol(.075, '#3fb8c8', s * (3.55 * (1 - v * .85) + 3.6 * Math.sin(PI * Math.pow(v, .7)) * .96), -1.1, z, { zw: 1, gl: .7, seg: 5, hs: 4 }); } }
    /* hangende voeldraden */
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, x = Math.cos(a) * 2.4, l = 7 + (i * 5 % 4) * 2, g2 = new T.PlaneGeometry(.1, l, 1, 12); g2.translate(0, -l / 2, 0); b.voeg(g2, '#1b3a44', x, -1.2 - Math.abs(Math.sin(a)) * .8, 2.2 + Math.sin(a) * 1.6, { ry: a, rx: .5, zw: 1, gl: (x2, y) => y < -l + 1 ? .8 : .04 }); }
    const m1 = new T.MeshLambertMaterial({ side: T.DoubleSide }); W.huidGl = { value: 1 }; m1.userData.gloed = W.huidGl; const lijf = b.net(verf(m1, { vuil: .7, schaal: .22, slang: true }), g); lijf.frustumCulled = false;
    /* de ring */
    const c = new Bouwer(); [[2.25, 64, .062], [1.86, 54, .05], [1.5, 46, .042], [1.16, 36, .034]].forEach(([r, n, d], k) => { for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + k * .05; c.voeg(new T.OctahedronGeometry(d, 0), '#ffffff', Math.cos(a) * r * 1.18, Math.sin(a) * r * .84, 2.75 + Math.pow(r / 2.4, 1.6) * 2.15, {}); } });
    W.ringM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { tijd: W.tijd, kracht: { value: 1 }, open: { value: 0 }, k: { value: new T.Color('#9fe9ff') }, mist: { value: .03 } }, vertexShader: 'uniform float open; varying float a; varying float r; varying float d; void main(){vec3 p=position; r=length(p.xy); a=atan(p.y,p.x); p.xy*=mix(.72,1.,open); p.z+=open*.25; vec4 m=modelViewMatrix*vec4(p,1.); d=-m.z; gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float tijd; uniform float kracht; uniform vec3 k; uniform float mist; varying float a; varying float r; varying float d; void main(){float g=.35+.65*pow(.5+.5*sin(a*3.-tijd*1.6+r*3.),2.); gl_FragColor=vec4(k*g*kracht*1.7*exp(-d*mist),1.);}' });
    const ring = c.net(W.ringM, g); ring.frustumCulled = false; ring.renderOrder = 2;
    /* zachte gloed over de ring */
    const gt = doek(256, 256, q => { const e = q.createRadialGradient(128, 128, 40, 128, 128, 128); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(.55, 'rgba(70,170,200,.55)'); e.addColorStop(.72, 'rgba(60,150,190,.38)'); e.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = e; q.fillRect(0, 0, 256, 256); }); W.ringGl = new T.Mesh(new T.PlaneGeometry(7.4, 6.4), new T.MeshBasicMaterial({ map: gt, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); W.ringGl.position.z = 5.1; g.add(W.ringGl);
    g.visible = false; buiten.add(g); W.watcher = g;
  }

  /* ================= WATER: achtergrond, zweefstof, bellen ================= */
  const lucht = new T.Mesh(new T.SphereGeometry(70, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { m: { value: new T.Color('#04232e') }, top: { value: new T.Color('#0d5a70') }, neer: { value: new T.Color('#01090d') }, d: { value: 1 } }, vertexShader: 'varying float y; void main(){y=normalize(position).y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 m; uniform vec3 top; uniform vec3 neer; uniform float d; varying float y; void main(){vec3 k=y>0.?mix(m,top,pow(y,.9)):mix(m,neer,pow(-y,.6)); gl_FragColor=vec4(k*d,1.);\n#include <colorspace_fragment>\n}' })); lucht.renderOrder = -10; lucht.frustumCulled = false; buiten.add(lucht); W.lucht = lucht;
  { const n = 1500, p = new Float32Array(n * 3), f = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([R() * 24, R() * 14, R() * 24], i * 3); f[i] = R(); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('f', new T.BufferAttribute(f, 1));
    W.stofM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { tijd: W.tijd, oog: { value: new T.Vector3() }, lp: { value: new T.Vector3() }, lr: { value: new T.Vector3(0, 0, -1) }, lk: { value: 0 }, px: { value: 600 } }, vertexShader: 'attribute float f; uniform float tijd; uniform vec3 oog; uniform vec3 lp; uniform vec3 lr; uniform float lk; uniform float px; varying float a; void main(){vec3 b=vec3(24.,14.,24.); vec3 p=position+vec3(sin(tijd*.13+f*9.)*.8,-tijd*(.05+f*.09),cos(tijd*.11+f*7.)*.8); p=mod(p-oog,b)-b*.5+oog; vec3 q=p-lp; float l=length(q); float c=dot(q/max(l,.01),lr); float s=lk*smoothstep(.86,.97,c)*exp(-l*.16); vec4 m=modelViewMatrix*vec4(p,1.); float d=-m.z; a=(.16+.9*s)*smoothstep(.25,1.1,d)*(1.-smoothstep(7.,12.,d)); gl_PointSize=min(px*(.008+f*.014)/max(d,.1),9.); gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float a; void main(){vec2 c=gl_PointCoord-.5; float r=1.-smoothstep(.1,.5,length(c)); gl_FragColor=vec4(vec3(.65,.9,.95)*a*r,1.);}' });
    W.stof = new T.Points(g, W.stofM); W.stof.frustumCulled = false; scene.add(W.stof); W.stof.visible = false; }
  { const n = 70, m = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshPhongMaterial({ color: '#8fdcea', transparent: true, opacity: .3, shininess: 140, specular: '#ffffff', depthWrite: false }), n); m.frustumCulled = false; scene.add(m); W.bellen = { m, n, i: 0, d: Array.from({ length: n }, () => ({ l: 0, x: 0, y: -99, z: 0, r: 0, v: 0, f: R() * 6 })) };
    W.bel = (x, y, z, r = .03, sp = .15) => { const q = W.bellen.d[W.bellen.i = (W.bellen.i + 1) % n]; q.x = x + rn(-sp, sp); q.y = y; q.z = z + rn(-sp, sp); q.r = r * rn(.5, 1.5); q.v = .6 + q.r * 9; q.l = 3.2; }; }
  /* waterstralen uit de lekke leiding */
  { const n = 160, p = new Float32Array(n * 3); W.straal = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(p, 3)), new T.PointsMaterial({ color: '#bfeaf2', size: .03, transparent: true, opacity: .75, fog: false, depthWrite: false })); W.straal.frustumCulled = false; W.straalD = Array.from({ length: n }, () => ({ t: R(), a: rn(-.5, .5), b: rn(-.25, .45), v: rn(2.2, 3.4), k: R() < .5 })); binnen.add(W.straal); }

  return Object.assign(W, { verf, mRomp, mSluis, mBodem, mPlant, mDier, deur, KL: { WIT, GRIJS, DONKER, STAAL, ORANJE, GEEL, RUBBER, TEAL }, rn, hoogte, binnen, sluis, buiten, mLicht, mNood, mBundel, Bouwer, mDing, doek, LET, bord });
}
