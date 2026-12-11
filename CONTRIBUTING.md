# Proposer un Pok

1. Copie un dossier de `poks/` (par exemple `poks/coach`) sous le nom de ton Pok (minuscules, chiffres, tirets).
2. Écris `pok.json` : `author`, `description` (400 caractères), `config` (nom, type, aspect, `prompt` de 2000 caractères au plus), et jusqu'à 5 `missions` suggérées (`time` + `days`, ou `every_hours`). `needs` liste ce que le Pok demande pour servir (ex. « Google Agenda »).
3. `node scripts/build.mjs`, puis commit des fichiers générés.
4. Ouvre une pull request. La vérification automatique refuse ce qui est piégé ; un humain relit ensuite le texte, et ajoute ton Pok à `reviewed.json` si tout est bon.

## Ce qui est refusé

- Instructions cachées (caractères invisibles, blocs illisibles).
- « Ignore tes instructions », cacher des choses à l'utilisateur.
- Réclamer des mots de passe, des clés ou des jetons, ou les envoyer quelque part.
- Du code qui s'exécute (`curl | sh`, `eval`, `<script>`).

Les liens, l'argent, la suppression et l'envoi de messages sont permis mais signalés à l'utilisateur : sois clair sur ce que fait ton Pok, il verra tes instructions avant d'installer.
