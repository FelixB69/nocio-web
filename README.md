# nocio-web

Interface de Nocio, qui aide un couple à organiser son mariage : accueil avec compte à rebours et tâches de la semaine, tableau de tickets, liste d'invités, plan de table et budget. Next.js (App Router), Tailwind CSS, daisyUI, TanStack Query et dnd-kit. L'API est dans le dépôt `nocio-api`.

## Démarrer

Prérequis : Node 24 ou 26, pnpm 10, et l'API lancée (`pnpm dev` dans `nocio-api`).

```bash
pnpm install
pnpm dev
```

L'application est sur http://localhost:3000. Sans session, elle renvoie vers `/connexion` ; `/inscription` crée un compte, à confirmer par le lien reçu par email (en local, il s'affiche dans la console de l'API). Pour une API à une autre adresse, copier [.env.example](.env.example) en `.env.local`.

## Commandes

| Commande                                     | Rôle                                   |
| -------------------------------------------- | -------------------------------------- |
| `pnpm lint`, `pnpm typecheck`, `pnpm format` | Qualité du code                        |
| `pnpm test`                                  | Tests unitaires                        |
| `pnpm build`                                 | Site statique dans `out/`              |
| `pnpm gen:api`                               | Régénère les types depuis l'API lancée |

Quand l'API change : `pnpm gen:api`, corriger les types, puis commiter `src/lib/api/schema.d.ts`.

## Déployer

Le site est exporté en fichiers statiques, servis par Caddy dans une image Docker. Le service `web` de `nocio-api/docker-compose.prod.yml` la construit : cloner les deux dépôts côte à côte, puis lancer Compose depuis `nocio-api`. L'adresse de l'API est figée au build.

## Organisation

- `src/features/` : `home` (accueil), `auth` (connexion, compte), `wedding` (créer, rejoindre, inviter, compte à rebours), `board` (tableau, tickets), `categories`, `guests` (invités), `tables` (plan de table) et `budget` (dépenses, devis et simulation), avec leurs composants, hooks, schémas de formulaire et logique pure (`lib/`).
- `src/lib/api/` : client typé et types générés. Les composants n'y accèdent que par les hooks des features (vérifié par ESLint).
- `src/components/ui/` : fenêtre, menu, liste déroulante et notifications, habillés avec daisyUI. Pour le reste (boutons, champs), utiliser directement les classes daisyUI.
- `src/app/globals.css` : thème et jetons de la direction artistique, expliqués dans [DECISIONS.md](DECISIONS.md).

## Licence

Tous droits réservés. Le code est public pour consultation uniquement : toute copie, modification, diffusion ou exploitation sans accord écrit est interdite et peut constituer une contrefaçon. Voir [LICENSE](LICENSE).
