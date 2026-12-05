import { feuilleTheme } from '../../moteur/lib/feuille_theme.mjs';
export const getStaticPaths = () => [{ params: { empreinte: feuilleTheme().empreinte } }];
export const GET = () => new Response(feuilleTheme().css, { headers: { 'content-type': 'text/css; charset=utf-8' } });
