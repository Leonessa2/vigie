// Objets de collection génériques et originaux : aucune marque, aucun personnage existant.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = { encre: '#16131a', blanc: '#fbf7ef', rouge: '#f0371f', bleu: '#2446f0', jaune: '#ffc21a', rose: '#ff86bd', vert: '#12b571', ciel: '#6fcbff', or: '#ffc94d' };
const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.18, ...o });
const metal = (color, o = {}) => mat(color, { metalness: 0.12, roughness: 0.24, clearcoat: 0.5, envMapIntensity: 2.3, ...o });
const verre = (o = {}) => mat('#ffffff', { transparent: true, opacity: 0.2, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.6, depthWrite: false, ...o });
const M = (g, m, p = [0, 0, 0], r = [0, 0, 0], s = 1) => {
  const x = new THREE.Mesh(g, m); x.position.set(...p); x.rotation.set(...r);
  if (Array.isArray(s)) x.scale.set(...s); else x.scale.setScalar(s);
  x.castShadow = x.receiveShadow = !(m.transparent); return x;
};
const G = (...e) => { const g = new THREE.Group(); g.add(...e); return g; };
const pose = (g, p = [0, 0, 0], r = [0, 0, 0], s = 1) => { g.position.set(...p); g.rotation.set(...r); g.scale.setScalar(s); return g; };
const boite = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 6, r);
const cyl = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 72);
const sph = (r) => new THREE.SphereGeometry(r, 72, 48);
const caps = (r, l) => new THREE.CapsuleGeometry(r, l, 12, 40);

const etoile = (R, r, n = 5) => {
  const s = new THREE.Shape();
  for (let i = 0; i < n * 2; i++) {
    const a = Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r : R;
    s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k);
  }
  s.closePath(); return s;
};
const ext = (s, depth, b = 0.04) => new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 6, curveSegments: 40 }).translate(0, 0, -depth / 2);

function toile(w, h, dessin) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  dessin(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
}
const trace = (x, cx, cy, R, r, n, rot = 0) => {
  x.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = rot - Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r : R; x.lineTo(cx + Math.cos(a) * k, cy + Math.sin(a) * k); }
  x.closePath();
};
const trame = (x, w, h, coul, pas, f) => {
  x.fillStyle = coul;
  for (let j = 0, l = 0; j < h + pas; j += pas * 0.5, l++) for (let i = (l % 2) * pas / 2; i < w + pas; i += pas) {
    const r = f(i / w, j / h) * pas * 0.5; if (r > 0.6) { x.beginPath(); x.arc(i, j, r, 0, 7); x.fill(); }
  }
};

// Couverture : un masque inventé sur un éclat, tramé comme une vieille impression.
const couverture = (fond, eclat, peau, titre) => toile(800, 1200, (x, w, h) => {
  x.fillStyle = fond; x.fillRect(0, 0, w, h);
  trame(x, w, h, C.encre, 26, (u, v) => Math.max(0, v - 0.45) * 0.95);
  x.fillStyle = eclat; trace(x, w / 2, 690, 470, 320, 14, 0.1); x.fill();
  x.lineWidth = 16; x.strokeStyle = C.encre; x.stroke();
  // buste
  x.fillStyle = peau; x.beginPath(); x.moveTo(120, 1200); x.quadraticCurveTo(140, 930, 400, 930); x.quadraticCurveTo(660, 930, 680, 1200); x.fill(); x.stroke();
  x.fillStyle = C.blanc; trace(x, 400, 1085, 72, 32, 5); x.fill();
  x.fillStyle = peau; x.beginPath(); x.ellipse(400, 715, 170, 215, 0, 0, 7); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(250, 600); x.lineTo(205, 450); x.lineTo(340, 520); x.lineTo(460, 520); x.lineTo(595, 450); x.lineTo(550, 600); x.fill(); x.stroke();
  x.fillStyle = C.blanc;
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(400 + s * 28, 735); x.lineTo(400 + s * 132, 655); x.quadraticCurveTo(400 + s * 120, 765, 400 + s * 28, 735); x.fill(); x.lineWidth = 11; x.stroke(); }
  x.beginPath(); x.moveTo(340, 850); x.quadraticCurveTo(405, 880, 465, 835); x.lineWidth = 14; x.stroke();
  x.fillStyle = C.blanc; x.fillRect(0, 0, w, 262); x.fillStyle = C.encre; x.fillRect(0, 254, w, 14);
  x.fillStyle = C.rouge; x.font = '900 270px "Arial Black"'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.save(); x.translate(w / 2, 146); x.scale(Math.min(1, 720 / x.measureText(titre).width), 1); x.fillText(titre, 0, 0); x.restore();
});

const carteArt = (a, b) => toile(700, 980, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, w, h);
  [a, C.blanc, b, C.ciel, C.rose, a].forEach((c, i, l) => g.addColorStop(i / (l.length - 1), c));
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = '#ffffff55'; x.lineWidth = 46; for (let i = -900; i < 700; i += 130) { x.beginPath(); x.moveTo(i, 1000); x.lineTo(i + 1000, -20); x.stroke(); }
  x.lineWidth = 34; x.strokeStyle = C.blanc; x.strokeRect(17, 17, w - 34, h - 34);
  x.fillStyle = C.encre; trace(x, 350, 430, 285, 130, 5); x.fill();
  x.fillStyle = C.jaune; trace(x, 350, 430, 236, 108, 5); x.fill();
  x.fillStyle = C.encre; x.fillRect(60, 790, w - 120, 110);
  x.fillStyle = C.blanc; x.font = '900 70px "Arial Black"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ROOKIE', 350, 848);
});

const face = (w, h, map, o = {}) => M(new THREE.PlaneGeometry(w, h), mat('#fff', { map, roughness: 0.28, ...o }));

function comic(t, fond, eclat, peau) {
  const f = face(1.6, 2.4, couverture(fond, eclat, peau, t)); f.position.z = 0.056;
  return G(M(boite(1.6, 2.4, 0.1, 0.012), mat(C.blanc, { roughness: 0.7, clearcoat: 0 })), f);
}

function robot(c1, c2, c3) {
  const a = mat(c1), b = mat(c2), d = mat(c3), n = mat(C.encre), w = mat(C.blanc);
  const bras = (s) => G(M(sph(0.2), d, [s * 0.72, 1.62, 0]), M(caps(0.14, 0.42), a, [s * 0.88, 1.3, 0.05], [0, 0, s * 0.3]),
    M(sph(0.2), b, [s * 0.98, 0.98, 0.1]));
  const jambe = (s) => G(M(caps(0.2, 0.26), a, [s * 0.28, 0.5, 0]), M(boite(0.46, 0.28, 0.66, 0.12), b, [s * 0.3, 0.15, 0.09]));
  const oeil = (s) => G(M(cyl(0.19, 0.19, 0.1), w, [s * 0.29, 2.42, 0.63], [Math.PI / 2, 0, 0]), M(cyl(0.1, 0.1, 0.12), n, [s * 0.27, 2.42, 0.65], [Math.PI / 2, 0, 0]),
    M(sph(0.035), w, [s * 0.27 + 0.04, 2.46, 0.71]));
  return G(jambe(1), jambe(-1), bras(1), bras(-1),
    M(boite(1.12, 1.06, 0.84, 0.26), a, [0, 1.28, 0]), M(boite(0.72, 0.5, 0.1, 0.05), w, [0, 1.36, 0.42]),
    M(ext(etoile(0.2, 0.09), 0.05, 0.012), d, [0, 1.36, 0.49]),
    M(boite(1.56, 1.14, 1.16, 0.4), b, [0, 2.4, 0]), M(boite(1.2, 0.66, 0.12, 0.06), n, [0, 2.42, 0.55]), oeil(1), oeil(-1),
    M(cyl(0.2, 0.2, 0.18), d, [0.8, 2.4, 0], [0, 0, Math.PI / 2]), M(cyl(0.2, 0.2, 0.18), d, [-0.8, 2.4, 0], [0, 0, Math.PI / 2]),
    M(cyl(0.035, 0.035, 0.36), metal('#d5d5dc'), [0, 3.1, 0]), M(sph(0.15), d, [0, 3.34, 0]));
}

function ballon(dessin, o) {
  return M(sph(1.25), mat('#fff', { map: toile(2048, 1024, (x, w, h) => {
    const im = x.createImageData(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const ph = i / w * 2 * Math.PI, th = j / h * Math.PI;
      const c = dessin(-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th));
      im.data.set([...c, 255], (j * w + i) * 4);
    }
    x.putImageData(im, 0, 0);
  }), ...o }), [0, 1.25, 0]);
}
const rvb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };

function pochette(c1, c2) {
  const w = 1.9, h = 2.7, g = new THREE.PlaneGeometry(w, h, 160, 220), p = g.attributes.position;
  const art = toile(760, 1080, (x, W, H) => {
    x.fillStyle = c1; x.fillRect(0, 0, W, H);
    x.save(); x.beginPath(); x.rect(0, 0, W, H); x.clip();
    x.strokeStyle = c2; x.lineWidth = 74; for (let i = -1100; i < 900; i += 190) { x.beginPath(); x.moveTo(i, 1120); x.lineTo(i + 1180, -60); x.stroke(); } x.restore();
    x.fillStyle = C.encre; trace(x, 380, 560, 300, 138, 5); x.fill(); x.fillStyle = C.jaune; trace(x, 380, 560, 252, 116, 5); x.fill();
    x.fillStyle = C.encre; x.fillRect(0, 0, W, 70); x.fillRect(0, H - 70, W, 70);
  });
  const dos = [];
  for (const s of [1, -1]) {
    const gg = g.clone(), q = gg.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), u = 1 - Math.abs(x / (w / 2)) ** 3.2, v = Math.max(0, 1 - Math.abs(y / (h / 2 - 0.2)) ** 5);
      const pli = 0.028 * Math.sin(x * 9 + y * 5) * Math.sin(y * 7 - x * 3) * Math.min(1, u * v * 4);
      const dent = Math.abs(y) > h / 2 - 0.18 ? 0.018 * Math.sin(x * 70) : 0;
      q.setZ(i, s * (0.3 * Math.sqrt(Math.max(0, u * v)) + pli + 0.006) + dent);
    }
    gg.computeVertexNormals();
    dos.push(M(gg, mat('#fff', { map: art, metalness: 0.55, roughness: 0.24, side: THREE.DoubleSide })));
  }
  return G(...dos);
}

function slab(a, b) {
  const etiq = toile(700, 200, (x, w, h) => {
    x.fillStyle = C.blanc; x.fillRect(0, 0, w, h); x.fillStyle = C.rouge; x.fillRect(0, 0, w, 24); x.fillRect(0, h - 24, w, 24);
    x.fillStyle = C.encre; x.font = '900 128px "Arial Black"'; x.textBaseline = 'middle'; x.fillText('10', 500, 106);
    x.font = '900 50px "Arial Black"'; x.fillText('GEM', 40, 78); x.fillText('CARD', 40, 132);
  });
  const c = face(1.4, 1.96, carteArt(a, b), { metalness: 0.35, roughness: 0.2 }); c.position.set(0, -0.28, 0.02);
  const e = face(1.4, 0.4, etiq); e.position.set(0, 1.07, 0.02);
  const dos = M(boite(1.5, 2.6, 0.02, 0.01), mat('#e8eef5', { roughness: 0.5 }), [0, -0.02, -0.04]);
  const cadre = new THREE.Shape(); const r = (s, w, h, k) => { s.moveTo(-w + k, -h); s.lineTo(w - k, -h); s.quadraticCurveTo(w, -h, w, -h + k); s.lineTo(w, h - k); s.quadraticCurveTo(w, h, w - k, h); s.lineTo(-w + k, h); s.quadraticCurveTo(-w, h, -w, h - k); s.lineTo(-w, -h + k); s.quadraticCurveTo(-w, -h, -w + k, -h); };
  r(cadre, 0.95, 1.5, 0.12); const t = new THREE.Path(); r(t, 0.78, 1.33, 0.05); cadre.holes.push(t);
  return G(dos, c, e, M(ext(cadre, 0.14, 0.03), mat('#f4f9ff', { transparent: true, opacity: 0.62, roughness: 0.08 })), M(boite(1.86, 2.96, 0.2, 0.06), verre({ opacity: 0.13 })));
}

const piece = (c, d, nu) => G(M(cyl(0.95, 0.95, 0.2), metal(c), [0, 0, 0], [Math.PI / 2, 0, 0]), M(new THREE.TorusGeometry(0.86, 0.075, 20, 90), metal(c), [0, 0, 0.1]),
  ...(nu ? [] : [M(ext(etoile(0.5, 0.23), 0.08, 0.03), mat(d), [0, -0.02, 0.12])]));

const pin = (c, d) => G(M(ext(etoile(1.35, 0.72), 0.14, 0.07), metal(C.or)), M(ext(etoile(1.16, 0.6), 0.1, 0.02), mat(c, { roughness: 0.12, clearcoat: 1 }), [0, 0, 0.12]),
  M(sph(0.12), mat(C.encre), [-0.22, 0.1, 0.2], [0, 0, 0], [0.8, 1.2, 0.5]), M(sph(0.12), mat(C.encre), [0.22, 0.1, 0.2], [0, 0, 0], [0.8, 1.2, 0.5]),
  M(new THREE.TorusGeometry(0.2, 0.04, 12, 40, Math.PI), mat(C.encre), [0, -0.12, 0.19], [0, 0, Math.PI]),
  M(sph(0.1), mat(d), [-0.46, -0.06, 0.18], [0, 0, 0], [1, 0.7, 0.4]), M(sph(0.1), mat(d), [0.46, -0.06, 0.18], [0, 0, 0], [1, 0.7, 0.4]));

function capsule(c) {
  const bas = new THREE.SphereGeometry(1.3, 80, 40, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), haut = new THREE.SphereGeometry(1.3, 80, 40, 0, Math.PI * 2, 0, Math.PI / 2);
  return pose(G(M(bas, mat(c, { side: THREE.DoubleSide })), M(cyl(1.36, 1.36, 0.16), mat(C.blanc)), pose(robot(C.jaune, C.rouge, C.rose), [0, 0.02, 0], [0, 0.2, 0], 0.36),
    M(haut, verre({ opacity: 0.22 }))), [0, 1.3, 0], [0.12, 0, -0.16]);
}

function boiteSurprise(c, d) {
  const q = toile(600, 600, (x, w) => { x.fillStyle = c; x.fillRect(0, 0, w, w); trame(x, w, w, d, 40, (u, v) => v * 0.75); x.fillStyle = C.blanc; x.font = '900 430px "Arial Black"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 44; x.lineJoin = 'round'; x.strokeStyle = C.encre; x.strokeText('?', 300, 310); x.fillText('?', 300, 310); });
  const m = mat('#fff', { map: q });
  const rabat = (r, p) => M(boite(1.8, 0.05, 0.8, 0.02), mat(d), p, r);
  return G(M(new THREE.BoxGeometry(1.9, 1.8, 1.9), [m, m, mat(C.encre), m, m, m], [0, 0.9, 0]),
    rabat([-0.5, 0, 0], [0, 1.98, 1.28]), rabat([0.5, 0, 0], [0, 1.98, -1.28]),
    M(boite(0.8, 0.05, 1.8, 0.02), mat(d), [1.28, 1.98, 0], [0, 0, 0.5]), M(boite(0.8, 0.05, 1.8, 0.02), mat(d), [-1.28, 1.98, 0], [0, 0, -0.5]),
    pose(robot(C.blanc, C.rouge, C.jaune), [0, 0.9, 0], [0, 0.1, 0], 0.62));
}

function disque() {
  const pts = []; for (let r = 0.1; r < 1.4; r += 0.008) pts.push(new THREE.Vector2(r, 0.03 + (r > 0.52 && r < 1.34 ? 0.006 * Math.sin(r * 190) : 0)));
  pts.push(new THREE.Vector2(1.42, 0.0), new THREE.Vector2(1.4, -0.03), new THREE.Vector2(0.1, -0.03));
  const et = toile(512, 512, (x) => { x.fillStyle = C.jaune; x.fillRect(0, 0, 512, 512); x.fillStyle = C.rouge; trace(x, 256, 256, 250, 150, 12); x.fill(); x.fillStyle = C.encre; x.beginPath(); x.arc(256, 256, 24, 0, 7); x.fill(); });
  const d = G(M(new THREE.LatheGeometry(pts, 160), mat('#17141c', { roughness: 0.3, clearcoat: 1, side: THREE.DoubleSide })), M(new THREE.CircleGeometry(0.5, 64), mat('#fff', { map: et }), [0, 0.05, 0], [-Math.PI / 2, 0, 0]));
  const po = face(2.7, 2.7, toile(900, 900, (x, w) => { x.fillStyle = C.rose; x.fillRect(0, 0, w, w); x.strokeStyle = C.encre; x.lineWidth = 46; for (let r = 60; r < 1300; r += 108) { x.beginPath(); x.arc(130, 800, r, 0, 7); x.stroke(); } x.fillStyle = C.jaune; x.beginPath(); x.arc(130, 800, 190, 0, 7); x.fill(); }));
  po.position.z = 0.05;
  return G(pose(d, [0.95, 1.5, -0.06], [Math.PI / 2, 0.4, 0]), pose(G(po, M(boite(2.7, 2.7, 0.09, 0.015), mat(C.blanc))), [-0.35, 1.36, 0]));
}

function voiture(c, d) {
  const s = new THREE.Shape(); s.moveTo(-1.75, 0.3); s.lineTo(-1.78, 0.72); s.quadraticCurveTo(-1.7, 0.95, -1.2, 0.96); s.lineTo(-0.8, 1.0); s.quadraticCurveTo(-0.35, 1.5, 0.2, 1.5); s.quadraticCurveTo(0.75, 1.48, 1.05, 1.0); s.quadraticCurveTo(1.75, 0.92, 1.85, 0.6); s.lineTo(1.82, 0.3); s.closePath();
  const v = new THREE.Shape(); v.moveTo(-0.55, 1.02); v.quadraticCurveTo(-0.25, 1.38, 0.18, 1.38); v.quadraticCurveTo(0.6, 1.36, 0.82, 1.02); v.closePath();
  const r = (x, z) => G(M(cyl(0.42, 0.42, 0.3), mat(C.encre, { roughness: 0.6 }), [x, 0.4, z], [Math.PI / 2, 0, 0]), M(cyl(0.24, 0.24, 0.33), metal(C.or), [x, 0.4, z], [Math.PI / 2, 0, 0]), M(cyl(0.09, 0.09, 0.36), mat(c), [x, 0.4, z], [Math.PI / 2, 0, 0]));
  return G(M(ext(s, 1.3, 0.1), mat(c, { clearcoat: 1, roughness: 0.2 })), M(ext(v, 1.49, 0.01), mat('#1d2740', { roughness: 0.08 })), M(boite(0.5, 0.03, 1.0, 0.01), mat(d), [-1.2, 1.07, 0]),
    r(-1.1, 0.72), r(1.15, 0.72), r(-1.1, -0.72), r(1.15, -0.72), M(boite(0.5, 0.07, 1.6, 0.03), mat(d), [-1.65, 1.36, 0]), M(boite(0.1, 0.4, 0.08, 0.02), mat(C.encre), [-1.6, 1.15, 0.45]), M(boite(0.1, 0.4, 0.08, 0.02), mat(C.encre), [-1.6, 1.15, -0.45]),
    M(sph(0.14), mat(C.jaune), [1.82, 0.72, 0.45], [0, 0, 0], [0.6, 1, 1]), M(ext(etoile(0.26, 0.12), 0.02, 0.006), mat(C.blanc), [0.1, 0.72, 0.765]));
}

function trophee() {
  const p = [[0, 0.9], [0.14, 0.9], [0.12, 1.25], [0.3, 1.45], [0.75, 1.8], [0.95, 2.4], [1.02, 2.95], [0.95, 2.95], [0.86, 2.4], [0.6, 1.9], [0, 1.7]].map((a) => new THREE.Vector2(...a));
  const l = new THREE.SplineCurve(p).getPoints(90);
  const an = (s) => M(new THREE.TorusGeometry(0.48, 0.085, 20, 60, Math.PI * 1.1), metal(C.or), [s * 0.95, 2.4, 0], [0, 0, s > 0 ? -Math.PI * 0.55 : Math.PI * 0.45]);
  return G(M(new THREE.LatheGeometry(l, 100), metal(C.or, { side: THREE.DoubleSide })), an(1), an(-1), M(cyl(0.5, 0.62, 0.22), metal(C.or), [0, 0.82, 0]), M(boite(1.5, 0.72, 1.2, 0.1), mat(C.encre), [0, 0.36, 0]),
    M(boite(0.9, 0.3, 0.06, 0.02), metal(C.or), [0, 0.36, 0.6]), M(ext(etoile(0.38, 0.17), 0.06, 0.03), mat(C.rouge), [0, 2.4, 0.98], [0.12, 0, 0]));
}

function telephone() {
  const e = toile(600, 1200, (x, w, h) => { x.fillStyle = C.ciel; x.fillRect(0, 0, w, h); x.fillStyle = C.blanc; for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) { x.fillStyle = [C.jaune, C.rose, C.blanc, C.vert][(i + j * 2) % 4]; x.fillRect(40 + i * 180, 150 + j * 200, 160, 180); } });
  const f = face(1.72, 3.5, e, { roughness: 0.15 }); f.position.z = 0.135;
  const tel = G(M(boite(1.94, 3.74, 0.24, 0.12), mat(C.encre)), f);
  return G(pose(tel, [0, 0.13, 0.4], [-Math.PI / 2, 0, 0]), pose(robot(C.rouge, C.blanc, C.bleu), [0, 0.28, 0.1], [0, 0, 0], 0.9));
}

function portefeuille() {
  const cu = mat(C.bleu, { roughness: 0.5, clearcoat: 0.25 });
  return G(M(boite(3, 2, 0.28, 0.14), cu, [0, 1, 0.16]), M(boite(2.9, 2.1, 0.16, 0.08), mat('#162fb4', { roughness: 0.5 }), [0, 1.12, -0.16]),
    M(boite(0.95, 0.62, 0.4, 0.14), mat(C.jaune), [1.2, 1, 0.22]), M(cyl(0.13, 0.13, 0.5), metal('#f2f2f5'), [1.05, 1, 0.24], [Math.PI / 2, 0, 0]),
    pose(piece(C.or, C.rouge), [-0.75, 2.2, 0], [0, 0.1, 0.2], 0.8), pose(piece('#d9dbe4', C.vert), [0.45, 2.35, -0.03], [0, -0.1, -0.2], 0.72));
}

const ico = (() => { const f = (1 + 5 ** 0.5) / 2, l = []; for (const a of [-1, 1]) for (const b of [-f, f]) l.push([0, a, b], [a, b, 0], [b, 0, a]); return l.map((v) => V(...v).normalize()); })();

function marteau() {
  const b = mat('#a4481c', { roughness: 0.4 }), o = metal(C.or), tete = G(M(cyl(0.52, 0.52, 1.5), b), ...[-0.62, 0.62].map((y) => M(cyl(0.6, 0.6, 0.3), b, [0, y, 0])), ...[-0.4, 0.4].map((y) => M(cyl(0.555, 0.555, 0.1), o, [0, y, 0])));
  return G(M(cyl(1.05, 1.15, 0.3), b, [-0.2, 0.15, 0]), M(cyl(0.95, 0.95, 0.06), o, [-0.2, 0.32, 0]),
    pose(G(pose(tete, [0, 0, 0], [0, 0, 0]), M(caps(0.14, 2.1), b, [1.35, 0, 0], [0, 0, Math.PI / 2]), M(sph(0.2), o, [2.5, 0, 0])), [-0.15, 1.35, 0], [0, 0.15, 0.32]));
}
function clap() {
  const raies = (w, h, n) => toile(w, h, (x) => { x.fillStyle = C.blanc; x.fillRect(0, 0, w, h); x.fillStyle = C.encre; for (let i = -1; i < n; i++) { const p = w / n; x.beginPath(); x.moveTo(i * p, h); x.lineTo(i * p + p / 2, h); x.lineTo(i * p + p, 0); x.lineTo(i * p + p / 2, 0); x.fill(); } });
  const corps = toile(1200, 800, (x, w, h) => { x.fillStyle = C.encre; x.fillRect(0, 0, w, h); x.strokeStyle = C.blanc; x.lineWidth = 14; x.strokeRect(50, 50, w - 100, h - 100); x.beginPath(); x.moveTo(50, 280); x.lineTo(w - 50, 280); x.moveTo(600, 50); x.lineTo(600, 280); x.stroke(); x.fillStyle = C.blanc; x.font = '900 120px "Arial Black"'; x.fillText('TAKE', 100, 208); x.fillStyle = C.jaune; x.fillText('7', 840, 208); trace(x, 600, 520, 190, 86, 5); x.fill(); });
  const f = face(3, 2, corps); f.position.set(0, 0, 0.1); const r = face(3, 0.42, raies(1200, 168, 7)); r.position.set(0, 1.25, 0.1); const r2 = face(3, 0.42, raies(1200, 168, 7)); r2.position.set(1.5, 0.22, 0.1);
  return pose(G(M(boite(3.02, 2.02, 0.18, 0.03), mat(C.encre)), f, M(boite(3.02, 0.44, 0.18, 0.03), mat(C.blanc), [0, 1.25, 0]), r,
    pose(G(M(boite(3.02, 0.44, 0.18, 0.03), mat(C.blanc), [1.5, 0.22, 0]), r2, M(cyl(0.1, 0.1, 0.26), metal(C.or), [0.12, 0.1, 0], [Math.PI / 2, 0, 0])), [-1.5, 1.5, 0], [0, 0, 0.34])), [0, 1.01, 0], [-0.07, -0.35, 0]);
}
function borne() {
  const bt = (x, z, c) => G(M(cyl(0.24, 0.24, 0.1), mat(C.encre), [x, 1.04, z]), M(cyl(0.18, 0.19, 0.2), mat(c), [x, 1.1, z]));
  return G(M(boite(3.4, 1, 2, 0.16), mat(C.jaune), [0, 0.52, 0]), M(boite(3.1, 0.05, 1.7, 0.02), mat(C.rouge), [0, 1.02, 0]),
    M(cyl(0.42, 0.42, 0.08), mat(C.encre), [-0.9, 1.07, 0]), M(cyl(0.075, 0.075, 1.1), metal('#e3e4ea'), [-0.83, 1.55, 0], [0, 0, -0.14]), M(sph(0.34), mat(C.bleu), [-0.74, 2.2, 0]),
    bt(0.3, 0.3, C.blanc), bt(0.85, 0.05, C.vert), bt(1.35, -0.1, C.ciel), bt(0.3, -0.35, C.ciel), bt(0.85, -0.55, C.blanc), M(ext(etoile(0.3, 0.14), 0.04, 0.012), mat(C.blanc), [0.6, 0.52, 1.01]), M(boite(1.3, 0.34, 0.06, 0.02), mat(C.encre), [-0.8, 0.5, 0.99]));
}
function dino() {
  const a = mat(C.vert), b = mat('#f6f08a'), d = mat(C.rose), n = mat(C.encre), w = mat(C.blanc), e = [];
  for (let i = 0; i < 16; i++) { const t = i / 15; e.push(M(sph(0.5 * (1 - t) + 0.07), a, [0.1 * Math.sin(t * 4), 0.62 - 0.28 * t + 0.62 * t * t, -0.5 - 1.5 * t])); }
  for (let i = 0; i < 7; i++) { const t = i / 6; e.push(M(new THREE.ConeGeometry(0.19 - 0.015 * i, 0.4, 24), d, [0, 2.95 - 1.95 * t, -0.42 - 0.42 * Math.sin(t * 2.4) - 0.2 * t], [-1 - 0.3 * t, 0, 0])); }
  const pied = (s) => G(M(sph(0.42), a, [s * 0.46, 0.55, 0], [0, 0, 0], [0.9, 1.1, 1]), M(boite(0.5, 0.28, 0.75, 0.13), a, [s * 0.5, 0.15, 0.2]));
  const bras = (s) => M(caps(0.13, 0.32), a, [s * 0.68, 1.5, 0.42], [-1, 0, s * 0.35]);
  const oeil = (s) => G(M(sph(0.2), w, [s * 0.34, 2.82, 0.36]), M(sph(0.11), n, [s * 0.36, 2.83, 0.49]), M(sph(0.06), n, [s * 0.14, 2.56, 1.1]));
  const dent = [-0.3, -0.1, 0.1, 0.3].map((x) => M(new THREE.ConeGeometry(0.06, 0.16, 16), w, [x, 2.16, 1.0], [Math.PI, 0, 0]));
  return G(...e, pied(1), pied(-1), bras(1), bras(-1), oeil(1), oeil(-1), ...dent, M(sph(0.85), a, [0, 1.2, 0], [0, 0, 0], [0.92, 1.2, 0.9]), M(sph(0.7), b, [0, 1.15, 0.22], [0, 0, 0], [0.85, 1.18, 0.9]),
    M(boite(1.15, 0.9, 1.0, 0.4), a, [0, 2.55, 0.1]), M(boite(0.98, 0.5, 0.95, 0.22), a, [0, 2.42, 0.65]), M(boite(0.86, 0.2, 0.8, 0.1), a, [0, 2.04, 0.55]));
}

function tableau() {
  const art = toile(1000, 800, (x, w, h) => { x.fillStyle = C.blanc; x.fillRect(0, 0, w, h); const p = [C.rouge, C.bleu, C.jaune, C.rose, C.vert, C.ciel, C.encre]; for (let j = 0; j < 8; j++) for (let i = 0; i < 10; i++) { const k = (i * 5 + j * 3 + i * j) % 11; if (k < 7) { x.fillStyle = p[k]; x.fillRect(i * 100, j * 100, 100, 100); } } });
  const b = mat(C.or), f = face(2.8, 2.2, art, { roughness: 0.6 }), pied = (x, r) => M(caps(0.07, 3.4), mat('#a4481c'), [x, 0.6, -0.35], [0.12, 0, r]); f.position.set(0, 1.9, 0.06);
  return G(M(boite(2.9, 2.3, 0.1, 0.02), mat(C.encre), [0, 1.9, 0]), f, ...[1, -1].flatMap((s) => [M(boite(3.2, 0.24, 0.26, 0.07), b, [0, 1.9 + s * 1.2, 0.04]), M(boite(0.24, 2.64, 0.26, 0.07), b, [s * 1.48, 1.9, 0.04])]),
    pied(0.95, 0.14), pied(-0.95, -0.14), M(boite(2.6, 0.14, 0.4, 0.04), mat('#a4481c'), [0, 0.6, 0.04]));
}

// Cadrage : [groupe, rotation Y de l'ensemble]
export const objets = {
  figurine: () => pose(robot(C.bleu, C.jaune, C.rouge), [0, 0, 0], [0, -0.42, 0]),
  dino: () => pose(dino(), [0, 0, 0], [0, -0.6, 0]),
  tableau: () => pose(tableau(), [0, 0, 0], [0, -0.35, 0]),
  marteau: () => pose(marteau(), [0, 0, 0], [0, -0.35, 0]),
  clap: () => clap(),
  borne: () => pose(borne(), [0, 0, 0], [0, -0.4, 0]),
  figurine2: () => pose(robot(C.blanc, C.rouge, C.ciel), [0, 0, 0], [0, 0.4, 0]),
  comic: () => G(pose(comic('ZAP!', C.bleu, C.jaune, C.vert), [-0.75, 1.3, -0.5], [-0.06, 0.3, 0.1]), pose(comic('WOW!', C.ciel, C.rouge, C.bleu), [0.55, 1.28, 0.1], [-0.06, -0.25, -0.07])),
  carte: () => G(pose(slab(C.bleu, C.vert), [0, 1.52, 0], [-0.05, -0.4, -0.06])),
  pochette: () => G(pose(pochette(C.ciel, C.bleu), [-0.75, 1.42, -0.5], [-0.05, 0.35, 0.16]), pose(pochette(C.rouge, C.rose), [0.5, 1.38, 0.15], [-0.05, -0.3, -0.1])),
  pin: () => G(pose(pin(C.rose, C.rouge), [0, 1.25, 0], [-0.08, -0.45, 0.1])),
  capsule: () => capsule(C.bleu),
  boite: () => pose(boiteSurprise(C.bleu, C.ciel), [0, 0, 0], [0, -0.5, 0]),
  disque: () => pose(disque(), [0, 0, 0], [0, -0.25, 0]),
  voiture: () => pose(voiture(C.rouge, C.blanc), [0, 0, 0], [0, -0.6, 0]),
  trophee: () => pose(trophee(), [0, 0, 0], [0, -0.35, 0]),
  telephone: () => pose(telephone(), [0, 0, 0], [0, -0.45, 0]),
  portefeuille: () => pose(portefeuille(), [0, 0, 0], [0, -0.35, 0]),
  pieces: () => G(...[0, 1, 2, 3].map((i) => pose(piece(i % 2 ? '#d9dbe4' : C.or, C.rouge, true), [0.08 * (i % 2), 0.12 + i * 0.23, 0], [-Math.PI / 2, 0, i])), pose(piece(C.or, C.bleu), [0.1, 1.95, 0.1], [0, -0.35, 0.15], 1.1)),
  baseball: () => {
    // Couture : courbe fermée classique d'une balle.
    const q = []; for (let i = 0; i < 400; i++) { const t = i / 400 * 2 * Math.PI, k = 0.27; q.push(V(Math.cos(t) * (1 - k) + k * Math.cos(3 * t), Math.sin(t) * (1 - k) - k * Math.sin(3 * t), 2 * Math.sqrt(k * (1 - k)) * Math.sin(2 * t)).normalize().multiplyScalar(1.25)); }
    const cb = new THREE.CatmullRomCurve3(q, true), g = G(M(sph(1.25), mat(C.blanc, { roughness: 0.55, clearcoat: 0.1 })), M(new THREE.TubeGeometry(cb, 600, 0.014, 8, true), mat('#b9ada0')));
    for (let i = 0; i < 108; i++) for (const s of [-1, 1]) {
      const t = i / 108, p = cb.getPointAt(t), tg = cb.getTangentAt(t), n = p.clone().normalize(), bi = n.clone().cross(tg);
      const m = M(caps(0.02, 0.12), mat(C.rouge)); m.position.copy(p).addScaledVector(bi, s * 0.075).normalize().multiplyScalar(1.258);
      m.quaternion.setFromUnitVectors(V(0, 1, 0), bi.clone().multiplyScalar(s).addScaledVector(tg, 0.7).normalize()); g.add(m);
    }
    return pose(g, [0, 1.25, 0], [0.5, 0.5, 0.3]);
  },
  basket: () => { const o = rvb('#ee6a1f'), n = rvb(C.encre); return G(pose(ballon((x, y, z) => (Math.abs(x) < 0.016 || Math.abs(y) < 0.016 || Math.abs(Math.hypot(x - Math.sign(x) * 1.28, y * 0.9) - 0.82) < 0.016) ? n : o, { roughness: 0.6, clearcoat: 0.15 }), [0, 1.25, 0], [0.35, -0.5, 0.35])); },
  foot: () => { const b = rvb(C.blanc), n = rvb(C.encre), g = rvb('#b8b2ab'), v = new THREE.Vector3(); return pose(ballon((x, y, z) => {
    v.set(x, y, z); const d = ico.map((p) => [p.dot(v), p]).sort((a, c) => c[0] - a[0]);
    const p = d[0][1], k = v.clone().addScaledVector(p, -d[0][0]).normalize(), vo = ico.filter((i) => i !== p && i.dot(p) > 0.4);
    const cote = Math.max(...vo.map((i) => i.clone().addScaledVector(p, -i.dot(p)).normalize().dot(k)));
    const r = Math.acos(Math.min(1, d[0][0])) * cote; if (r < 0.315) return n; if (d[0][0] - d[1][0] < 0.018) return g; return b;
  }, { roughness: 0.35 }), [0, 1.25, 0], [0.3, 0.35, 0]); },
  groupe: () => { const o = objets, l = (g, x, z, e = 1, y = 0) => { const b = new THREE.Group(); b.add(g); b.position.set(x, y, z); b.scale.setScalar(e); return b; }; return G(
    l(o.figurine(), 0, 0.2, 1.15), l(o.comic(), -2.9, -0.9, 1.15), l(o.carte(), 2.5, -0.7, 1.05), l(o.basket(), -1.75, 1.35, 0.62), l(o.pochette(), 4.5, -1.2, 0.95), l(o.boite(), -4.9, 0.2, 0.85),
    l(o.voiture(), 2.6, 1.9, 0.62), l(o.baseball(), 4.75, 1.2, 0.5), l(o.pieces(), -3.2, 1.9, 0.5), l(o.capsule(), 6.5, 0.1, 0.8), l(o.trophee(), -6.6, -0.7, 0.9)); },
  ovale: () => {
    const pts = []; for (let i = 0; i <= 80; i++) { const t = i / 80 * Math.PI; pts.push(new THREE.Vector2(Math.sin(t) ** 1.25 * 1.02, -Math.cos(t) * 1.75)); }
    const l = [M(boite(0.05, 1.0, 0.05, 0.02), mat(C.blanc), [0, 0, 1.03])]; for (let i = -3; i <= 3; i++) l.push(M(boite(0.3, 0.06, 0.06, 0.025), mat(C.blanc), [0, i * 0.14, 1.04]));
    const b = [1, -1].map((s) => M(new THREE.TorusGeometry(0.765, 0.05, 14, 90), mat(C.blanc), [0, s * 1.02, 0], [Math.PI / 2, 0, 0]));
    return pose(G(M(new THREE.LatheGeometry(pts, 90), mat('#8f3a17', { roughness: 0.55 })), ...l, ...b), [0, 1.35, 0], [0.35, -0.35, -0.95]);
  },
};

export { C, mat, metal, verre, M, G, pose, boite, cyl, sph, caps, etoile, ext, toile, trace, face, robot, slab, pochette, comic, boiteSurprise };
