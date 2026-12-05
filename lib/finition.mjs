// Après la construction : pages plus légères, et aucun texte interne servi aux visiteurs.
//  - le style et le script communs entrent dans la page (deux requêtes de moins) ;
//  - styles et scripts sont réduits, commentaires compris ;
//  - les morceaux « espace membre » du gabarit du moteur partent : ce site n'en a pas.
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transform } from 'lightningcss';
import { minifySync } from 'rolldown/utils';

const css = (t) => transform({ filename: 'x.css', code: Buffer.from(t), minify: true }).code.toString();
const js = (t) => { const r = minifySync('x.js', t, { module: false }); if (r.errors?.length) throw new Error(`[finition] ${r.errors[0].message}`); return r.code.trim(); };
// Ce qui trahirait les coulisses. Une seule trouvaille arrête la construction.
const MOTS = ['cHJlZGE=', 'c2l0ZSBkZSBwcml4', 'dmV2ZXByaWNl', 'dmV2ZXdpa2k=', 'dmV2ZWZyYW5jZQ=='].map((m) => Buffer.from(m, 'base64').toString());
const INTERNE = new RegExp(['vp_[a-z]+', ...MOTS, 'data-membre'].join('|'), 'i');

export default function finition() {
  return {
    name: 'finition',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const racine = fileURLToPath(dir), fichiers = await readdir(racine, { recursive: true });
        const lire = (f) => readFile(join(racine, f), 'utf8');
        for (const f of fichiers.filter((x) => /\.(css|js)$/.test(x))) await writeFile(join(racine, f), (f.endsWith('css') ? css : js)(await lire(f)));
        const fautes = [];
        for (const f of fichiers.filter((x) => x.endsWith('.html'))) {
          let html = await lire(f), script = '';
          html = html.replace(/<script>(?:(?!<\/script>)[\s\S])*vp_membre[\s\S]*?<\/script>/, '').replace(/<style>(?:(?!<\/style>)[\s\S])*data-membre[\s\S]*?<\/style>/, '');
          const lien = html.match(/<link rel="stylesheet" href="\/(theme-\w+\.css)">/), socle = html.match(/<script defer src="\/(socle-\w+\.js)"><\/script>/);
          if (!lien || !socle) throw new Error(`[finition] ${f} : style ou script commun introuvable, le gabarit du moteur a changé`);
          const style = await lire(lien[1]); script = await lire(socle[1]);
          html = html.replace(socle[0], '').replace(lien[0], () => `<style>${style}</style>`)
            .replace(/<style>([\s\S]*?)<\/style>/g, (m, t) => (t === style ? m : `<style>${css(t)}</style>`))
            .replace(/<script>([\s\S]*?)<\/script>/g, (m, t) => `<script>${js(t)}</script>`)
            .replace('</body>', () => `<script>${script}</script></body>`);
          if (!html.includes(`<script>${script}</script>`)) throw new Error(`[finition] ${f} : fin de page introuvable`);
          // Sécurité : seuls les scripts écrits ici s'exécutent, et la page ne parle qu'à ce site.
          const sceaux = [...html.matchAll(/<script(?![^>]*(?:ld\+json|\ssrc=))[^>]*>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
          html = html.replace('<meta charset="utf-8">', (m) => `${m}<meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'self' ${[...new Set(sceaux)].join(' ')};style-src 'unsafe-inline';img-src 'self' data:;font-src 'self';connect-src 'self';base-uri 'none';form-action 'self'">`);
          if (!html.includes('Content-Security-Policy')) throw new Error(`[finition] ${f} : protection non posée`);
          if (INTERNE.test(html)) fautes.push(`${f} : ${html.match(INTERNE)[0]}`);
          await writeFile(join(racine, f), html);
        }
        for (const f of fichiers.filter((x) => /\.(css|js|json|xml|txt)$/.test(x))) if (INTERNE.test(await lire(f))) fautes.push(`${f} : ${(await lire(f)).match(INTERNE)[0]}`);
        if (fautes.length) throw new Error(`[finition] texte interne visible\n${fautes.join('\n')}`);
        logger.info('pages allégées, aucun texte interne');
      },
    },
  };
}
