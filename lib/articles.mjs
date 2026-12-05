// Les articles écrits pour le site : un fichier par article dans `articles/`.
// Le nom du fichier donne l'adresse (`articles/mon-article.md` -> /articles/mon-article/).
// Un fichier qui commence par « _ » n'est jamais publié (le modèle, les essais).
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { load as lireYaml, JSON_SCHEMA } from 'js-yaml';
import { renderMarkdown } from '../moteur/lib/markdown.mjs';
import tailles from './visuels.json' with { type: 'json' };

const DOSSIER = join(process.cwd(), 'articles');
export const COULEURS = ['jaune', 'rouge', 'bleu', 'rose', 'vert', 'ciel', 'lime', 'prune'];
const aujourdhui = (process.env.BUILD_DATE || new Date().toISOString()).slice(0, 10);

/** Lit et contrôle tous les articles. `fiches` : les plateformes du site, pour les citer. */
export function lireArticles(fiches, lienInterdit) {
  if (!existsSync(DOSSIER)) return [];
  const parSlug = Object.fromEntries(fiches.map((p) => [p.slug, p]));
  const liste = [];
  for (const fichier of readdirSync(DOSSIER).filter((f) => f.endsWith('.md') && !f.startsWith('_')).sort()) {
    const ou = `articles/${fichier}`;
    const faute = (m) => { throw new Error(`${ou} : ${m}`); };
    const brut = readFileSync(join(DOSSIER, fichier), 'utf8').replace(/\r\n?/g, '\n');
    const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(brut);
    if (!m) faute('il manque l\'en-tête entre deux lignes « --- »');
    const e = lireYaml(m[1], { schema: JSON_SCHEMA }) || {};
    const corps = m[2].trim();
    const slug = fichier.slice(0, -3);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) faute('le nom du fichier ne doit contenir que des minuscules, des chiffres et des tirets');
    const titre = String(e.titre ?? '').trim(), resume = String(e.resume ?? '').trim(), date = String(e.date ?? '').trim();
    if (!titre) faute('« titre » est vide');
    if ([...titre].length > 110) faute(`le titre fait ${[...titre].length} caractères, 110 au plus`);
    if (!resume) faute('« resume » est vide');
    if ([...resume].length > 200) faute(`le résumé fait ${[...resume].length} caractères, 200 au plus`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) faute('« date » doit s\'écrire AAAA-MM-JJ, par exemple 2026-12-05');
    if (!corps) faute('le texte de l\'article est vide');
    const objet = String(e.objet ?? 'journal').trim(), couleur = String(e.couleur ?? 'jaune').trim();
    if (!tailles[objet]) faute(`objet inconnu « ${objet} ». Choix : ${Object.keys(tailles).filter((x) => x !== 'groupe').join(', ')}`);
    if (!COULEURS.includes(couleur)) faute(`couleur inconnue « ${couleur} ». Choix : ${COULEURS.join(', ')}`);
    const plateformes = [e.plateformes ?? []].flat().map((s) => String(s).trim()).filter(Boolean);
    for (const s of plateformes) if (!parSlug[s]) faute(`plateforme inconnue « ${s} ». Choix : ${Object.keys(parSlug).join(', ')}`);
    // Règles du site : aucune image venue d'ailleurs, aucun lien interdit.
    for (const [, url] of corps.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)) {
      if (!url.startsWith('/articles/')) faute(`image « ${url} » : seules nos propres images, rangées dans public/articles/, sont permises`);
      if (!existsSync(join(process.cwd(), 'public', url))) faute(`image « ${url} » introuvable dans public/`);
    }
    for (const [, url] of corps.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)) if (lienInterdit(url)) faute(`lien interdit : ${url}`);
    const mots = corps.split(/\s+/).length;
    liste.push({
      slug, titre, extrait: resume, resume, date: `${date}T12:00:00Z`, lien: `/articles/${slug}/`, maison: true,
      visuel: objet, couleur, citees: plateformes.map((s) => parSlug[s]), fiche: plateformes.length === 1 ? parSlug[plateformes[0]] : null,
      html: renderMarkdown(corps), minutes: Math.max(1, Math.round(mots / 200)),
      brouillon: e.brouillon === true, avenir: date > aujourdhui,
    });
  }
  // Un brouillon ou un article daté du futur n'est pas publié.
  return liste.filter((a) => !a.brouillon && !a.avenir).sort((a, b) => b.date.localeCompare(a.date));
}
