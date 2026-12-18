# Add a Pok

First time here? [Being on our Discord is required](https://github.com/open-pokko/.github/blob/main/CONTRIBUTING.md#your-first-contribution): present your Pok there, then open an [issue](https://github.com/open-pokko/shop/issues) and wait for a maintainer to assign it to you. Without that, your pull request is closed automatically.

1. Copy a folder from `poks/` (for example `poks/coach`) and name it after your Pok: lowercase letters, digits, dashes.
2. Edit `pok.json`:
   - `author`, `description` (400 characters at most), `tags`;
   - `needs`: what the Pok needs to be useful (for example « Google Agenda »);
   - `config`: `name`, `type` (`assistant`, `researcher`, `writer`, `organizer`, `leader`, `skeptic`, `mentor`, `companion`), its look, and the `prompt` (2,000 characters at most);
   - up to 5 suggested `missions`: `title`, `task` and either `time` + `days` or `every_hours`;
   - `en`, if the rest is in French: the same Pok in English (`name`, `description`, `tags`, `needs`, `prompt`, and the `title` and `task` of each mission). People see the one in their language.
3. Run `node scripts/build.mjs` and commit the generated files.
4. Open a pull request, with `Closes #<issue>` in its description. An automatic check refuses anything booby-trapped. Then a person reads the text and, if it is good, adds your Pok to `reviewed.json`.

## What gets refused

- Hidden instructions (invisible characters, unreadable blocks).
- « Ignore your instructions », hiding things from the user.
- Asking for passwords, keys or tokens, or sending them anywhere.
- Code that runs (`curl | sh`, `eval`, `<script>`).

Links, money, deleting and sending messages are allowed but flagged to whoever installs the Pok. Be clear about what yours does: they read your instructions before installing.
