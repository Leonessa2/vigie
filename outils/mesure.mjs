// Mesure, sans rien écrire, si chaque adresse lue par le site répond :
// les flux de nouvelles (outils/releve.mjs) et les sources des fiches (donnees/plateformes.json).
//   node outils/mesure.mjs
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PRESSE } from '../lib/reglages.mjs';

const ici = import.meta.dirname;
const { plateformes } = JSON.parse(readFileSync(join(ici, '../donnees/plateformes.json'), 'utf8'));
// Les flux sont écrits dans releve.mjs : on les y lit, la presse seulement si elle est allumée.
const flux = [...readFileSync(join(ici, 'releve.mjs'), 'utf8').matchAll(/\['([\w-]+)', '(https:[^']+)'/g)]
  .filter(([, p]) => PRESSE || p !== 'presse').map(([, p, u]) => ({ quoi: `flux ${p}`, u }));
const sources = plateformes.flatMap((p) => ['status_source', 'official_url', 'news_feed']
  .filter((k) => /^https?:\/\//.test(p[k] || '')).map((k) => ({ quoi: `${p.slug} ${k}`, u: p[k] })));
const vues = new Set();
const liste = [...flux, ...sources].filter(({ u }) => !vues.has(u) && vues.add(u));

const sonder = async ({ quoi, u }) => {
  const t0 = Date.now();
  try {
    const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; feed-reader/1.0)' }, signal: AbortSignal.timeout(20000), redirect: 'follow' });
    const fin = r.url !== u ? ` -> ${r.url}` : '';
    return `${r.ok ? 'OK ' : 'NON'} ${r.status} ${String(Date.now() - t0).padStart(5)} ms  ${quoi}  ${u}${fin}`;
  } catch (e) { return `NON ERR ${String(Date.now() - t0).padStart(5)} ms  ${quoi}  ${u}  (${e.cause?.code || e.name})`; }
};
const lignes = [];
for (let i = 0; i < liste.length; i += 6) lignes.push(...await Promise.all(liste.slice(i, i + 6).map(sonder)));
console.log(lignes.join('\n'));
console.log(`\n${lignes.filter((l) => l.startsWith('OK')).length} / ${lignes.length} adresses répondent.`);
