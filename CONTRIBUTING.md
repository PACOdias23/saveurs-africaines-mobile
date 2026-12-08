# Travailler a plusieurs

## Installation

```bash
npm ci
npm start
```

Ne partagez jamais `node_modules`, les fichiers `.env` ou des identifiants dans Git.

## Organisation du travail

1. Creez une issue GitHub par fonctionnalite, bug ou tache technique. Decrivez le resultat attendu et attribuez un responsable.
2. Avant de commencer, annoncez les fichiers ou fonctionnalites concernes. Evitez que deux personnes modifient les memes fichiers en parallele.
3. Partez de `master` a jour et creez une branche par issue :

   ```bash
   git switch master
   git pull
   git switch -c feature/12-recherche-recettes
   ```

   Utilisez `fix/`, `docs/` ou `chore/` au lieu de `feature/` selon le travail.
4. Faites des commits courts et lies a une seule tache. Poussez votre branche, puis ouvrez une pull request vers `master` en reliant l'issue (`Closes #12`).
5. Demandez a un autre membre de relire la pull request. Discutez des conflits avant de modifier les fichiers partages, puis fusionnez la PR une fois la revue terminee.
6. Supprimez la branche apres fusion et reprenez le travail depuis `master` a jour.

## Pour garder le travail parallele

- Decoupez les issues pour que chacune ait un responsable, un resultat verifiable et autant que possible des fichiers distincts.
- Signalez rapidement les changements d'interface ou de fichiers communs aux deux autres membres.
- N'integrez pas directement vos changements sur `master` et ne poussez pas de commit directement sur cette branche.
- Dans chaque PR, indiquez ce qui a change, comment le verifier et les points qui necessitent une attention particuliere.

## Reglages GitHub conseilles

Dans **Settings > Branches**, protegez `master` pour demander une pull request avant fusion et interdire les force-push. Activez une approbation si cette option est disponible pour votre depot. N'exigez pas de verification automatique tant qu'aucun workflow CI n'est configure.

Utilisez un tableau **GitHub Projects** partage avec les colonnes `A faire`, `En cours`, `A relire` et `Termine`. Chaque carte doit pointer vers une issue et avoir un responsable.
