# Décisions

Choix faits quand le cahier des charges laissait la question ouverte.

## Phase 6 : socle

- **TypeScript 5.9** : `openapi-typescript` exige la version 5.
- **Thème clair uniquement** : aucun thème sombre n'est demandé. Les couleurs sont des variables CSS, un second thème reste possible.
- **`networkMode: 'always'`** : TanStack Query met sinon les requêtes en pause hors ligne, sans erreur ni rollback, alors que l'API peut être locale.
- **Messages d'erreur** : ceux de l'API sont en français et affichés tels quels.

## Phase 7 : tableau

- **Optimisme par rejeu** : le cache ne contient que ce que l'API a confirmé. Les écritures en cours sont rejouées par-dessus pour l'affichage. En cas d'échec, l'opération cesse d'être rejouée : le retour en arrière est donc juste même si d'autres changements ont eu lieu entre-temps.
- **Écritures envoyées une par une** : deux déplacements rapides arrivent au serveur dans l'ordre où ils ont été faits.
- **Position pendant le délai d'annulation** : le serveur possède encore le ticket masqué. `toServerPosition` en tient compte.
- **Fermeture de la page pendant les 5 s** : le `DELETE` part aussitôt (`keepalive`). La suppression n'est pas perdue.
- **`DELETE` qui répond 404** : c'est un succès, l'autre personne a déjà supprimé l'élément.
- **Création ou modification en échec** : le toast propose « Réessayer », pour ne pas perdre la saisie.
- **`@dnd-kit/core` et `sortable`** : `@dnd-kit/react` est encore en version 0.x.
- **Clavier** : la poignée d'un ticket le saisit (Espace ou Entrée), les flèches le déplacent, y compris entre colonnes. À la souris et au doigt, toute la carte se saisit ; au doigt, après un appui long, pour laisser défiler la page.

## Phase 8 : catégories et finitions

- **Création d'une catégorie non optimiste** : un ticket ne peut pas s'y rattacher avant que l'API donne son id. Le formulaire attend la réponse et affiche l'erreur sur place.
- **Réutiliser le nom d'une catégorie qui vient d'être supprimée** : sa suppression en attente part alors tout de suite, sinon l'API refuserait le nom.
- **Fenêtre des catégories non modale** : le bouton « Annuler » d'un toast reste ainsi accessible, y compris au clavier (Alt+T donne le focus aux notifications).
- **Filtre** : une seule catégorie à la fois, dans `?categorie=<id>`. Une catégorie inconnue ne filtre rien.
- **Nouveau ticket sous un filtre** : la catégorie filtrée est présélectionnée. Si l'on en choisit une autre, un toast signale que le filtre masque le ticket.
- **Compteurs sous un filtre** : « 1 sur 6 », pour ne pas faire croire que la colonne est vide.
- **Couleurs** : jamais la seule information, chaque pastille est accompagnée d'un nom.
