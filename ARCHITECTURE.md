# Architecture et lecture métier

## Principe

La plateforme n’est pas une collection de tableaux indépendants. Chaque objet utilise des identifiants de relation : un collaborateur appartient à un projet, un livrable possède un owner et un jalon, un Jira est lié au projet et à son owner, un risque expose la même chaîne. Les scores du cockpit sont donc dérivés de ces relations.

```text
Portfolio
└── Projet / véhicule
    ├── Workpackage → Périmètre → ECU → Fonction
    ├── Collaborateurs → allocation → activité → compétences
    ├── Livrables → owner → échéance → preuve → Jira
    ├── Jalons → planning → maturité
    ├── Risques → mitigation → responsable
    └── Budget → actual → forecast → variance
```

Les flux transverses ajoutent deux chaînes complètes :

```text
Collaborateur → FDT → TJM client / coût interne → frais → revenu / coût / marge
Client → enveloppe EOY → facturé YTD → reste à facturer → forecast → trajectoire
Collaborateur → identité / PC / badge / outils → compétences → gaps → formation
Projet → fournisseur → SW pièce / SW système → messagerie → SIL / HIL → baseline → jalon
Collaborateur → congé / formation → code non facturable → jours × TJM → impact CA
```

## Couches

- `domain/model.ts` : contrats métier typés.
- `domain/seed.ts` : scénario réaliste et fictif de démonstration.
- `application/metrics.ts` : calculs du cockpit et lecture des dépendances.
- `application/useWorkspace.ts` : commandes, persistance et journal d’audit.
- `components/ControlTower.tsx` : expérience utilisateur et workflows.
- `app/globals.css` : design system responsive de la tour de contrôle.

## Décisions de conception à expliquer en entretien

1. **Un seul état métier partagé.** Une décision ou un changement de statut met à jour toutes les vues concernées.
2. **Indicateurs dérivés.** Les KPI ne sont pas des nombres décoratifs : ils sont recalculés à partir des objets liés.
3. **Audit automatique.** Les fonctions de mutation écrivent elles-mêmes dans le journal, ce qui évite de dépendre de l’interface.
4. **Local-first pour la démonstration.** Le produit fonctionne sans compte, sans backend payant et sans réseau après chargement.
5. **Chemin de production clair.** Le hook d’application peut devenir un client API sans réécrire les composants métier.

## Évolution production recommandée

- PostgreSQL avec clés étrangères reprenant les types du domaine ;
- authentification SSO et rôles Manager / Lead / Contributeur / Lecture ;
- API transactionnelle et journal immuable côté serveur ;
- connecteurs Jira, SharePoint et saisie des temps ;
- notifications et rappels asynchrones ;
- tests end-to-end et observabilité.
