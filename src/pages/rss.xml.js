// Fil RSS du site : l'état daté de chaque plateforme, du plus récent au plus ancien. Contenu du site, pas de reprise.
import { plateformes, articles, jour, ETATS } from '../../lib/donnees.mjs';
const net = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const U = 'https://digitalcollectible.net';
export const GET = () => new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>DigitalCollectible: articles and platform status</title><link>${U}/</link><language>en</language>
<description>Our articles, and which digital collectibles platforms are open, paused or closed, with the date of each status.</description>
${articles.map((a) => `<item><title>${net(a.titre)}</title><link>${U}${a.lien}</link><guid isPermaLink="true">${U}${a.lien}</guid><pubDate>${new Date(a.date).toUTCString()}</pubDate><description>${net(a.resume)}</description></item>`).join('\n')}
${[...plateformes].sort((a, b) => b.status_date.localeCompare(a.status_date)).map((p) => `<item><title>${net(`${p.name}: ${ETATS[p.status].toLowerCase()} as of ${jour(p.status_date)}`)}</title><link>${U}/platforms/${p.slug}/</link><guid isPermaLink="false">${p.slug}-${p.status}-${p.status_date}</guid><pubDate>${new Date(`${p.status_date}T12:00:00Z`).toUTCString()}</pubDate><description>${net(p.status_note)}</description></item>`).join('\n')}
</channel></rss>`, { headers: { 'content-type': 'application/rss+xml' } });
