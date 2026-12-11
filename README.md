# Pokko Shop

Le catalogue de Poks pour [Open-Pokko](https://github.com/open-pokko/open-pokko). Un Pok du Shop n'est que du texte (un nom, un aspect, des instructions, des missions suggérées) : pas de code, pas de clés, pas de connecteurs. Open-Pokko l'installe en **mode prudent**.

- `poks/<id>/pok.json` : la source lisible d'un Pok.
- `poks/<id>.pok` et `index.json` : générés par `node scripts/build.mjs` (le catalogue que lit Open-Pokko, avec l'empreinte de chaque fichier).
- `reviewed.json` : les Poks relus par l'équipe (badge « Relu »).

```
node scripts/build.mjs          # reconstruire
node scripts/build.mjs --check  # vérifier (lancé à chaque pull request)
```

Aucune dépendance : Node 22 suffit.

## Proposer un Pok

Voir [CONTRIBUTING.md](CONTRIBUTING.md).
