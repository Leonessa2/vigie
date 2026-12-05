// Images de partage (une pour le site, une par plateforme) et icônes. À lancer depuis le dossier vigie.
import puppeteer from 'puppeteer-core'; import sharp from 'sharp'; import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { join } from 'node:path';
import { plateformes, articles } from '../../lib/donnees.mjs';
const pub = join(import.meta.dirname, '../../public'), b = (f, t) => `data:${t};base64,${readFileSync(join(pub, f)).toString('base64')}`;
const css = readFileSync(join(import.meta.dirname, '../../themes/antenne/theme.css'), 'utf8');
const fond = (c) => css.match(new RegExp(`c-${c}\\{--f:(#\\w+)`))[1];
const n = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--edge-skip-compat-layer-relaunch'] });
const p = await n.newPage(); await p.setViewport({ width: 1200, height: 630 });
const police = `@font-face{font-family:A;src:url(${b('fonts/anybody-latin.woff2', 'font/woff2')});font-weight:400 900}body{margin:0;height:630px;overflow:hidden;color:#16131a;letter-spacing:-.03em}`;
await p.setContent(`<style>${police}
body{background:#ffc21a;font:850 92px/.95 A;font-variation-settings:"wdth" 118}
div{padding:52px 56px}p{margin:16px 0 0;font-size:34px;font-variation-settings:"wdth" 85;letter-spacing:-.01em}img{position:absolute;right:20px;bottom:10px;width:1120px}</style>
<div>DigitalCollectible<p>News on digital collectibles, web3 and pop culture</p></div><img src="${b('visuels/groupe.webp', 'image/webp')}">`);
await p.evaluate('document.fonts.ready'); await p.screenshot({ path: join(pub, 'og.png') });
mkdirSync(join(pub, 'visuels/partage'), { recursive: true });
for (const f of plateformes) {
  await p.setContent(`<style>${police}body{background:${fond(f.couleur)};color:${['bleu', 'prune'].includes(f.couleur) ? '#fff' : '#16131a'};font:850 118px/.92 A;font-variation-settings:"wdth" ${f.largeur}}
h1{font:inherit;position:absolute;left:56px;top:56px;width:640px;margin:0}p{position:absolute;left:58px;bottom:48px;margin:0;font-size:36px;line-height:1.15;font-variation-settings:"wdth" 92;letter-spacing:-.01em}img{position:absolute;right:30px;top:45px;width:480px;height:540px;object-fit:contain}</style>
<h1>${f.nomCourt.replace('&', '&amp;')}</h1><p>News and status<br>DigitalCollectible</p><img src="${b(`visuels/${f.visuel}.webp`, 'image/webp')}">`);
  await p.evaluate(async () => { await document.fonts.ready; const h = document.querySelector('h1'); let t = 118; while ((h.scrollWidth > 640 || h.offsetHeight > 400) && t > 40) h.style.fontSize = `${t -= 4}px`; });
  await sharp(await p.screenshot()).jpeg({ quality: 82, mozjpeg: true }).toFile(join(pub, 'visuels/partage', `${f.slug}.jpg`));
}
for (const a of articles) {
  await p.setContent(`<style>${police}body{background:${fond(a.couleur)};color:${['bleu', 'prune'].includes(a.couleur) ? '#fff' : '#16131a'};font:850 76px/.98 A;font-variation-settings:"wdth" 84}
h1{font:inherit;position:absolute;left:56px;top:52px;width:700px;margin:0;text-wrap:balance}p{position:absolute;left:58px;bottom:48px;margin:0;font-size:34px;font-variation-settings:"wdth" 92;letter-spacing:-.01em}img{position:absolute;right:30px;top:60px;width:400px;height:500px;object-fit:contain}</style>
<h1>${a.titre.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</h1><p>DigitalCollectible</p><img src="${b(`visuels/${a.visuel}.webp`, 'image/webp')}">`);
  await p.evaluate(async () => { await document.fonts.ready; const h = document.querySelector('h1'); let t = 76; while (h.offsetHeight > 430 && t > 36) h.style.fontSize = `${t -= 3}px`; });
  await sharp(await p.screenshot()).jpeg({ quality: 82, mozjpeg: true }).toFile(join(pub, 'visuels/partage', `article-${a.slug}.jpg`));
}
await n.close();
await sharp(join(pub, 'favicon.svg'), { density: 400 }).resize(150, 150).extend({ top: 15, bottom: 15, left: 15, right: 15, background: '#ffffff' }).flatten({ background: '#ffffff' }).png().toFile(join(pub, 'apple-touch-icon.png'));
// favicon.ico : un PNG de 48 px dans l'enveloppe .ico, pour Google et les vieux navigateurs.
const ico = await sharp(join(pub, 'favicon.svg'), { density: 400 }).resize(48, 48).png().toBuffer(), e = Buffer.alloc(22);
e.writeUInt16LE(1, 2); e.writeUInt16LE(1, 4); e[6] = e[7] = 48; e.writeUInt16LE(1, 10); e.writeUInt16LE(32, 12); e.writeUInt32LE(ico.length, 14); e.writeUInt32LE(22, 18);
writeFileSync(join(pub, 'favicon.ico'), Buffer.concat([e, ico]));
