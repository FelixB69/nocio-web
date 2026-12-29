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

## Connexion et mariage

- **Une seule source pour la session** : `GET /users/me`, dans TanStack Query. Le client Better Auth ne sert qu'aux actions sur le compte : s'inscrire, confirmer son email, se connecter, changer de mot de passe, se déconnecter.
- **Contrôle d'accès dans `SessionGate`**, côté navigateur : la vraie protection est celle de l'API. Sans session, renvoi vers `/connexion` ; sans mariage, choix entre créer et rejoindre.
- **Session expirée** : toute réponse 401 renvoie vers `/connexion`.
- **Déconnexion** : elle part après les écritures en attente et les suppressions encore annulables, qui ont besoin de la session. La page est ensuite rechargée, pour ne rien garder en mémoire.
- **Formulaire vidé quand on le quitte** : Next garde la page montée mais cachée, le mot de passe y resterait.
- **Email à confirmer** : l'inscription, ou une connexion avant la confirmation, affiche « Confirmez votre email » avec un bouton pour renvoyer le lien. Le lien ramène sur `/connexion?confirmation=1`, avec `error` s'il a expiré ou s'il est faux.
- **Mot de passe oublié** : `/mot-de-passe-oublie` envoie un lien vers `/nouveau-mot-de-passe`. La réponse est la même si l'email n'a pas de compte.
- **Email déjà utilisé** : le formulaire d'inscription ne le dit pas, l'API non plus. Le propriétaire de l'adresse est prévenu par email.
- **Erreurs de Better Auth** : elles sont en anglais, `auth-errors.ts` les traduit à partir du code.

## Charte graphique

Minimalisme : chaque élément justifie sa présence, la hiérarchie vient de la typographie et de l'espacement.

- **Couleurs** : `primary` #325379 (boutons primaires, liens, état actif), `accent` #DD5471 (rare : attirer l'attention), `success` #62D3A4 (confirmations), neutres slate. Fonds clairs à 10 % (`bg-primary/10`).
- **Texte rose ou vert** : `accent-strong` et `success-strong` seulement, les teintes d'origine n'atteignent pas 4,5:1 sur blanc. `error` vaut `accent-strong` et sert aux actions destructrices.
- **Typographie** : Inter, quatre tailles (12, 14, 16, 20 px), deux graisses (400, 600). Les autres classes Tailwind de taille et de graisse n'existent pas.
- **Formes** : rayon de 10 px, bordures de 1 px. Ombre légère pour les éléments flottants seulement.
- **Mouvement** : 150 à 200 ms, ease-out, désactivé par `prefers-reduced-motion`.
- **À éviter** : dégradés, illustrations, icônes décoratives, cartes dans des cartes, plus d'un bouton primaire par écran.

Choix d'application :

- **daisyUI et Radix** : daisyUI n'est que du CSS. Radix, sans style, garde la gestion du focus et du clavier pour la fenêtre, le menu et la liste déroulante.
- **Bordure des champs** : plus foncée que #E2E8F0, WCAG AA demande 3:1 pour le contour d'un champ.
- **Couleurs des catégories** : ce sont des données choisies par l'utilisateur, hors charte. Une pastille suffit, sans fond coloré.
- **Poignée et menu d'un ticket** : visibles au survol ou au focus. Au doigt, le menu reste visible et la poignée, inutile, est masquée.

## Déploiement

- **Export statique, pas de serveur Next** : tout le rendu se fait dans le navigateur et l'API contrôle les accès. Un serveur Node n'apporterait rien et consommerait de la mémoire.
- **Sans `cacheComponents` ni `partialPrefetching`** : Next refuse l'export statique avec ces options.
