import { empaqueter } from '../moteur/lib/socle_js.mjs';

// Site en une seule langue, sans menu déroulant : du moteur, seul le morceau « contact » sert.
const morceaux = { ...import.meta.glob('../moteur/socle/10-contact.js', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob('../src/socle/*.js', { query: '?raw', import: 'default', eager: true }) };
if (Object.keys(morceaux).length < 2) throw new Error('[socle] morceau introuvable');
let cache = null;
export const socleJs = () => (cache ||= empaqueter(Object.values(morceaux).join(';\n')));
