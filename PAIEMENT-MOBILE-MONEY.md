# Mise en service des paiements Mobile Money S2KPASS

## Prestataire retenu pour l'intégration

Malipo est le connecteur préparé pour la RDC. Sa documentation annonce une API unique pour Vodacom M-Pesa, Airtel Money et Orange Money, avec prise en charge des devises CDF et USD. Cette archive contient l'intégration technique, mais ne contient aucun compte marchand ni aucune clé réelle.

Documentation : https://docs.malipo.dev/
Tableau de bord : https://dashboard.malipo.dev/

## Étapes obligatoires avant tout paiement réel

1. Créer le compte marchand S2KPASS auprès de Malipo.
2. Obtenir une clé secrète sandbox `sk_test_...`.
3. Dans Supabase, ouvrir SQL Editor et exécuter le fichier `supabase/migrations/202612220001_malipo_mobile_money.sql`.
4. Copier `.env.example` vers `.env.local`, puis renseigner les variables Supabase et :
   - `MALIPO_API_URL=https://api.malipo.dev/v1`
   - `MALIPO_API_KEY=sk_test_...`
   - `MALIPO_WEBHOOK_SECRET=<secret fourni pour le webhook>`
5. Déployer S2KPASS sur une URL HTTPS publique.
6. Dans le tableau de bord Malipo, enregistrer `https://VOTRE-DOMAINE/api/webhooks/malipo` comme URL de webhook et copier le secret de signature correspondant dans `MALIPO_WEBHOOK_SECRET`.
7. Tester un paiement réussi et des paiements échoués/annulés pour chacun des trois réseaux. Vérifier également qu'un webhook rejoué ne crée pas de deuxième série de billets.
8. Faire approuver le dossier marchand et la destination de reversement. Malipo indique que le passage en production nécessite une vérification KYC/KYB et une approbation live.
9. Remplacer la clé sandbox par la clé `sk_live_...` et le secret webhook live dans les variables d'environnement de production.

## Sécurité mise en place

- Les clés secrètes restent côté serveur.
- Le navigateur ne peut pas déclarer un paiement réussi.
- Le webhook est contrôlé par HMAC-SHA256 sur le corps HTTP brut et son horodatage.
- Le serveur relit le paiement dans l'API Malipo et vérifie son identifiant, son montant et sa devise.
- La création des billets et le passage de la commande à `paid` sont réalisés dans une fonction SQL transactionnelle et idempotente.
- L'espace organisateur ne peut pas confirmer manuellement une commande Mobile Money.

## Ce qui n'est pas encore activé

- Aucun compte marchand Malipo n'a été créé au nom de S2KPASS.
- Aucune clé API ni aucun secret webhook réel ne sont fournis.
- Le passage en production et les paiements d'argent réel restent bloqués jusqu'à l'approbation du marchand et la configuration des secrets.
- Les remboursements automatiques et les reversements aux organisateurs ne sont pas inclus dans cette intégration initiale.
