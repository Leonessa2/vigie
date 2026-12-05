# digitalcollectible.net

Independent news and status tracker for digital collectibles platforms.

    npm install
    npm run moteur    # télécharge le moteur commun (version de moteur.txt)
    npm run dev       # aperçu local
    npm run build     # construit dist/

- `donnees/` : fiches des plateformes et nouvelles. `npm run build` refuse une
  donnée qui casse une règle (état sans date, extrait trop long, lien interdit).
- `themes/catalogue/theme.css` : toute l'apparence.
- Tant que `EN_LIGNE=1` n'est pas posé à la construction, chaque page est en `noindex`.
