// Après la construction, sur chaque page HTML :
//  1. retire le « VP » que le gabarit du moteur écrit en dur dans l'en-tête ;
//  2. vérifie les règles obligatoires du site, et arrête tout si l'une est enfreinte.
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lienInterdit } from './donnees.mjs';

const MENTION = 'Independent site, not affiliated with any platform. Trademarks belong to their owners.';
const LOGO = /<span class="logo logo--sm"[^>]*>VP<\/span>/g;

export default function controleHtml() {
  return {
    name: 'controle-html',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const racine = fileURLToPath(dir);
        const pages = (await readdir(racine, { recursive: true })).filter((f) => f.endsWith('.html'));
        const fautes = [], tous = new Set((await readdir(racine, { recursive: true })).map((f) => `/${f.replaceAll(sep, '/')}`));
        for (const f of pages) {
          const html = (await readFile(join(racine, f), 'utf8')).replace(LOGO, '');
          await writeFile(join(racine, f), html);
          if (!html.includes(MENTION)) fautes.push(`${f} : mention d'indépendance absente`);
          if (/<img\b(?![^>]*\ssrc="\/visuels\/)/i.test(html)) fautes.push(`${f} : image interdite`);
          // Chaque état affiché est suivi de sa date, avant l'état suivant.
          for (const bout of html.split('class="etat-p ').slice(1)) {
            if (!bout.includes('<time')) { fautes.push(`${f} : état affiché sans date`); break; }
          }
          for (const [, u] of html.matchAll(/(?:href|src)="(\/[^"#?`]*)/g)) {
            if (!tous.has(u.endsWith('/') ? `${u}index.html` : u)) fautes.push(`${f} : lien cassé ${u}`);
          }
          for (const [, u] of html.matchAll(/href="(https?:[^"]+)"/g)) {
            if (lienInterdit(u)) fautes.push(`${f} : lien interdit ${u}`);
          }
        }
        if (fautes.length) throw new Error(`[règles]\n${fautes.join('\n')}`);
        logger.info(`${pages.length} pages conformes aux règles`);
      },
    },
  };
}
