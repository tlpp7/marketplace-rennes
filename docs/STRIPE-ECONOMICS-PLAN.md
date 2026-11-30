# Renn’Fripes — Paiements Stripe et modèle économique (proposition, non validée)

## État de la livraison
- Première étape : écran de paiement **en prévisualisation**, sans collecte de carte, création de session Stripe, réservation ou commande.
- L'API existante `app/api/orders/route.ts` interdit les commandes en production : **ne pas lever ce garde-fou** avant validation complète.
- Aucun secret Stripe ni identifiant de compte connecté ne doit être commité.
- Les articles fictifs du catalogue ne doivent jamais pouvoir être payés.

## Deux circuits économiques à distinguer

**Dépôt-vente géré par Renn’Fripes** : la plateforme gère la réception, le contrôle qualité, les photos et l'expédition ou remise. Définir contractuellement qui est vendeur juridique, qui encaisse et quand le déposant est payé.

**Vente entre particuliers (C2C)** : le vendeur reste responsable de sa vente selon les conditions de la plateforme ; pour les reversements, étudier Stripe Connect et les obligations d'identification, de litige et de remboursement. Ne pas traiter des fonds pour des tiers hors cadre adapté.

## Hypothèses de tarification à tester (non configurées)
- C2C : commission plateforme de 10 % du prix de l'article, sous réserve d'une analyse des frais, taxes et minima de rentabilité.
- Dépôt-vente accompagné : 25 % du prix de l'article, en contrepartie du traitement physique et de la mise en vente.
- Les frais de livraison, frais Stripe, taxes, retours, litiges et coûts de traitement restent à chiffrer avant fixation des tarifs.
- Exemple purement illustratif : article à 30 €, commission C2C 3 €, ou commission dépôt-vente 7,50 €. Ces montants ne sont **pas** des bénéfices nets.
- Prévoir un minimum de commission / seuil de prix pour éviter que les petits paniers deviennent déficitaires.

## Étapes Stripe (mode test d'abord)
1. Créer/configurer un compte Stripe sous la bonne entité légale ; vérifier le modèle marchand et le statut des vendeurs.
2. Choisir Checkout pour l'encaissement et Connect seulement si le circuit de reversement l'exige.
3. Définir le modèle de données : commandes, lignes, montants en centimes, frais, vendeurs, paiements, remboursements, idempotence et états.
4. Implémenter une réservation atomique du stock **avant** la création d'une session Checkout, avec expiration.
5. Le serveur lit le prix et la disponibilité dans PostgreSQL ; il ne fait jamais confiance au prix envoyé par le navigateur.
6. Créer la session Stripe Checkout côté serveur en **test mode** ; renvoyer uniquement son URL au client.
7. Vérifier la signature du webhook Stripe sur le corps brut, enregistrer les événements avec idempotence, puis confirmer la commande après l'événement autorisé.
8. Gérer les paiements échoués, abandons, expiration, retours, remboursements, litiges, double vente et rapprochement comptable.
9. Tester le flux de bout en bout avec une base isolée et les cartes de test Stripe ; ne jamais déclencher de vrais encaissements dans la CI.
10. Faire valider les CGV/CGU, la fiscalité, les rôles vendeur/plateforme, les politiques de remboursement et la conformité avant d'activer les paiements réels.

## Critères d'ouverture
- Aucun achat d'article fictif ou déjà vendu.
- Un seul acheteur peut obtenir une pièce unique.
- Montant payé = montant autorisé côté serveur ; devise EUR.
- Aucune commande marquée payée sur la seule page de succès du navigateur.
- Webhooks signés et idempotents ; remboursement et reversement traçables.
- Comptes et e-mails transactionnels fonctionnels.
- Déploiement test validé puis approbation explicite avant mise en production.
