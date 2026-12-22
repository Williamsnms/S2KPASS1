# État des corrections S2KPASS

## Corrections structurelles apportées

- Déplacement des handlers d'API qui étaient des fichiers sans extension vers des `route.ts` reconnus par Next.js.
- Correction du chemin de candidature organisateur : `/api/organisateur/candidature`.
- Ajout du chemin correctement orthographié `/api/admin/candidatures` utilisé par l'interface d'administration.
- Ajout de l'alias `/api/admin/evenements` attendu par l'écran de validation.
- Ajout de l'alias `/api/client/tickets` attendu par l'espace client.
- Déplacement de la page de gestion des organisateurs hors de `app/api` vers `app/admin/organizers`.
- Alignement de la page des candidatures avec le chemin `/admin/organisateurs/candidatures` utilisé par le tableau de bord.
- Déplacement de l'API des ventes en attente vers `/api/organisateur/ventes-en-attente`.
- Suppression de l'ancien handler `/admin/statistiques` qui doublonnait l'écran de page et dont l'interface utilise déjà `/api/admin/statistiques`.
- Ajout de `.env.example`, d'instructions d'installation et d'une commande `typecheck`.

## Vérifications effectuées

- Les imports relatifs TypeScript/TSX présents dans les sources ont été contrôlés : aucun import relatif manquant détecté.
- Les handlers attendus par plusieurs appels `fetch` du frontend ont été réalignés.

## Limites importantes

- L'installation des dépendances n'a pas abouti dans l'environnement de vérification (délai dépassé). Le contrôle TypeScript, ESLint et le build Next.js n'ont donc pas pu être exécutés. Ce ZIP n'est donc pas une validation de compilation.
- Aucun identifiant Supabase ni fichier `.env.local` n'était fourni. Les connexions et politiques RLS ne peuvent pas être testées ici.
- Aucun fournisseur de paiement (M-Pesa, Airtel Money, Orange Money ou autre), contrat API, webhook ou identifiant marchand n'était fourni. Le paiement réel ne peut pas être intégré ou certifié sans ces éléments.
- Avant la production, il reste indispensable de tester les autorisations côté serveur, les politiques RLS, les scans concurrents, les limites de capacité, les webhooks et les remboursements.

## Mise en route

1. Installer Node.js 20 ou supérieur.
2. Exécuter `npm install`.
3. Copier `.env.example` vers `.env.local` et renseigner les clés du projet Supabase.
4. Exécuter `npm run typecheck`, `npm run lint` et `npm run build`.
5. Corriger toute erreur restante avant le déploiement.
