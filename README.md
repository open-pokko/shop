<p align="center">
  <img src="docs/banner.png" alt="Pokko Shop: Poks made by others, checked before they move in" width="100%">
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MITNC--1.0-18181c?style=flat-square&labelColor=35353b" alt="MITNC-1.0 license"></a>
  <img src="https://img.shields.io/badge/Node-22-18181c?style=flat-square&labelColor=35353b" alt="Node 22">
  <img src="https://img.shields.io/badge/dependencies-none-18181c?style=flat-square&labelColor=35353b" alt="No dependencies">
  <img src="https://img.shields.io/badge/status-early-18181c?style=flat-square&labelColor=35353b" alt="Early stage">
</p>

<p align="center">
  <a href="#whats-inside">What's inside</a> ·
  <a href="#why-its-safe">Why it's safe</a> ·
  <a href="#add-your-pok">Add your Pok</a> ·
  <a href="#your-own-shop">Your own Shop</a>
</p>

---

The catalogue behind the **Shop** tab of [Open-Pokko](https://github.com/open-pokko/open-pokko): Poks made by the community, ready to install in one click.

A Pok from the Shop is **only text**: a name, a look, instructions and a few suggested missions. No code, no keys, no connectors. Open-Pokko installs it in *careful mode*.

## What's inside

Each one exists in French and in English, and you get the one in your language.

| Pok | Does |
|---|---|
| **Sunny** (Matinal) | sums up your day every morning: appointments, then mail that waits for an answer |
| **Scout** (Veilleur) | follows open-source AI news and tells you the three that matter each evening |
| **Coach** | a patient study coach: quizzes you, corrects kindly, brings back what you missed |
| **Scribe** | turns messy meeting notes into decisions, actions and open questions |
| **Chef** | plans the week's meals on Sundays, with the shopping list |
| **Skeptic** (Avocat) | finds the flaw in your idea before someone else does |

## Why it's safe

Open-Pokko checks every Pok before it moves in:

1. **Fingerprint.** The file must match the sha256 in `index.json`, and the catalogue cannot point to another site.
2. **Text only.** Even if a file asks for a browser, your computer, memories or messages, none of it is kept.
3. **Scan.** Hidden characters, « ignore your instructions », asking for passwords or keys, code in disguise: refused, and you see why. Links, money, deleting and sending messages are allowed but flagged.
4. **Preview.** You read its instructions first. Missions only start if you tick them.
5. **Careful mode.** No connectors, no Internet, no other Poks, until you say you trust it.
6. **Reviewed.** The *Reviewed* badge means a human on the team read it.

The scan catches the classic traps, not everything. That is why careful mode exists.

## Layout

```
poks/<id>/pok.json    the readable source of a Pok
poks/<id>.pok         generated: what Open-Pokko downloads (<id>.en.pok in English)
index.json            generated: the catalogue, with each file's fingerprint
reviewed.json         the Poks a human has read
scripts/              build and scan (Node, no dependencies)
```

```sh
node scripts/build.mjs           # rebuild the generated files
node scripts/build.mjs --check   # what every pull request runs
```

## Add your Pok

Open a pull request. The steps are in [CONTRIBUTING.md](CONTRIBUTING.md).

## Your own Shop

Open-Pokko reads the catalogue at `POKKO_SHOP_URL` (an `index.json`). Fork this repository, add your Poks and point your instance at it: handy for a team or a school. The address must serve the files from the same site as the index.

[MITNC-1.0](LICENSE): MIT-style terms for everyone except Anthropic, PBC. It is source-available, not an OSI-approved open source license. Third-party code keeps its own license, and versions published before this change stay under MIT.
