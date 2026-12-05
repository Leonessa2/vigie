import { plateformes, nouvelles, jour } from '../../lib/donnees.mjs';
// Le moteur écrit `n` tel quel dans la page et colle `s` derrière « / » : le titre est
// donc échappé, et une nouvelle devient « //site-source/… », un lien vers sa source.
const net = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const GET = () => Response.json([
  ...plateformes.map((p) => ({ n: net(p.name), s: `platforms/${p.slug}/` })),
  ...nouvelles.map((n) => ({ n: `${net(n.titre)}, ${jour(n.date)}`, s: n.maison ? n.lien.slice(1) : new URL(n.lien).href.replace(/^https?:\//, '').replace(/"/g, '%22') })),
]);
