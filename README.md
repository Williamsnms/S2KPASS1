# S2KPASS

Application de billetterie construite avec Next.js, React et Supabase.

## Prérequis
- Node.js 20 ou supérieur
- Un projet Supabase

## Installation

```bash
npm install
cp .env.example .env.local
```

Renseigner les variables Supabase dans `.env.local` avant de lancer l'application.

## Développement

```bash
npm run dev
```

## Vérifications

```bash
npm run typecheck
npm run lint
npm run build
```

## Sécurité
- Ne jamais publier `.env.local` ni communiquer `SUPABASE_SERVICE_ROLE_KEY`.
- La clé `SUPABASE_SERVICE_ROLE_KEY` doit rester exclusivement côté serveur.
- Configurer et tester les politiques RLS dans Supabase avant la mise en production.
- Configurer une intégration de paiement et sa vérification serveur avant d'activer automatiquement des billets payés.

## Paiements Mobile Money (RDC) — Malipo

L'intégration préparée utilise une seule API Malipo pour Vodacom M-Pesa, Airtel Money et Orange Money. La création de paiement est faite côté serveur, le webhook est signé et vérifié, puis le serveur relit la transaction auprès de Malipo avant d'activer les billets et leurs QR codes.

### Configuration requise

1. Créer un compte marchand Malipo et obtenir une clé sandbox depuis le tableau de bord : https://dashboard.malipo.dev/.
2. Exécuter `supabase/migrations/202612220001_malipo_mobile_money.sql` dans le SQL Editor Supabase.
3. Ajouter dans `.env.local` :
   - `MALIPO_API_URL=https://api.malipo.dev/v1`
   - `MALIPO_API_KEY=sk_test_...` (sandbox; ne jamais utiliser une clé secrète côté navigateur)
   - `MALIPO_WEBHOOK_SECRET=...` (secret de signature propre à l'endpoint webhook)
4. Dans le tableau de bord Malipo, enregistrer l'URL webhook publique : `https://VOTRE-DOMAINE/api/webhooks/malipo`.
5. Tester les trois opérateurs en sandbox, y compris les paiements échoués, refusés, expirés et les webhooks rejoués.
6. Pour la production, faire valider le compte marchand/KYB et la destination de reversement, puis remplacer la clé `sk_test_...` par `sk_live_...` et le secret webhook de production.

### Notes importantes

- Le montant envoyé à Malipo est exprimé en unité mineure (conversion x100), conformément à sa documentation; les prix enregistrés et affichés dans S2KPASS restent dans leur devise principale.
- Les billets ne sont jamais activés à partir du retour navigateur. Seul le webhook signé, suivi d'une vérification serveur du statut, du montant et de la devise, déclenche la fonction SQL atomique de création des billets.
- Les paiements par Mobile Money ne peuvent pas être confirmés manuellement depuis l'espace organisateur.
- Le paiement en production n'est pas actif tant que S2KPASS ne possède pas de compte marchand approuvé et les secrets valides. Aucun secret réel n'est inclus dans cette archive.
- Les ventes en espèces et les réservations existantes suivent leurs parcours séparés.

Documentation prestataire : https://docs.malipo.dev/.
