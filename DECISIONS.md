# Décisions

Choix faits quand le cahier des charges laissait la question ouverte.

## Phase 6 : socle

- **TypeScript 5.9** : `openapi-typescript` exige la version 5.
- **Thème clair uniquement** : aucun thème sombre n'est demandé. Les couleurs sont des variables CSS, un second thème reste possible.
- **`networkMode: 'always'`** : TanStack Query met sinon les requêtes en pause hors ligne, sans erreur ni rollback, alors que l'API peut être locale.
- **Messages d'erreur** : l'API et Better Auth répondent en anglais, avec un `code`. `src/lib/api/error-messages.ts` donne le texte français de chaque code. Un code absent de cette table affiche un message général, jamais l'anglais.

## Phase 7 : tableau

- **Optimisme par rejeu** : le cache ne contient que ce que l'API a confirmé. Les écritures en cours sont rejouées par-dessus pour l'affichage. En cas d'échec, l'opération cesse d'être rejouée : le retour en arrière est donc juste même si d'autres changements ont eu lieu entre-temps.
- **Écritures envoyées une par une**, invités compris (`writeScope`) : deux déplacements rapides arrivent au serveur dans l'ordre où ils ont été faits.
- **Position pendant le délai d'annulation** : le serveur possède encore le ticket masqué. `toServerPosition` en tient compte.
- **Fermeture de la page pendant les 5 s** : le `DELETE` part aussitôt (`keepalive`). La suppression n'est pas perdue, même depuis une autre page : chaque liste créée par `createDeletions` est envoyée.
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
- **Déplacer un ticket sous un filtre** : il se place juste à côté du ticket visible sur lequel on le dépose, les tickets masqués ne bougent pas entre eux. Dans une colonne sans ticket visible, il va en bas. Pendant le geste, il reste affiché même si le filtre va le masquer ; ensuite, le focus passe au ticket suivant de sa colonne de départ.
- **Couleurs** : jamais la seule information, chaque pastille est accompagnée d'un nom.

## Échéances

- **Un jour sans heure, facultatif.** Contrairement à la date du mariage, un jour passé se choisit : on doit pouvoir modifier un ticket en retard.
- **« En retard » se calcule dans le navigateur**, avec la date de l'appareil. Un ticket réalisé n'est jamais en retard, il garde sa date en gris.
- **Sur la carte** : « Aujourd'hui », « Demain », sinon la date au format 14/01/2027, suivie du retard en jours s'il y en a un.
- **Filtre « En retard »**, dans `?retard=1` : il se cumule avec une catégorie. Le bouton n'apparaît que s'il y a un ticket en retard, ou si le filtre est actif.
- **L'ordre des colonnes reste manuel** : une échéance ne déplace pas le ticket.
- **Calendrier déplié dans la fenêtre**, comme la création d'une catégorie : pas de deuxième fenêtre par-dessus. Il défile pour être visible en entier. Choisir un jour le referme.
- **`src/components/calendar.tsx`** sert aussi à la date du mariage. `firstDay` bloque les jours d'avant, `monthsAhead` fait commencer par le choix du mois.

## Connexion et mariage

- **Une seule source pour la session** : `GET /users/me`, dans TanStack Query. Le client Better Auth ne sert qu'aux actions sur le compte : s'inscrire, confirmer son email, se connecter, changer de mot de passe, se déconnecter.
- **Contrôle d'accès dans `SessionGate`**, côté navigateur : la vraie protection est celle de l'API. Sans session, renvoi vers `/connexion` ; sans mariage, choix entre créer et rejoindre.
- **Session expirée** : toute réponse 401 renvoie vers `/connexion`.
- **Déconnexion** : elle part après les écritures en attente et les suppressions encore annulables, qui ont besoin de la session. La page est ensuite rechargée, pour ne rien garder en mémoire.
- **Formulaire vidé quand on le quitte** : Next garde la page montée mais cachée, le mot de passe y resterait.
- **Email à confirmer** : l'inscription, ou une connexion avant la confirmation, affiche « Confirmez votre email » avec un bouton pour renvoyer le lien. Le lien ramène sur `/connexion?confirmation=1`, avec `error` s'il a expiré ou s'il est faux.
- **Mot de passe oublié** : `/mot-de-passe-oublie` envoie un lien vers `/nouveau-mot-de-passe`. La réponse est la même si l'email n'a pas de compte.
- **Email déjà utilisé** : le formulaire d'inscription ne le dit pas, l'API non plus. Le propriétaire de l'adresse est prévenu par email.

## Direction artistique

La référence est `design/DA.md`, dans le dossier parent des deux dépôts. Ses fichiers utiles au site sont copiés ici : logo dans `src/assets`, favicon et icônes dans `src/app` et `public/icons`.

- **Noms des couleurs** : ceux de daisyUI. `primary` et `base-content` sont le vert bouteille, `accent` le lilas, `success` la pistache, `neutral` le fond neutre, `base-200` la nappe, `base-300` les filets, `secondary` le texte secondaire et `error` l'alerte.
- **Coquelicot** : `couple`, pour les deux dragées des mariés dans le compte à rebours et le plan de table. Ailleurs, il n'est que dans le logo.
- **Texte sur lilas** : en vert bouteille. Le texte secondaire et l'alerte n'y atteignent pas 4,5:1.
- **Tailles et graisses** : celles de la direction artistique seulement, les autres classes Tailwind n'existent pas. Les ombres non plus.
- **Prénoms** : `font-names`, avec un interligne de 1,8.

Choix d'application, quand la direction artistique ne dit rien :

- **Tableau** : en tête de colonne, la tuile de chiffre de la maquette Invités, grise, lilas ou pistache. Les tickets sont des lignes séparées par un filet, sur un panneau blanc.
- **Champs** : rayon de 18 px, comme les tuiles. Contour `#56705F`, WCAG AA demande 3:1.
- **Menus et ticket déplacé** : contour vert bouteille, puisqu'il n'y a pas d'ombre pour les détacher.
- **Notifications** : aplat vert bouteille, ou rouge d'alerte pour un échec.
- **Zones tactiles** : 48 px au doigt. À la souris, les filtres et les petites icônes sont plus compacts.
- **Couleurs des catégories** : ce sont des données choisies par l'utilisateur, hors direction artistique. Une pastille suffit, sans fond coloré.
- **Poignée et menu d'un ticket** : visibles au survol ou au focus. Au doigt, le menu reste visible et la poignée, inutile, est masquée.
- **daisyUI et Radix** : daisyUI n'est que du CSS. Radix, sans style, garde la gestion du focus et du clavier pour la fenêtre, le menu et la liste déroulante.
- **Mouvement** : 150 à 200 ms, désactivé par `prefers-reduced-motion`. Seule exception : la fleur du compte à rebours.

## Accueil

- **Adresses** : l'accueil est sur `/`, le tableau sur `/tableau`. La connexion mène donc à l'accueil.
- **Prénoms** : ceux des comptes liés au mariage, donnés par l'API. Un seul s'affiche tant que l'autre personne n'a pas rejoint le mariage.
- **« À faire cette semaine »** : les tickets en retard et ceux des 7 prochains jours, du plus urgent au moins urgent. La liste est tirée du tableau déjà chargé, sans route de plus dans l'API.
- **Cocher déplace le ticket en bas de « Réalisé »** aussitôt, contrairement à une suppression qui attend la fin du délai : l'annulation est un simple déplacement en sens inverse, vers la colonne et la place d'origine.
- **Toute la ligne coche le ticket**, comme dans la maquette. Pour le modifier, il faut passer par le tableau.
- **Invités sans réponse** : un lien vers la liste, sans case à cocher, car il n'y a pas encore de relance. Il donne aussi le nombre total d'invités, qui n'est plus sur le tableau. Si la liste ne se charge pas, la ligne n'apparaît pas.
- **Aucune échéance dans tout le tableau** : l'accueil explique à quoi elles servent. « Plus rien cette semaine » laisserait croire que tout est fait.
- **À partir de 1024 px** : le compte à rebours à gauche, les tâches à droite, pour tout voir sans défiler.

## Compte à rebours

- **Sur l'accueil seulement**, sur un aplat lilas comme la maquette. Le tableau n'en a pas : le lilas y ferait concurrence à la colonne « En cours ».
- **Dragées** : une par mois écoulé sur les douze derniers. Un mois entamé ne compte pas comme écoulé. À plus d'un an du mariage, elles sont toutes claires. Une dragée claire est en `free-on-accent`, la couleur « place libre sur lilas ».
- **Calendrier dans la fenêtre plutôt que `<input type="date">`** : le sélecteur du navigateur ne s'habille pas. On choisit le mois puis le jour, car la date est souvent à plus d'un an. `react-day-picker` fournit la grille des jours, son clavier et ses libellés en français ; le reste est à nous.
- **Jours passés** : ils ne sont pas sélectionnables.
- **Jours comptés en jours de calendrier**, dans le fuseau de l'appareil. Le compte se met à jour quand on revient sur la page.
- **Nombre de jours au centre du symbole**, en `text-countdown`, une taille prise dans la maquette. À partir de 1 000 jours, il est plus petit, sinon il toucherait les dragées. La veille, le jour même et après, le centre est vide et une phrase s'affiche en dessous.
- **La fleur fait un tour** quand la date s'affiche, puis au survol. Jamais en continu ni pendant le chargement : la direction artistique exclut le symbole qui tourne comme indicateur de chargement.
- **Après le mariage** : la phrase compte les jours passés depuis.
- **`src/lib/symbol.ts`** : repris de `design/symbole.js`. Un test compare son tracé à celui de la maquette.

## Navigation

- **Une seule barre** : en bas de l'écran, puis dans l'en-tête à partir de 1024 px : avec cinq liens, l'en-tête d'une tablette n'a plus la place pour le bouton de l'écran. Elle ne montre que les écrans qui existent.
- **Icône du tableau** : la direction artistique n'en a pas. Trois barres pleines et arrondies, pour les trois colonnes.
- **Notifications** : elles s'affichent au-dessus de la barre du bas (`--toast-offset`).

## Invités

- **Nom du groupe en Gabarito, prénoms en Playwrite** : la direction artistique réserve Playwrite aux personnes. Quand le groupe porte exactement les prénoms de ses invités, comme « Mamie Jo », il s'écrit en Playwrite et les prénoms ne sont pas répétés.
- **Une ligne par groupe** quand tout le monde a la même réponse, sinon une réponse par personne en dessous. Une fois les réponses séparées, elles le restent jusqu'à ce qu'on quitte la page : la ligne ne se referme pas pendant la saisie.
- **« Ne vient pas » plutôt qu'« Absent »** pour une personne : l'application ne connaît pas son genre. La tuile garde « absents », comme la maquette.
- **Tuiles** : elles comptent des personnes, pas des groupes, et servent de filtre.
- **Ajout à la chaîne** : la fenêtre reste ouverte après un ajout, avec le champ vide et prêt. Entrée valide.
- **Seule la réponse est optimiste**, avec le même principe de rejeu que le tableau. L'ajout et la modification attendent l'API et affichent l'erreur sur place, sans perdre la saisie.
- **La modification n'envoie que les différences**, pour ne pas revenir sur ce que l'autre personne vient de changer.
- **« Relancer les invités »** : absent, il demande des adresses email.

## Tables

- **Une fleur par table**, une dragée par place, le nom au centre. La table des mariés est la première, ses deux dragées coquelicot sont réservées au couple.
- **Fleur plus ouverte que le symbole d'origine** pour les petites tables : `drawSymbol` accepte un rayon intérieur minimal, sinon le nom toucherait les dragées. Un nom long s'écrit plus petit, sur plusieurs lignes.
- **On place à une table, pas sur une chaise** : les dragées sont rangées par réponse, elles ne désignent personne.
- **Panneau de la table choisie** : collé en bas de l'écran, à droite à partir de 1024 px. La première table est choisie à l'ouverture.
- **Placer par groupe** : une case pour le groupe entier, une par personne. Le bouton reste inactif s'il manque des places, et la fenêtre dit combien. L'API refuse aussi, au cas où l'autre personne place quelqu'un au même moment.
- **« Sans réponse » dans le plan** : on place aussi les invités qui n'ont pas répondu. Leur dragée est violette (`pending-seat`), celle des personnes qui viennent est vert bouteille. C'est le lilas foncé de la palette et non celui du statut « À relancer », qui se voit mal sur la pistache. Une légende et le panneau donnent le sens des couleurs. Ceux qui ne viennent pas ne sont pas proposés.
- **Un invité assis qui ne vient plus** perd sa place, l'API s'en charge avec la réponse. Un toast « Place libérée » dit quelle table il quitte : l'écran Invités charge donc aussi les tables.
- **Prénoms des mariés** : ceux des comptes liés au mariage s'il y en a exactement deux, sinon « Les mariés ».
- **Rien n'est optimiste, sauf la suppression d'une table**, qui s'annule pendant 5 s. Ses invités redeviennent « à placer ».
- **La modification n'envoie que les différences**, comme pour les invités.
- **Table des mariés supprimée puis recréée** : la suppression en attente part tout de suite, sinon l'API refuserait la deuxième.

## Budget

- **Le total prévu en titre**, comme le nombre d'invités dans la maquette. Il additionne, pour chaque dépense, le devis retenu ou à défaut l'estimation. Une dépense sans aucun montant est signalée : le total est alors incomplet.
- **Nombre de personnes** : les invités qui viennent, ceux qui n'ont pas répondu, et les mariés, que le traiteur compte aussi. Le calcul est toujours écrit (« 120 € × 10 personnes »), avec le détail des personnes comptées dès qu'un devis a un prix par personne. Pas de nombre à saisir à la main : la liste d'invités suffit.
- **Une ligne par dépense, à déplier** : ses devis sont des boutons radio, avec « Pas encore décidé » pour revenir à l'estimation. Une dépense créée s'ouvre, prête à recevoir un devis.
- **« Dépense » et non « poste »** : le mot « poste » n'était pas compris.
- **Ajouter un devis envoie d'abord les suppressions en attente de la dépense** : l'API retient le premier devis, et compterait sinon celui qui vient d'être supprimé.
- **Budget dépassé** : tuile lilas et « de trop ». Le rouge d'alerte reste réservé aux erreurs.
- **Seul le choix d'un devis est optimiste**, par rejeu comme les réponses des invités : le total suit le clic. Les ajouts et modifications attendent l'API.
- **Supprimer une dépense ou un devis** s'annule pendant 5 s. `createDeletions` ne connaît qu'un identifiant : celui d'un devis est `dépense/devis`.
- **Simulation sur une page à part**, et non un mode de l'écran Budget : on ne confond pas un essai avec un vrai choix. Elle ne garde que les changements (`Simulation`) et les applique au budget à jour. Quitter la page les efface.
- **« Garder ces devis » n'enregistre pas le nombre de personnes** : la liste d'invités fait foi. L'écran annonce donc le total réel, différent du total simulé.
- **Devis gardés un par un**, avec la route existante. Si l'envoi s'arrête en route, ceux déjà gardés le restent et un second clic n'envoie que les autres. Du tout ou rien demanderait une route de plus.
- **Saisie des montants en texte** : « 1 500 », « 85,50 » et « 85.50 » sont acceptés, « 1.500 » est refusé car il peut vouloir dire 1,5 ou 1500. Tout est ensuite en centimes entiers, seul `formatAmount` repasse en euros.

## Déploiement

- **Export statique, pas de serveur Next** : tout le rendu se fait dans le navigateur et l'API contrôle les accès. Un serveur Node n'apporterait rien et consommerait de la mémoire.
- **Sans `cacheComponents` ni `partialPrefetching`** : Next refuse l'export statique avec ces options.

## Pièges

Le code ne contient aucun commentaire : ce qui surprend est expliqué ici.

- **Formulaire de connexion en `method="post"`** : envoyé avant que React soit prêt, il mettrait sinon le mot de passe dans l'URL.
- **Radix plutôt que `<dialog>` et `<select>`** : un `<dialog>` recouvre les notifications et les rend inertes ; Échap sur un `<select>` ouvert peut aussi fermer la fenêtre.
- **Échap dans le formulaire de catégorie et le calendrier d'un ticket** : Radix écoute le document avant React. Ils ne peuvent pas l'arrêter seuls, d'où `ownEscape` sur l'élément et `keepDialogOpenOnEscape` sur la fenêtre.
- **Focus à la fermeture d'une fenêtre** : Radix ne le rend qu'à son propre déclencheur, que Nocio n'utilise pas. `DialogContent` retient l'élément actif à l'ouverture et lui rend le focus, sauf s'il est déjà ailleurs.
- **Formulaire de catégorie** : il ne doit jamais être placé dans un autre formulaire.
- **Opérations du tableau** : appliquées deux fois, elles doivent donner le même résultat, car une écriture en cours peut être rejouée sur des données qui la contiennent déjà.
- **Colonnes du tableau** : `relative` empêche les textes `sr-only` d'élargir la page. L'accroche au défilement est coupée pendant un déplacement, elle gêne le défilement automatique.
- **Notification « Annuler »** : elle se ferme avec la requête et non selon son propre délai, que Sonner met en pause au survol.
- **`!` dans les classes de Sonner** : ses styles sont hors des couches CSS, rien d'autre ne les remplace.
