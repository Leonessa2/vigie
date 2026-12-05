// Les données du site, lues une fois, contrôlées, prêtes à afficher.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { lireArticles } from './articles.mjs';
import { PRESSE } from './reglages.mjs';

const lire = (f) => JSON.parse(readFileSync(join(process.cwd(), 'donnees', f), 'utf8'));
const brut = lire('plateformes.json');
const flux = lire('nouvelles-exemple.json');
// Presse éteinte (lib/reglages.mjs) : ses articles déjà relevés restent dans le fichier mais ne sont pas montrés.
if (!PRESSE) flux.nouvelles = flux.nouvelles.filter((n) => n.plateforme !== 'presse');

const estLien = (s) => /^https?:\/\//.test(s || '');
export const hote = (u) => new URL(u).hostname.replace(/^www\./, '');
export const vide = (v) => !v || v === '—';

/** Règle du brief : la seule adresse « veve » permise est le site officiel. */
export const lienInterdit = (u) => {
  if (!estLien(u)) return false;
  const h = hote(u);
  return h.includes('veve') && h !== 'veve.me';
};

export const jour = (iso) => new Date(`${iso.slice(0, 10)}T12:00:00Z`)
  .toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).replace('Sept', 'Sep');

export const ETATS = { active: 'Active', paused: 'Paused', unknown: 'Unknown', closed: 'Closed' };
export const CATEGORIES = { licensed: 'Licensed', tokenized: 'Tokenized', closed: 'Closed' };

// « Flow (earlier WAX) » -> « Flow » ; « Private chain + Ethereum bridge » -> « Private chain »
// Un flux ou un plan de site s'ouvre en XML brut : on le dit au lecteur.
const nommer = (u) => hote(u) + (/(feed|rss)\/?$/.test(u) ? ' feed' : /\.xml$/.test(u) ? ' sitemap' : '');

const chaineDe = (c) => (vide(c) ? 'Not stated' : c.split(/ \(| \+ /)[0]);
const idDe = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const initialesDe = (nom) => {
  const mots = nom.replace(/\(.*\)/, '').match(/[A-Za-z0-9]+/g);
  return (mots.length > 1 ? mots[0][0] + mots[1][0] : mots[0].slice(0, 2)).toUpperCase();
};

// Habillage : une couleur et un objet générique par plateforme. Rien de repris d'une marque.
const HABITS = {
  veve: 'jaune figurine2', candy: 'rouge baseball', 'nba-top-shot': 'bleu basket', 'disney-pinnacle': 'ciel pin',
  'panini-blockchain': 'vert pochette', sorare: 'lime foot', courtyard: 'rose carte', 'collector-crypt': 'prune capsule',
  'nfl-all-day': 'ciel ovale', 'laliga-golazos': 'rouge foot', 'ufc-strike': 'prune medaille', 'mcfarlane-toys-digital': 'lime figurine',
  'fifa-collect': 'bleu trophee', digitoys: 'rose boite', phygitals: 'vert loupe', beezie: 'rouge borne', fanable: 'ciel comic',
  'nifty-gateway': 'gris tableau', 'funko-digital-pop': 'gris figurine4', 'hot-wheels-virtual-garage': 'gris voiture',
  'draftkings-reignmakers': 'gris manette', 'reddit-collectible-avatars': 'gris telephone',
};
// Les grandes plateformes mises en avant, dans l'ordre d'affichage (choix éditorial, voir REPRISE.md).
const GRANDES = ['veve', 'candy', 'nba-top-shot', 'disney-pinnacle', 'panini-blockchain', 'sorare', 'courtyard', 'collector-crypt'];

// Plus le nom est court, plus ses lettres sont larges.
const largeurDe = (n) => (n < 6 ? 150 : n < 8 ? 135 : n < 11 ? 108 : n < 14 ? 88 : n < 19 ? 68 : 76);

export const plateformes = brut.plateformes.map((p) => {
  const ou = `donnees/plateformes.json, ${p.slug}`;
  if (!ETATS[p.status] || !CATEGORIES[p.category]) throw new Error(`${ou} : état ou catégorie inconnu`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.status_date || '')) throw new Error(`${ou} : un état doit avoir sa date`);
  for (const u of [p.official_url, p.status_source]) if (lienInterdit(u)) throw new Error(`${ou} : lien interdit ${u}`);
  const chaine = chaineDe(p.chain);
  const [couleur, visuel] = (HABITS[p.slug] || 'ciel capsule').split(' ');
  const [, nomCourt, precision] = p.name.match(/^(.*?)(?: \((.*)\))?$/);
  return {
    ...p, couleur, visuel, nomCourt, precision, largeur: largeurDe(nomCourt.length), chaine, chaineId: idDe(chaine), initiales: initialesDe(p.name),
    sourceLien: estLien(p.status_source) ? p.status_source : null,
    sourceNom: estLien(p.status_source) ? nommer(p.status_source) : 'our own check of the site',
    chaineCourte: chaine === 'Not stated' ? chaine : chaine.split(' ')[0],
  };
}).sort((a, b) => a.name.localeCompare(b.name, 'en'));

const parSlug = Object.fromEntries(plateformes.map((p) => [p.slug, p]));

// Un article du blog Flow est rattaché à une plateforme si son TITRE la nomme.
const NOMS_FLOW = [['Top Shot', 'nba-top-shot'], ['Disney Pinnacle', 'disney-pinnacle'],
  ['NFL ALL DAY', 'nfl-all-day'], ['Digitoys', 'digitoys']];

// La presse n'est rattachée à une plateforme que si son TITRE la nomme.
const NOMS_PRESSE = [...NOMS_FLOW, ['VeVe', 'veve'], ['Sorare', 'sorare'], ['Collector Crypt', 'collector-crypt'], ['Panini Blockchain', 'panini-blockchain']];

// L'objet d'une nouvelle se déduit de son texte, sans intervention. Plusieurs objets par sujet : on prend
// celui qui n'a pas servi depuis le plus longtemps. Le premier de la liste donne aussi la rubrique.
const SUJETS = [
  [/augmented reality/i, 'casque'], [/questions/i, 'bulles'], [/news sites/i, 'journal'], [/community update/i, 'megaphone bulles journal'], [/exploit|securing|security protocol/i, 'cadenas'],
  [/nft sales|stablecoin|defi|txs/i, 'graphique pieces'], [/buyback/i, 'pieces'], [/wallet|nfts and sol|shutdown/i, 'portefeuille cle'],
  [/art basel/i, 'sculpture tickets palette'], [/photos?\b|photograph/i, 'photo'], [/digital art|internet art|alphabets|museum/i, 'tableau palette sculpture'],
  [/gauntlet|gems?\b/i, 'gemmes'], [/stamp|stanley gibbons/i, 'loupe'], [/auction|sells for/i, 'marteau'], [/grading/i, 'carte2 carte'], [/street fighter/i, 'borne'], [/trailer|movie/i, 'clap popcorn'],
  [/apparel|in style/i, 'tshirt'], [/christmas/i, 'cadeau'], [/transformers/i, 'camion'], [/masters of the universe|excalibur/i, 'epee'],
  [/rolling stones/i, 'disque'], [/blind (box|bag)/i, 'boite boite2'], [/nwsl|fifa|golazos/i, 'foot'], [/nba|top shot/i, 'basket'], [/nfl/i, 'ovale'], [/mlb|gold series/i, 'baseball medaille'],
  [/briefcase/i, 'mallette'], [/(?<!-)\bpacks?\b/i, 'pochette'], [/awards/i, 'trophee medaille'], [/pinnacle/i, 'pin'], [/batpod|machines|blimp/i, 'voiture'],
  [/space|romulan|galaxy/i, 'soucoupe fusee'], [/comic holders|first appearances|rogues|fortress|namor|comic ever/i, 'comic comic2'], [/this week on/i, 'calendrier comic2 monstre'],
  [/showcase|world tour|nycc/i, 'tickets'], [/launches/i, 'fusee'], [/games?\b/i, 'manette'], [/\bapps?\b|new ways/i, 'telephone'],
  [/craft|figure|turtle|tmnt|spawn|catwoman|trooper/i, 'figurine monstre figurine2 dino figurine3 figurine4'],
];
const JOUETS = 'figurine monstre figurine2 dino figurine3 figurine4';
const RUBRIQUE = {};
for (const x of 'casque bulles megaphone journal cadenas graphique pieces portefeuille cle sculpture photo tableau fusee manette telephone'.split(' ')) RUBRIQUE[x] = 'web3';
for (const x of (JOUETS + ' gemmes tshirt cadeau camion epee boite voiture soucoupe comic calendrier tickets pin capsule trophee').split(' ')) RUBRIQUE[x] = 'jouets';
// Fond d'une nouvelle sans plateforme : jamais la couleur de l'objet, et pas deux fois de suite la même.
const FONDS = ['rose', 'ciel', 'lime', 'jaune', 'bleu', 'rouge', 'vert'];
const PROPRES = { casque: 'bleu', bulles: 'bleu ciel', megaphone: 'rouge', journal: '', cadenas: 'jaune', graphique: 'bleu vert rouge', pieces: 'jaune', portefeuille: 'bleu', cle: 'jaune rouge', sculpture: 'bleu', photo: 'ciel bleu', tableau: 'rouge',
  palette: 'rouge jaune', gemmes: 'rouge vert', loupe: 'jaune bleu rouge', marteau: 'rouge', clap: 'bleu', popcorn: 'rouge', borne: 'jaune', tshirt: 'rouge', cadeau: 'vert rouge', camion: 'jaune bleu', epee: '', boite: 'bleu ciel', boite2: 'rouge jaune',
  figurine: 'bleu jaune', figurine2: 'rouge', figurine3: 'vert rose', figurine4: 'bleu', dino: 'vert lime', monstre: 'bleu', comic: 'bleu rouge', comic2: 'rouge vert', tickets: 'jaune rose', fusee: 'rouge', soucoupe: 'vert', medaille: 'jaune rouge', carte2: 'bleu' };
const moinsRecent = (choix, usage, rang) => { const x = choix.reduce((a, b) => ((usage.get(b) ?? -1) < (usage.get(a) ?? -1) ? b : a)); usage.set(x, rang); return x; };
export const RUBRIQUES = {
  culture: { nom: 'Pop culture', couleur: 'rose', visuel: 'clap' }, jouets: { nom: 'Toys and comics', couleur: 'jaune', visuel: 'comic' },
  sports: { nom: 'Sports and cards', couleur: 'vert', visuel: 'baseball' }, web3: { nom: 'Web3 and digital art', couleur: 'bleu', visuel: 'tableau' },
};
// Un titre tout en capitales est remis en casse normale : mêmes mots, sans crier.
const SIGLES = /^(NWSL|WNBA|NBA|NFL|MLB|FIFA|SDCC|NYCC|TMNT|UFC|AI)\b/;
const sansEmoji = (t) => t.replace(/\uFE0F/g, '');
// Extrait court : des phrases entières du flux, jamais coupées au milieu quand c'est possible.
const resumer = (t) => {
  const s = t.replace(/^[A-Z][a-z]+ \d+\s?[–-]\s?([A-Z][a-z]+ )?\d+, \d{4} /, ''), phrases = s.split(/(?<=[.!?])(?<![ap]\.m\.)\s+(?=[A-Z“"$])/);
  let r = '';
  for (const p of phrases) { if (r && [...r, ...p].length > 125) break; r = `${r} ${p}`.trim(); if (r.length > 70) break; }
  if (r && !/[.!?…”"]$/.test(r)) r += '…';
  return [...r].length <= 150 ? r : `${r.slice(0, 120).replace(/[\s,;:]*\S*$/, '')}…`;
};
const calmer = (t) => ((s) => (/[a-z]/.test(s.replace(/Mc/g, '')) ? s : s.replace(/[^\s-]+/g, (m, i) => (SIGLES.test(m) ? m
  : i && /^(THE|OF|ON|ONTO|TO|WITH|AND|IN|A)$/.test(m) ? m.toLowerCase() : m.startsWith('Mc') ? `Mc${m[2]}${m.slice(3).toLowerCase()}` : m[0] + m.slice(1).toLowerCase()))))(sansEmoji(t));

export const nouvelles = flux.nouvelles.map((n) => {
  const ou = `donnees/nouvelles-exemple.json, « ${n.titre} »`;
  if ([...n.extrait].length > 200) throw new Error(`${ou} : extrait de plus de 200 caractères`);
  if (!n.titre || !n.date || !estLien(n.lien)) throw new Error(`${ou} : titre, date et lien obligatoires`);
  if (lienInterdit(n.lien)) throw new Error(`${ou} : lien interdit`);
  const relais = n.plateforme === 'flow-relais', culture = n.plateforme === 'culture', presse = n.plateforme === 'presse';
  const art = n.source.includes('nftculture');
  const slug = culture ? null : presse ? NOMS_PRESSE.find(([nom]) => n.titre.includes(nom))?.[1] : relais ? NOMS_FLOW.find(([nom]) => n.titre.includes(nom))?.[1] : n.plateforme;
  if (slug && !parSlug[slug]) throw new Error(`${ou} : plateforme inconnue ${slug}`);
  const fiche = slug ? parSlug[slug] : null;
  const trouver = (x) => SUJETS.find(([r]) => r.test(x))?.[1];
  const sujet = trouver(n.titre) || (presse && !art ? JOUETS : trouver(n.extrait)) || (presse ? 'tableau palette sculpture' : fiche?.visuel) || 'pieces';
  const rubrique = culture ? 'culture' : presse ? (art ? 'web3' : 'jouets') : RUBRIQUE[sujet.split(' ')[0]] || 'sports';
  return { ...n, titre: calmer(n.titre), extrait: sansEmoji(n.extrait), resume: resumer(sansEmoji(n.extrait)), culture, presse, fiche, relais, sujet, rubrique };
}).sort((a, b) => b.date.localeCompare(a.date));
// Des plus anciennes aux plus récentes : une nouvelle garde son image quand d'autres arrivent.
const objetsVus = new Map(), fondsVus = new Map();
nouvelles.toReversed().forEach((n, i) => {
  n.visuel = moinsRecent(n.sujet.split(' '), objetsVus, i);
  n.couleur = n.fiche?.couleur || moinsRecent(FONDS.filter((c) => !(PROPRES[n.visuel] || '').split(' ').includes(c)), fondsVus, i);
});

// Nos propres articles rejoignent le fil, avec leur objet et leur couleur.
export const articles = lireArticles(plateformes, lienInterdit);
nouvelles.push(...articles.map((a) => ({ ...a, rubrique: RUBRIQUE[a.visuel] || 'web3' })));
nouvelles.sort((a, b) => b.date.localeCompare(a.date));

export const grandes = GRANDES.map((s) => parSlug[s]);
// Dernière actu d'une plateforme : moins de 240 jours, et pas déjà montrée plus haut dans la page.
const LIMITE = new Date(new Date(flux.releve_le) - 240 * 864e5).toISOString();
export const derniere = (p, vues = []) => nouvelles.find((n) => n.fiche === p && n.date > LIMITE && !vues.includes(n));
// Les grandes d'abord, les fermées à la fin.
export const vitrine = [...grandes, ...plateformes.filter((p) => !grandes.includes(p))]
  .sort((a, b) => (a.status === 'closed') - (b.status === 'closed'));

const RANG = Object.keys(ETATS);
export const parEtat = [...plateformes].sort((a, b) => RANG.indexOf(a.status) - RANG.indexOf(b.status)
  || a.name.localeCompare(b.name, 'en'));
export const compte = (etat) => plateformes.filter((p) => p.status === etat).length;

const groupes = Map.groupBy(plateformes, (p) => p.chaine);
export const chaines = [...groupes].map(([nom, l]) => ({ nom, id: l[0].chaineId, fiches: l }))
  .sort((a, b) => b.fiches.length - a.fiches.length || a.nom.localeCompare(b.nom, 'en'));

export const fluxLus = [...new Set(flux.nouvelles.map((n) => n.source))].sort();
export const majFiches = brut.maj;
export const majFlux = flux.releve_le.slice(0, 10);

// Les nouvelles rangées par jour de parution, les plus récentes d'abord.
export const parJour = (liste) => [...Map.groupBy(liste, (n) => n.date.slice(0, 10))]
  .map(([date, l]) => ({ date, liste: l, nom: new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' }) }));

// Date réelle de chaque page, pour le plan du site : l'état ou la dernière nouvelle, selon le plus récent.
export const modifieLe = (chemin) => {
  if (chemin === '/') return [majFlux, articles[0]?.date.slice(0, 10) || ''].sort().at(-1);
  if (chemin.startsWith('/articles/')) return (articles.find((a) => a.lien === chemin) || articles[0])?.date.slice(0, 10);
  const p = parSlug[chemin.split('/')[2]];
  return p && [p.status_date, nouvelles.find((n) => n.fiche === p)?.date.slice(0, 10) || ''].sort().at(-1);
};
