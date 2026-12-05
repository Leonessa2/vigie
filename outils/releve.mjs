// Relève les flux officiels et complète donnees/nouvelles-exemple.json : node outils/releve.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PRESSE } from '../lib/reglages.mjs';
const fichier = join(import.meta.dirname, '../donnees/nouvelles-exemple.json');
const VEVE = /\bVeVe/;
// [plateforme, flux, garder cet article ?] — « culture » : actu pop culture publiée par veve.me, sans lien avec un produit VeVe.
const FLUX = [
  ['candy', 'https://blog.candy.io/rss/'],
  ['panini-blockchain', 'https://blog.paniniamerica.net/category/blockchain/feed/'],
  ['mcfarlane-toys-digital', 'https://www.mcfarlanetoysdigital.com/feed/'],
  ['veve', 'https://www.veve.me/blog/category/updates/feed/'],
  ['veve', 'https://www.veve.me/blog/category/news/feed/'],
  ['flow-relais', 'https://flow.com/post/rss.xml', /Top Shot|Pinnacle|ALL DAY|Digitoys|Cryptoys|Dapper/i],
  // Presse spécialisée : relevée seulement si PRESSE est allumé dans lib/reglages.mjs (éteinte faute d'accord, 05/12/2026). Un nombre limité d'articles par relève.
  ['presse', 'https://www.nftculture.com/feed/', null, 12],
  ['presse', 'https://bleedingcool.com/collectibles/feed/', /^(?!.*LEGO)/, 6],
  ['presse', 'https://marveltoynews.com/feed/', null, 4],
];
// Faits divers et affaires judiciaires : hors sujet.
const HORS_SUJET = /arrest|\bjail|\bprison|\bcharges\b|murder|\bkill|sexual|\babuse|lawsuit|obituary|\bdies\b/i;
const ENTITES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', hellip: '…', ndash: '–', mdash: '—' };
const clair = (s) => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&(\w+);/g, (m, n) => ENTITES[n] ?? m)
  .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const lire = (x, k) => { const a = x.indexOf('<' + k), b = x.indexOf('</' + k + '>'); return a < 0 || b < 0 ? '' : clair(x.slice(x.indexOf('>', a) + 1, b)); };
const court = (t) => { t = t.replace(/The post .* appeared first on .*$/, '').trim(); return [...t].length <= 200 ? t : [...t].slice(0, 199).join('').replace(/[\s,;:]*\S*$/, '') + '…'; };

const etat = JSON.parse(readFileSync(fichier, 'utf8')), connus = new Set(etat.nouvelles.map((n) => n.lien));
let reussis = 0;
for (const [plateforme, source, filtre, max = Infinity] of FLUX.filter(([p]) => PRESSE || p !== 'presse')) {
  try {
    const r = await fetch(source, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; feed-reader/1.0)' }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(`réponse ${r.status}`);
    const articles = (await r.text()).split(/<item[\s>]/).slice(1); let n = 0;
    for (const x of articles) {
      const titre = lire(x, 'title'), lien = lire(x, 'link'), d = new Date(lire(x, 'pubDate')), extrait = court(lire(x, 'description'));
      if (n >= max) break;
      if (!titre || isNaN(d) || connus.has(lien) || (filtre && !filtre.test(titre + extrait)) || (plateforme === 'presse' && HORS_SUJET.test(titre + extrait))) continue;
      connus.add(lien); n++;
      etat.nouvelles.push({ plateforme: plateforme === 'veve' && !VEVE.test(titre + extrait) ? 'culture' : plateforme, titre, extrait, date: d.toISOString(), lien, source });
      console.log('  +', d.toISOString().slice(0, 10), etat.nouvelles.at(-1).plateforme, '|', titre, '|', extrait.slice(0, 90));
    }
    reussis++; console.log(source, ':', articles.length, 'lus,', n, 'nouveaux');
  } catch (e) { console.log(source, ': ÉCHEC', e.message); }
}
if (!reussis) process.exit(1);
etat.nouvelles.sort((a, b) => b.date.localeCompare(a.date)); etat.releve_le = new Date().toISOString();
writeFileSync(fichier, JSON.stringify(etat, null, 1) + '\n');
