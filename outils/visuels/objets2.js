// Deuxième série d'objets : un par sujet d'actualité. Toujours originaux et sans marque.
import * as THREE from 'three';
import { C, mat, metal, verre, M, G, pose, boite, cyl, sph, caps, etoile, ext, toile, trace, face, robot, slab, pochette, comic, boiteSurprise } from './objets.js';

const X = Math.PI / 2;
const forme = (pts) => { const s = new THREE.Shape(); pts.forEach((p, i) => (p.length === 4 ? s.quadraticCurveTo(...p) : s[i ? 'lineTo' : 'moveTo'](...p))); s.closePath(); return s; };
const tour = (pts, m, n = 90) => M(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), n), m);
const tore = (R, r, m, p, rot, arc = Math.PI * 2) => M(new THREE.TorusGeometry(R, r, 24, 90, arc), m, p, rot);
const et = (R, c, p, r) => M(ext(etoile(R, R * 0.46), 0.06, 0.02), mat(c), p, r);

const tshirt = () => G(M(ext(forme([[-0.48, 2.6], [0, 2.12, 0.48, 2.6], [1.02, 2.42], [1.8, 1.72], [1.34, 1.2], [0.96, 1.5], [1, 0.02], [0, -0.06, -1, 0.02], [-0.96, 1.5], [-1.34, 1.2], [-1.8, 1.72], [-1.02, 2.42]]), 0.24, 0.12), mat(C.rouge, { roughness: 0.75, clearcoat: 0 })),
  M(ext(etoile(0.52, 0.24), 0.03, 0.015), mat(C.jaune), [0, 1.18, 0.26]), tore(0.47, 0.07, mat(C.blanc), [0, 2.64, 0.12], [0.25, 0, Math.PI], Math.PI));

const cadenas = () => G(M(boite(2.1, 1.75, 0.86, 0.26), mat(C.jaune), [0, 0.88, 0]), tore(0.62, 0.17, metal('#dfe1e8'), [0, 2.2, 0], [0, 0, 0], Math.PI),
  ...[-0.62, 0.62].map((x) => M(cyl(0.17, 0.17, 0.7), metal('#dfe1e8'), [x, 1.9, 0])), M(cyl(0.22, 0.22, 0.06), mat(C.encre), [0, 1.04, 0.43], [X, 0, 0]), M(boite(0.18, 0.52, 0.06, 0.02), mat(C.encre), [0, 0.74, 0.43]));

const cle = () => { const o = metal(C.or); return pose(G(tore(0.62, 0.2, mat(C.rouge), [0, 2.75, 0]), M(cyl(0.15, 0.15, 2.1), o, [0, 1.1, 0]), M(cyl(0.24, 0.24, 0.16), o, [0, 2.02, 0]),
  M(boite(0.62, 0.2, 0.2, 0.05), o, [0.36, 0.22, 0]), M(boite(0.46, 0.2, 0.2, 0.05), o, [0.3, 0.58, 0]), M(sph(0.17), o, [0, 0.05, 0])), [0, 0, 0], [0, 0, -0.5]); };

const megaphone = () => { const r = mat(C.rouge, { side: THREE.DoubleSide }), b = mat(C.blanc);
  return pose(G(tour([[0.3, 0], [0.34, 0.5], [0.5, 1.2], [0.86, 1.8], [1.3, 2.15]], r), tore(1.3, 0.09, b, [0, 2.15, 0], [X, 0, 0]), M(cyl(0.36, 0.36, 0.8), b, [0, -0.3, 0]), M(cyl(0.42, 0.42, 0.16), mat(C.encre), [0, -0.74, 0]),
    M(sph(0.34), mat(C.jaune), [0, 0.95, 0]), M(boite(0.95, 0.3, 0.32, 0.12), mat(C.encre), [-0.72, -0.05, 0])), [0, 1.6, 0], [0.75, 0, 0.75]); };

const graphique = () => G(M(boite(3.4, 0.24, 1.3, 0.08), mat(C.encre), [0, 0.12, 0]), ...[[0.6, C.ciel], [1.1, C.rose], [1.65, C.jaune], [2.3, C.vert]].map(([h, c], i) => M(boite(0.64, h, 0.76, 0.1), mat(c), [-1.17 + i * 0.78, 0.22 + h / 2, 0])),
  pose(G(M(boite(2.3, 0.17, 0.17, 0.06), mat(C.rouge), [-0.1, 0, 0]), M(ext(forme([[0, 0.36], [0.6, 0], [0, -0.36]]), 0.12, 0.03), mat(C.rouge), [0.95, 0, 0])), [-0.55, 2.42, 0.1], [0, 0, 0.5]));

const journal = () => { const une = toile(900, 1160, (x, w, h) => { x.fillStyle = C.blanc; x.fillRect(0, 0, w, h); x.fillStyle = C.encre; x.textAlign = 'center'; x.font = '900 215px "Arial Black"'; x.fillText('NEWS', w / 2, 232); x.fillRect(50, 282, w - 100, 16);
    x.fillStyle = C.ciel; x.fillRect(50, 340, 470, 420); x.fillStyle = C.rouge; trace(x, 285, 560, 170, 78, 5); x.fill(); x.fillStyle = '#8d8894'; for (let i = 0; i < 8; i++) x.fillRect(560, 345 + i * 54, i % 3 === 2 ? 190 : 290, 22); for (let i = 0; i < 6; i++) for (const c of [50, 480]) x.fillRect(c, 810 + i * 54, i === 5 ? 210 : 370, 22); });
  const f = (z) => { const a = face(2.1, 2.7, une, { roughness: 0.8, clearcoat: 0 }); a.position.z = z; return a; }, p = mat('#e9e4da', { roughness: 0.9, clearcoat: 0 });
  return G(pose(G(M(boite(2.1, 2.7, 0.14, 0.04), p), f(0.075)), [-0.45, 1.45, -0.4], [-0.1, 0.2, 0.16]), pose(G(M(boite(2.1, 2.7, 0.14, 0.04), p), f(0.075)), [0.35, 1.38, 0.15], [-0.1, -0.18, -0.06])); };

const gemme = (c) => M(new THREE.LatheGeometry([[0, -1.15], [1, 0], [0.64, 0.46], [0, 0.46]].map((a) => new THREE.Vector2(...a)), 8), mat(c, { flatShading: true, roughness: 0.06, clearcoat: 1, envMapIntensity: 2.6, metalness: 0.15 }));
const gemmes = () => G(pose(gemme(C.rouge), [0, 1.5, 0.1], [0.35, 0.2, 0.12], 1.25), pose(gemme(C.vert), [-1.35, 0.62, 0.5], [0.9, 0.3, 0.5], 0.72), pose(gemme(C.jaune), [1.35, 0.6, 0.5], [0.9, 0.1, -0.5], 0.7));

const palette = () => { const s = new THREE.Shape(); s.absellipse(0, 0, 1.6, 1.2, 0, Math.PI * 2); const t = new THREE.Path(); t.absellipse(0.75, -0.55, 0.26, 0.2, 0, Math.PI * 2); s.holes.push(t);
  return pose(G(M(ext(s, 0.12, 0.05), mat('#d98b4a', { roughness: 0.5 })), ...[[-1.05, 0.25, C.rouge], [-0.5, 0.75, C.jaune], [0.2, 0.82, C.vert], [0.85, 0.5, C.bleu], [-0.95, -0.4, C.rose]].map(([x, y, c]) => M(sph(0.27), mat(c), [x, y, 0.1], [0, 0, 0], [1, 1, 0.5])),
    pose(G(M(cyl(0.07, 0.1, 2.4), mat(C.encre)), M(cyl(0.12, 0.11, 0.34), metal('#dfe1e8'), [0, 1.32, 0]), M(caps(0.11, 0.2), mat(C.rouge), [0, 1.62, 0])), [0.35, -0.05, 0.36], [0, 0, -0.75])), [0, 1.3, 0], [-0.25, -0.2, 0.1]); };

const sculpture = () => G(M(boite(1.7, 1.1, 1.7, 0.05), mat(C.blanc, { roughness: 0.6 }), [0, 0.55, 0]), M(boite(0.7, 0.26, 0.05, 0.02), metal(C.or), [0, 0.55, 0.86]),
  M(new THREE.TorusKnotGeometry(0.68, 0.24, 260, 40, 2, 3), mat(C.bleu, { roughness: 0.12, clearcoat: 1 }), [0, 2.28, 0], [0.1, 0.3, 0.2]));

const photo = () => G(M(boite(3, 1.9, 0.95, 0.26), mat(C.ciel), [0, 0.95, 0]), M(boite(3.04, 0.8, 0.98, 0.2), mat(C.blanc), [0, 0.82, 0]), M(boite(1.1, 0.5, 0.7, 0.14), mat(C.ciel), [0, 1.98, 0]), M(boite(0.7, 0.26, 0.06, 0.02), mat('#fff6c9'), [0, 2, 0.35]),
  M(cyl(0.18, 0.18, 0.18), mat(C.rouge), [1.05, 1.96, 0]), ...[[0.82, 0.3, C.encre, 0.55], [0.66, 0.3, '#3a3442', 0.68], [0.5, 0.3, '#20306e', 0.75]].map(([r, h, c, z]) => M(cyl(r, r, h), mat(c, { roughness: 0.12 }), [0, 0.95, z], [X, 0, 0])), M(sph(0.1), mat(C.blanc), [-0.2, 1.17, 0.9], [0, 0, 0], [1, 1, 0.3]));

const billet = (c, d) => { const s = new THREE.Shape(); s.moveTo(-1.6, -0.75); s.lineTo(1.6, -0.75); s.lineTo(1.6, -0.24); s.absarc(1.6, 0, 0.24, -X, X, true); s.lineTo(1.6, 0.75); s.lineTo(-1.6, 0.75); s.lineTo(-1.6, 0.24); s.absarc(-1.6, 0, 0.24, X, -X, true); s.closePath();
  const t = face(1.5, 0.66, toile(900, 396, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); x.fillStyle = C.encre; x.textAlign = 'center'; x.font = '900 190px "Arial Black"'; x.fillText('ADMIT', w / 2, 180, 860); x.fillText('ONE', w / 2, 368); })); t.position.set(-0.32, 0, 0.085);
  return G(M(ext(s, 0.08, 0.035), mat(c)), t, ...[-0.5, -0.25, 0, 0.25, 0.5].map((y) => M(boite(0.05, 0.14, 0.04, 0.01), mat(C.encre), [0.72, y, 0.08])), et(0.28, d, [1.06, 0, 0.09])); };
const tickets = () => G(pose(billet(C.rose, C.blanc), [-0.1, 1.95, -0.35], [-0.05, 0.1, 0.38]), pose(billet(C.jaune, C.rouge), [0.15, 1.05, 0.2], [-0.05, -0.15, -0.12], 1.05));

const fusee = () => pose(G(tour([[0, 3.5], [0.28, 3.1], [0.56, 2.5], [0.7, 1.7], [0.64, 0.9], [0.46, 0.4], [0, 0.4]].reverse(), mat(C.blanc)), tour([[0, 3.56], [0.3, 3.12], [0.565, 2.55], [0, 2.55]].reverse(), mat(C.rouge)),
  tore(0.3, 0.08, metal(C.or), [0, 1.95, 0.66]), M(sph(0.28), mat(C.ciel, { roughness: 0.05 }), [0, 1.95, 0.6], [0, 0, 0], [1, 1, 0.5]), M(cyl(0.36, 0.5, 0.3), mat(C.encre), [0, 0.3, 0]),
  ...[0.3, 0.3 + X * 4 / 3, 0.3 + X * 8 / 3].map((a) => pose(G(M(ext(forme([[0.5, 1.3], [1.25, 0.6], [1.25, -0.15], [0.45, 0.45]]), 0.12, 0.05), mat(C.rouge))), [0, 0.1, 0], [0, a, 0]))), [0, 0, 0], [0, 0, -0.12]);

const monstre = () => { const a = mat('#8a3ffc'), w = mat(C.blanc), n = mat(C.encre);
  return G(M(sph(1.1), a, [0, 1.4, 0], [0, 0, 0], [1, 1.12, 0.9]), M(sph(0.5), w, [0, 1.85, 0.72]), M(sph(0.27), mat(C.vert), [0, 1.86, 1.0]), M(sph(0.14), n, [0, 1.87, 1.17]), M(sph(0.05), w, [0.07, 1.96, 1.28]),
    M(boite(0.95, 0.34, 0.2, 0.09), n, [0, 1.02, 0.92], [0.22, 0, 0]), ...[-0.3, 0, 0.3].map((x) => M(new THREE.ConeGeometry(0.1, 0.2, 20), w, [x, 1.1, 1.04], [Math.PI, 0, 0])),
    ...[-1, 1].flatMap((s) => [M(new THREE.ConeGeometry(0.2, 0.62, 30), mat(C.jaune), [s * 0.6, 2.7, 0], [0, 0, -s * 0.4]), M(caps(0.18, 0.6), a, [s * 1.2, 1.5, 0.1], [0, 0, -s * 0.75]), M(sph(0.24), a, [s * 1.5, 1.82, 0.1]), M(boite(0.62, 0.34, 0.85, 0.16), a, [s * 0.5, 0.17, 0.2])]),
    M(sph(0.16), mat(C.rose), [0.75, 1.1, 0.62], [0, 0, 0], [1, 1, 0.5]), M(sph(0.11), mat(C.rose), [-0.78, 1.25, 0.6], [0, 0, 0], [1, 1, 0.5])); };

const epee = () => G(M(new THREE.DodecahedronGeometry(1.25, 0), mat('#a9a3b3', { flatShading: true, roughness: 0.8, clearcoat: 0 }), [0, 0.45, 0], [0.3, 0.4, 0], [1.2, 0.72, 0.95]),
  pose(G(M(ext(forme([[-0.22, 0], [0.22, 0], [0.22, -2.2], [-0.22, -2.2]]), 0.08, 0.04), metal('#e6e8ef')), M(boite(1.5, 0.22, 0.34, 0.09), metal(C.or), [0, 0.1, 0]), M(cyl(0.13, 0.13, 0.7), mat(C.rouge), [0, 0.55, 0]), M(sph(0.23), metal(C.or), [0, 1, 0]), M(sph(0.12), mat(C.bleu), [0, 0.1, 0.17])), [0, 2.5, 0], [0, 0, 0.08]));

const camion = () => { const roue = (x, z) => G(M(cyl(0.38, 0.38, 0.28), mat(C.encre, { roughness: 0.6 }), [x, 0.38, z], [X, 0, 0]), M(cyl(0.2, 0.2, 0.31), metal('#dfe1e8'), [x, 0.38, z], [X, 0, 0]));
  return G(M(boite(3.7, 0.2, 1.1, 0.06), mat(C.encre), [0, 0.52, 0]), M(boite(2.3, 1.55, 1.4, 0.1), mat(C.jaune), [-0.7, 1.4, 0]), M(boite(1.15, 1.2, 1.36, 0.18), mat(C.bleu), [1.2, 1.18, 0]), M(boite(0.55, 0.46, 1.4, 0.06), mat('#1d2740', { roughness: 0.08 }), [1.38, 1.4, 0]),
    ...[-1.45, -0.6, 1.2].flatMap((x) => [roue(x, 0.62), roue(x, -0.62)]), et(0.5, C.rouge, [-0.7, 1.4, 0.72]), ...[-0.45, 0.45].map((z) => M(sph(0.13), mat('#fff6c9'), [1.78, 0.85, z], [0, 0, 0], [0.5, 1, 1]))); };

const soucoupe = () => G(tour([[0, 1.0], [0.8, 1.05], [1.75, 1.42], [1.78, 1.52], [1, 1.85], [0, 1.88]], metal('#cfd3de')), M(new THREE.SphereGeometry(0.88, 80, 40, 0, Math.PI * 2, 0, X), verre({ opacity: 0.28 }), [0, 1.82, 0]), tore(0.88, 0.07, mat(C.rouge), [0, 1.85, 0], [X, 0, 0]),
  M(sph(0.42), mat(C.vert), [0, 2.12, 0], [0, 0, 0], [1.1, 0.95, 1]), ...[-0.17, 0.17].map((x) => M(sph(0.11), mat(C.encre), [x, 2.18, 0.35], [0, 0, 0], [1, 1.35, 0.6])),
  ...Array.from({ length: 12 }, (_, i) => M(sph(0.11), mat([C.jaune, C.rose, C.ciel][i % 3]), [1.52 * Math.cos(i * 0.5236), 1.62, 1.52 * Math.sin(i * 0.5236)])), ...[0.5, 2.6, 4.7].map((a) => M(caps(0.09, 0.9), mat(C.encre), [0.95 * Math.cos(a), 0.55, 0.95 * Math.sin(a)], [0.3 * Math.sin(a), 0, 0.3 * -Math.cos(a) * -1])));

const cadeau = () => { const r = mat(C.rouge), b = mat(C.vert); return G(M(boite(2.1, 1.7, 2.1, 0.06), b, [0, 0.85, 0]), M(boite(2.3, 0.45, 2.3, 0.08), b, [0, 1.82, 0]), M(boite(0.42, 1.72, 2.16, 0.03), r, [0, 0.86, 0]), M(boite(2.16, 1.72, 0.42, 0.03), r, [0, 0.86, 0]),
  M(boite(0.44, 0.5, 2.36, 0.04), r, [0, 1.82, 0]), M(boite(2.36, 0.5, 0.44, 0.04), r, [0, 1.82, 0]), ...[-1, 1].map((s) => M(new THREE.TorusGeometry(0.4, 0.13, 24, 70), r, [s * 0.46, 2.4, 0], [0, 0, 0], [1.15, 0.8, 1.5])), M(sph(0.24), r, [0, 2.25, 0])); };

const casque = () => G(M(boite(2.7, 1.45, 1.1, 0.42), mat(C.blanc), [0, 1, 0.4]), M(boite(2.35, 1.05, 0.3, 0.14), mat(C.encre, { roughness: 0.06 }), [0, 1, 0.9]), tore(1.28, 0.16, mat(C.rose), [0, 1.05, 0], [X, 0, Math.PI], Math.PI), tore(1.25, 0.13, mat(C.rose), [0, 1.1, -0.1], [0.5, 0, 0], Math.PI),
  ...[-0.55, 0.55].map((x) => et(0.3, x < 0 ? C.ciel : C.jaune, [x, 1, 1.06])));

const manette = () => { const b = mat(C.blanc); const bt = (x, y, c) => M(cyl(0.15, 0.15, 0.16), mat(c), [x, y, 0.36], [X, 0, 0]), st = (x, y) => G(M(cyl(0.3, 0.3, 0.08), mat('#3a3442'), [x, y, 0.34], [X, 0, 0]), M(cyl(0.2, 0.22, 0.26), mat(C.encre), [x, y, 0.44], [X, 0, 0]));
  return pose(G(M(boite(2.9, 1.35, 0.66, 0.32), b, [0, 0.2, 0]), ...[-1, 1].map((s) => M(caps(0.42, 0.85), b, [s * 1.3, -0.4, 0], [0, 0, s * 0.32])), bt(0.98, 0.62, C.jaune), bt(0.98, 0.1, C.vert), bt(0.72, 0.36, C.bleu), bt(1.24, 0.36, C.rouge),
    M(boite(0.6, 0.2, 0.12, 0.04), mat(C.encre), [-0.98, 0.36, 0.36]), M(boite(0.2, 0.6, 0.12, 0.04), mat(C.encre), [-0.98, 0.36, 0.36]), st(-0.45, -0.12), st(0.45, -0.12), et(0.17, C.rose, [0, 0.55, 0.34])), [0, 1.2, 0], [-0.3, -0.25, 0.1]); };

const popcorn = () => { const r = toile(1600, 400, (x, w, h) => { x.fillStyle = C.blanc; x.fillRect(0, 0, w, h); x.fillStyle = C.rouge; for (let i = 0; i < 10; i++) x.fillRect(i * 160, 0, 80, h); });
  const g = []; for (let i = 0; i < 46; i++) { const a = i * 2.4, d = Math.sqrt(i / 46) * 0.92, y = 2.18 + 0.62 * (1 - d * d); for (let k = 0; k < 3; k++) g.push(M(new THREE.SphereGeometry(0.15, 20, 14), mat(i % 4 ? '#fff3cf' : '#ffd978', { roughness: 0.6 }), [d * Math.cos(a) + 0.1 * Math.cos(k * 2.1 + i), y + 0.05 * k, d * Math.sin(a) + 0.1 * Math.sin(k * 2.1 + i)])); }
  return G(M(cyl(1.08, 0.78, 2.2), [mat('#fff', { map: r }), mat('#ffd978'), mat(C.blanc)], [0, 1.1, 0]), tore(1.08, 0.06, mat(C.blanc), [0, 2.2, 0], [X, 0, 0]), ...g); };

const loupe = () => pose(G(tore(1.0, 0.16, metal(C.or), [0, 2.3, 0]), M(cyl(0.95, 0.95, 0.06), verre({ opacity: 0.35 }), [0, 2.3, 0], [X, 0, 0]), M(caps(0.2, 1.0), mat(C.rouge), [0, 0.4, 0]), M(cyl(0.14, 0.14, 0.4), metal(C.or), [0, 1.18, 0])), [0.55, 0, 0.35], [0, 0, 0.45]);
const timbre = () => { const t = toile(800, 1000, (x, w, h) => { x.fillStyle = C.blanc; x.fillRect(0, 0, w, h); x.fillStyle = C.bleu; x.fillRect(80, 80, w - 160, h - 160); x.fillStyle = C.jaune; trace(x, 400, 490, 230, 106, 5); x.fill(); x.fillStyle = C.blanc; x.font = '900 120px "Arial Black"'; x.fillText('1c', 110, 880); });
  const s = new THREE.Shape(), n = 9, m = 11, w = 1, h = 1.25, r = 0.06; s.moveTo(-w, -h); for (let i = 0; i < n; i++) s.absarc(-w + (i + 0.5) * 2 * w / n, -h, r, Math.PI, 0, true); for (let i = 0; i < m; i++) s.absarc(w, -h + (i + 0.5) * 2 * h / m, r, -X, X, true);
  for (let i = 0; i < n; i++) s.absarc(w - (i + 0.5) * 2 * w / n, h, r, 0, Math.PI, true); for (let i = 0; i < m; i++) s.absarc(-w, h - (i + 0.5) * 2 * h / m, r, X, -X, true);
  const f = face(1.78, 2.3, t); f.position.z = 0.04; return G(M(ext(s, 0.05, 0), mat(C.blanc, { roughness: 0.8 })), f); };

const medaille = () => G(M(ext(forme([[-0.95, 3], [-0.2, 3], [0.38, 1.5], [-0.3, 1.5]]), 0.06, 0.02), mat(C.rouge)), M(ext(forme([[0.95, 3], [0.2, 3], [-0.38, 1.5], [0.3, 1.5]]), 0.06, 0.02), mat(C.bleu), [0, 0, -0.08]),
  M(cyl(0.98, 0.98, 0.2), metal(C.or), [0, 0.98, 0.1], [X, 0, 0]), tore(0.86, 0.08, metal(C.or), [0, 0.98, 0.2]), et(0.52, C.rouge, [0, 0.96, 0.24]));

const bulles = () => { const b = (c, w, h) => { const k = 0.4, s = new THREE.Shape(); s.moveTo(-w + k, -h); s.lineTo(-0.35, -h); s.lineTo(-0.75, -h - 0.62); s.lineTo(0.2, -h); s.lineTo(w - k, -h); s.quadraticCurveTo(w, -h, w, -h + k); s.lineTo(w, h - k); s.quadraticCurveTo(w, h, w - k, h); s.lineTo(-w + k, h); s.quadraticCurveTo(-w, h, -w, h - k); s.lineTo(-w, -h + k); s.quadraticCurveTo(-w, -h, -w + k, -h); return M(ext(s, 0.26, 0.1), mat(c)); };
  return G(pose(G(b(C.bleu, 1.35, 0.8)), [-0.4, 2.35, -0.45], [0, 0.1, 0.06]), pose(G(b(C.blanc, 1.25, 0.72), ...[-0.55, 0, 0.55].map((x) => M(sph(0.2), mat([C.rouge, C.jaune, C.vert][Math.round(x / 0.55) + 1]), [x, 0, 0.25]))), [0.55, 1.4, 0.2], [0, -0.1, -0.04])); };

const calendrier = () => { const t = toile(1000, 800, (x, w, h) => { x.fillStyle = C.blanc; x.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { x.fillStyle = i === 4 && j === 2 ? C.rouge : '#dcd6e2'; x.fillRect(55 + i * 152, 50 + j * 184, 128, 150); } x.fillStyle = C.jaune; trace(x, 727, 494, 58, 27, 5); x.fill(); });
  const f = face(2.7, 2.0, t); f.position.set(0, 1.08, 0.17);
  return pose(G(M(boite(2.9, 2.9, 0.32, 0.1), mat(C.blanc), [0, 1.45, 0]), f, M(boite(2.94, 0.78, 0.36, 0.1), mat(C.bleu), [0, 2.55, 0]), ...[-0.8, 0, 0.8].map((x) => tore(0.2, 0.06, metal('#dfe1e8'), [x, 2.95, 0.02], [0, X, 0]))), [0, 0, 0], [-0.1, -0.35, 0]); };

const mallette = () => G(M(boite(3.1, 2, 0.9, 0.16), mat('#7a2cf0'), [0, 1, 0]), M(boite(3.14, 0.1, 0.94, 0.03), mat(C.encre), [0, 1.25, 0]), tore(0.5, 0.11, mat(C.encre), [0, 2.02, 0], [0, 0, 0], Math.PI), ...[-0.9, 0.9].map((x) => M(boite(0.42, 0.44, 0.1, 0.04), metal(C.or), [x, 1.2, 0.46])), et(0.36, C.jaune, [0, 0.66, 0.47]));

const t = (f, y = -0.35) => () => pose(f(), [0, 0, 0], [0, y, 0]), g = (o) => G(o);
export const objets2 = {
  tshirt: () => pose(g(tshirt()), [0, 0, 0], [-0.08, -0.35, 0.05]), cadenas: t(cadenas), cle: t(() => g(cle())), megaphone: t(() => g(megaphone()), -0.5), graphique: t(graphique), journal: t(journal, 0), gemmes: t(gemmes, 0),
  palette: t(() => g(palette()), 0), sculpture: t(sculpture), photo: t(photo, -0.45), tickets: t(tickets, 0), fusee: t(() => g(fusee()), -0.2), monstre: t(monstre), epee: t(epee, -0.3), camion: t(camion, -0.55), soucoupe: t(soucoupe, 0.1),
  cadeau: t(cadeau, -0.5), casque: t(casque, -0.5), manette: t(() => g(manette()), 0), popcorn: t(popcorn), loupe: () => G(pose(timbre(), [-0.45, 1.35, -0.4], [-0.08, 0.25, 0.1]), loupe()), medaille: t(medaille, -0.3), bulles: t(bulles, -0.1),
  calendrier: () => g(calendrier()), mallette: t(mallette),
  // Variantes de la première série
  figurine3: () => pose(robot(C.rose, C.vert, C.jaune), [0, 0, 0], [0, -0.35, 0]), figurine4: () => pose(robot(C.encre, C.blanc, C.rouge), [0, 0, 0], [0, 0.45, 0]),
  comic2: () => G(pose(comic('POW!', C.rose, C.ciel, C.rouge), [0.7, 1.3, -0.5], [-0.06, -0.3, -0.1]), pose(comic('BOOM', C.vert, C.jaune, C.bleu), [-0.5, 1.28, 0.1], [-0.06, 0.25, 0.07])),
  boite2: () => pose(boiteSurprise(C.rouge, C.jaune), [0, 0, 0], [0, 0.5, 0]), carte2: () => G(pose(slab(C.rouge, C.jaune), [0, 1.52, 0], [-0.05, 0.4, 0.06])),
};
