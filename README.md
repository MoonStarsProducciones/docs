# Moonlight Station docs

Documentation for **Moonlight Station**, a [Space Station 14](https://github.com/space-wizards/space-station-14)
fork. Published at <https://docs.moonlight-station.com.br/>.

This site is a mirror of the parts of the [Space Wizards Development
Wiki](https://docs.spacestation14.com/) that Moonlight Station maintains itself, plus anything that only
makes sense for the fork. Upstream is still the reference for engine, tooling and general development
topics.

## Development

The project is a [Starlight](https://starlight.astro.build/) site built with [Astro](https://astro.build/).
Node 24 and pnpm are required; the pinned pnpm version lives in `packageManager`.

```sh
pnpm install
pnpm dev        # local dev server at http://localhost:4321
pnpm build      # static output in dist/
pnpm preview    # preview the production build
pnpm check      # astro check: types, content schema and internal links
pnpm lint       # eslint (includes prettier for code, css and mdx)
pnpm lint:fix   # apply the fixable lint/format changes
```

CI runs `lint`, `check` and `build` on every pull request.

## Writing docs

The docs content is written in Brazilian Portuguese (`pt-BR`) following standard language norms (ABNT) and
the Starlight UI is localized through the root `pt-BR` locale in `astro.config.mjs`. Code
identifiers, keywords and API names stay in English (for now).

Pages are Markdown or MDX files in `src/content/docs/`, and the route comes from the file path.

### MD Page Example

```md
---
title: Events
description: Always use entity system methods and by-ref struct events.
---

Body text. Do not add a `# Heading` — the title is rendered as the page heading.
```

New pages must also be added to the `sidebar` array in [`astro.config.mjs`](astro.config.mjs),
otherwise they are not reachable from the navigation. Code samples are written by hand rather than
run through Prettier, because several pages deliberately show malformed YAML or badly formatted C#.

## Deployment

Pushes to `main` run the workflow in `.github/workflows/deploy.yml`, which builds the site and
publishes it to GitHub Pages. The custom domain is configured in the repository's Pages settings, so
the tracked `CNAME` file at the repository root is managed by GitHub — do not move or edit it by
hand.

## Attribution

Conventions ported from the Space Wizards documentation repository
([space-wizards/docs](https://github.com/space-wizards/docs)) are licensed under the [Mozilla Public
License 2.0](https://www.mozilla.org/en-US/MPL/2.0/) and were originally written by Space Wizards
contributors.
