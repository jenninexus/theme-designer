# Getting started — theme-designer

Clone this repo, edit the example tokens, copy the `:root` block into *your* project. There is no build step and no secrets.

The **repo root is the starter**. Keep project assets and configuration in the checkout that ships them.

## Open the demo

```bash
npx --yes http-server -p 5191 -c-1 -o /preview.html .
```

You can also open preview.html directly. Compare the cards, download a JSON file, and edit its light and dark tokens. **Your tokens** at the bottom shows `tokens/brand-tokens.css`.

## Author, then copy

1. Edit `tokens/brand-tokens.css`. Start with `--brand-accent`.
2. Optional: mirror metadata in `palettes/example-palettes.json` and `profiles/default.json`.
3. Check the colors: `node scripts/check-contrast.mjs`. Add a file name to check a downloaded JSON or another CSS file.
4. Copy the files into your app: `node scripts/copy-to-project.mjs ../my-site/css`. You can also paste the blocks by hand (dashboard `themes/your-theme.css`, host tokens, etc.).
5. Alias dashboard chrome: `--dash-accent: var(--brand-accent);`
6. Icons: choose a library from the [icon guide](../icons/README.md).
7. Law: [`PROTOCOL.md`](PROTOCOL.md) (copy-on-update).

Use `data-theme="light"` on `<html>` for light mode. Leave it off for dark.

### Keep a copy current

```bash
node scripts/copy-to-project.mjs ../my-site/css --check
```

This changes nothing. It says whether each copy is up to date, out of date, or edited in your project. Run the same command without `--check` to update. Copies you edited are kept unless you add `--force`.

### Accessibility starter

`tokens/accessibility.css` gives buttons and form fields a 44px minimum size, shows a clear outline for keyboard users, and turns off motion for people who ask their device to. The outline uses your `--primary` color.

Dashboard paste example:

```css
/* In dashboard/themes/my-brand.css — after copying tokens/brand-tokens.css :root */
:root {
  --brand-accent: #your-hex;
  --dash-accent: var(--brand-accent);
}
```

## Folder map

```
theme-designer/                  ← public product = helper + this starter
├── preview.html                 ← local demo (tokens + default profile + icons)
├── tokens/brand-tokens.css      ← start here: light and dark colors
├── tokens/accessibility.css     ← tap size, keyboard focus, reduced motion
├── scripts/check-contrast.mjs   ← are the colors readable?
├── scripts/copy-to-project.mjs  ← copy, and check for outdated copies
├── palettes/example-palettes.json
├── profiles/default.json
├── icons/                       ← recommended icon libraries
└── docs/                        ← PROTOCOL · this file · ROADMAP · DISCORD-EMBED
```

## What this repo is for

- **Brand-kit lab** — edit until the colors feel like *your* product.
- **Dashboard theme designer** — copy `:root` into [dashboard](https://github.com/jenninexus/dashboard) `themes/*.css`.
- **Inspiration, not a dependency** — study the pattern; copy-on-update when you promote. Keep runtime styles in the consuming project.

Name collisions matter: dashboard `plasma-green` (`#00e879`) ≠ Synagraphic Plasma Drift (`#e050a0`). Document your ids.

When a palette is ready for production, add it to the design system that owns the consuming project's tokens.

## Related

- [`PROTOCOL.md`](PROTOCOL.md) — copy-on-update contract + stack table + icon sets
- [`PRODUCT.md`](PRODUCT.md) — clone promise + store placement (seed-family until mini-devlog)
- [`ROADMAP.md`](ROADMAP.md) — phases (maintainers)
- [`DISCORD-EMBED.md`](DISCORD-EMBED.md) — optional embed-bar hex copy
- [`icons/README.md`](../icons/README.md) — recommended icon libraries
