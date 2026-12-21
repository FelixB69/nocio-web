# Décisions

Choix faits quand le cahier des charges laissait la question ouverte.

## Phase 6 : socle

- **TypeScript 5.9** : `openapi-typescript` exige la version 5.
- **Thème clair uniquement** : aucun thème sombre n'est demandé. Les couleurs sont des variables CSS, un second thème reste possible.
- **`networkMode: 'always'`** : TanStack Query met sinon les requêtes en pause hors ligne, sans erreur ni rollback, alors que l'API peut être locale.
- **Messages d'erreur** : ceux de l'API sont en français et affichés tels quels.
