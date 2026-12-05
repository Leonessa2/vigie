// Fabrique les visuels du site : node fabriquer.mjs [nom…]  (une fois : npm install dans ce dossier)
import http from 'node:http'; import { readFile, writeFile, mkdir } from 'node:fs/promises'; import { join, extname } from 'node:path';
import puppeteer from 'puppeteer-core'; import sharp from 'sharp';
const ici = import.meta.dirname, sortie = join(ici, '../../public/visuels'); await mkdir(sortie, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript' };
const s = http.createServer(async (q, r) => { try { const f = join(ici, new URL(q.url, 'http://x').pathname); r.setHeader('content-type', types[extname(f)] || 'application/octet-stream'); r.end(await readFile(f)); } catch { r.statusCode = 404; r.end(); } }).listen(0, '127.0.0.1');
await new Promise((ok) => s.on('listening', ok));
const n = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, protocolTimeout: 900000, args: ['--edge-skip-compat-layer-relaunch', '--ignore-gpu-blocklist'] });
const p = await n.newPage(); p.on('console', (m) => ['error', 'warn'].includes(m.type()) && console.log(m.text().slice(0, 300))); p.on('pageerror', (e) => console.log(String(e)));
await p.goto(`http://127.0.0.1:${s.address().port}/rendu.html`); await p.waitForFunction('window.pret', { timeout: 60000 });
// L'ombre s'éteint avant le bord de l'image : sans cela, elle est coupée net.
async function fondre(img) {
  const { data: d, info: { width: w, height: h } } = await sharp(img).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const m = w * 0.14;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, b = Math.min(x, w - 1 - x, y * 2, (h - 1 - y) * 2);
    if (b >= m || d[i + 3] > 170 || Math.max(d[i], d[i + 1], d[i + 2]) > 80) continue;
    const t = b / m; d[i + 3] *= t * t * (3 - 2 * t);
  }
  return sharp(d, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
}
const fiche = join(ici, '../../lib/visuels.json'); let tailles = {}; try { tailles = JSON.parse(await readFile(fiche)); } catch {}
const noms = process.argv.length > 2 ? process.argv.slice(2) : await p.evaluate('noms');
for (const nom of noms) {
  const t = Date.now(), png = Buffer.from((await p.evaluate((x) => window.rendre(x), nom)).split(',')[1], 'base64');
  const im = sharp(await fondre(await sharp(png).trim({ threshold: 12 }).toBuffer())).resize({ width: nom === 'groupe' ? 1400 : 960, height: 960, fit: 'inside', withoutEnlargement: true });
  const i = await im.webp({ quality: 84, alphaQuality: 90 }).toFile(join(sortie, `${nom}.webp`));
  tailles[nom] = [i.width, i.height];
  await im.clone().resize({ width: Math.round(i.width / 2) }).webp({ quality: 82 }).toFile(join(sortie, `${nom}-p.webp`));
  await im.clone().resize({ width: Math.round(i.width / 4) }).webp({ quality: 80 }).toFile(join(sortie, `${nom}-m.webp`));
  console.log(nom, i.width, i.height, Math.round(i.size / 1024) + ' Ko', Date.now() - t + ' ms');
}
await writeFile(fiche, JSON.stringify(tailles, null, 1) + '\n');
await n.close(); s.close();
