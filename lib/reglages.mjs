// Réglages du site, à changer ici seulement.

// Presse spécialisée (NFT Culture, Bleeding Cool, Marvel Toy News) : ÉTEINTE.
// Ces sites n'ont pas donné leur accord (décision du 05/12/2026).
// Le site ne montre alors que les flux officiels des plateformes.
// Pour la rallumer, le jour où un site a dit oui : mettre `true`
// (ou lancer la construction avec PRESSE=1).
export const PRESSE = process.env.PRESSE === '1';
