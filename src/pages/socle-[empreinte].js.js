import { socleJs } from '../../lib/socle.mjs';
export const getStaticPaths = () => [{ params: { empreinte: socleJs().empreinte } }];
export const GET = () => new Response(socleJs().js, { headers: { 'content-type': 'text/javascript; charset=utf-8' } });
