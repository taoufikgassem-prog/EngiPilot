# EngiPilot OS — Workpackage & Validation Engineering

Application de démonstration pour présenter en entretien un rôle complet de Workpackage Manager et de Validation Engineering Lead. Deux workspaces vivent dans le même produit et partagent le même shell, la même recherche, le journal d’audit et la persistance locale.

## Ce qui est réellement interactif

- navigation interne unique, workspace Workpackage en français et Validation centralisé FR/EN, sans route de secours ;
- recherche globale `Ctrl/Cmd + K` sur projets, collaborateurs, livrables et Jira ;
- vues 360° projet et collaborateur avec données liées ;
- création et modification des projets, collaborateurs et livrables ;
- changement de statut des cartes du Kanban ;
- décisions d’approbation avec choix « Valider » ou « Corriger » ;
- indicateurs, graphes, scores et alertes recalculés depuis les données ;
- journal d’activité automatique pour chaque mutation ;
- sauvegarde locale immédiate et persistante après actualisation du navigateur ;
- réinitialisation contrôlée du scénario de démonstration.
- sélecteur réel entre **Workpackage Management** et **Validation Engineering** ;
- cockpit LIV Access & Protection avec 27 fonctions, 3 architectures, 24 baselines et plusieurs releases SW par baseline ;
- référentiel industriel déterministe de **3 043 exigences** et **6 604 Test Cases**, filtré et paginé ;
- Master Validation Plan multi-architectures avec 48 activités typées, plan vs actual, jalons, risques, conflits bancs et chemin critique ;
- Release Validation Plan BL5.02.03 avec Entry/Exit Gates interactives, critères d’acceptation, test packs, capacité, réservations et readiness board ;
- scénario courant cohérent : **840 TC planifiés, 711 exécutés, 664 PASS, 22 FAIL, 11 BLOCKED et 14 ERROR** ;
- Decision Center LIV : problème, faits, options, recommandation, rationale, risque accepté et audit persistant ;
- forecast explicable du 29 au 31 août selon débit, capacité, disponibilité HIL et retests ;
- Function 360°, risques V&V, retest loop, rapports générés et parcours recruteur en 10 étapes ;
- distinction stricte baseline produit / release SW / scope de validation ;
- chaîne Requirement → TC → HLK → LLK → Robot → pipeline → banc → exécution → défaut → retest ;
- campagne technique V2 détaillée conservée comme drill-down pour les exécutions, fingerprints, preuves et pipelines ;
- Automation Factory, BOD simulé, pipeline à 14 stages, Safe Mode et Recruiter Tour en 10 étapes ;
- rentabilité par collaborateur avec TJM client, coût/jour, FDT, revenu, coût et marge recalculés ;
- notes de frais déplacement, hébergement, repas ou autres, avec refacturation client et circuit de statut ;
- enveloppe client, facturé à date, reste à facturer et trajectoire jusqu’à fin d’année ;
- onboarding complet : identifiant, référence PC, badge, e-mail, Jira, SharePoint, VPN et mentor ;
- matrice de compétences par métier et plans de formation pilotables.
- master planning détaillé avec vues séparées projet, fournisseur, développement SW pièce et système, SIL, HIL, baselines, jalons et intégration messagerie ;
- dépendances entre activités, owners, dates, progression, statut, baseline et jalon modifiables ;
- calendrier des congés et formations avec code `ABS / FORM`, jours non facturables et impact CA calculé au TJM.

## Lancer localement

Prérequis : Node.js 20.9 ou supérieur.

```bash
npm install
npm run dev
```

Ouvrir ensuite `http://localhost:3000`.

## Vérifier avant dépôt

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Déployer manuellement sur Vercel

1. Créer un nouveau dépôt GitHub et y pousser le contenu du dossier.
2. Dans Vercel, choisir **Add New > Project** puis importer le dépôt.
3. Laisser Vercel détecter **Next.js** ; aucune variable d’environnement n’est obligatoire pour cette démo.
4. Cliquer sur **Deploy**.

La configuration Node et les en-têtes de sécurité sont déjà inclus dans `package.json`, `vercel.json` et `next.config.ts`.

## Limite assumée de la démo

La persistance est local-first (`localStorage`) afin que le projet soit autonome, gratuit à déployer et immédiatement démontrable en entretien. Les gros catalogues sont reconstruits depuis un seed déterministe et ne saturent pas le stockage navigateur. La version métier du jeu de données est `6` : une ancienne sauvegarde locale est automatiquement remplacée par le scénario V3. Pour un environnement multi-utilisateur, `application/useWorkspace.ts` est le point de remplacement naturel par une API et PostgreSQL/Supabase, avec authentification et contrôle d’accès.

Les noms de clients, fournisseurs, véhicules et personnes sont fictifs.
