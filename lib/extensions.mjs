// Ce que le site prête au moteur (contrat : moteur/LISEZMOI.md).
import { plateformes, majFiches, articles } from './donnees.mjs';

export const dateDesDonnees = () => new Date(`${majFiches}T12:00:00Z`).getTime();
export const adressesDuPlan = (langs) => ['/platforms/', '/tokenized/', '/closed/', '/about/',
  ...plateformes.map((p) => `/platforms/${p.slug}/`), ...(articles.length ? ['/articles/', ...articles.map((a) => a.lien)] : [])].map((p) => ({ p, langs }));
