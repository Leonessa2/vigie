import { planDuSite } from '../../moteur/lib/plan_du_site.mjs';
import { modifieLe } from '../../lib/donnees.mjs';
// Le moteur donne la même date à toutes les adresses : on met la vraie date de chaque page.
export const GET = async () => {
  const r = await planDuSite();
  const xml = (await r.text()).replace(/<loc>https:\/\/[^/]+([^<]*)<\/loc><lastmod>([^<]*)</g, (m, chemin, date) => m.replace(`<lastmod>${date}`, `<lastmod>${modifieLe(chemin) || date}`));
  return new Response(xml, { headers: r.headers });
};
