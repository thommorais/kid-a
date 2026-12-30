# kid-a

Journ's frontend monorepo. Every package is published to npm under `@journ`. Go backend utilities live in the sibling repo `amnesiac`.

## Packages

| Folder                        | npm name                    | Purpose                                                                      | Platforms         |
| ----------------------------- | --------------------------- | ---------------------------------------------------------------------------- | ----------------- |
| `packages/fitter-happier`     | `@journ/fitter-happier`     | Pure function utilities. No React, no DOM, zero dependencies.                | web, React Native |
| `packages/fitter-happier-dom` | `@journ/fitter-happier-dom` | Utilities that need a DOM. Zero dependencies.                                | web               |
| `packages/lift`               | `@journ/lift`               | React hooks with no DOM access.                                              | web, React Native |
| `packages/lift-dom`           | `@journ/lift-dom`           | React hooks that read window, document or navigator.                         | web               |
| `packages/lift-solid`         | `@journ/lift-solid`         | State and timing primitives for SolidJS 2.                                   | web, server       |
| `packages/lift-dom-solid`     | `@journ/lift-dom-solid`     | Browser and DOM primitives for SolidJS 2.                                    | web               |
| `packages/nude`               | `@journ/nude`               | Unstyled, accessible UI primitives.                                          | web               |
| `packages/nude-solid`         | `@journ/nude-solid`         | Composable, unstyled UI primitives for SolidJS 2.                            | web               |
| `packages/lozenge`            | `@journ/lozenge`            | SVG sprite icons: a CLI that builds the sprite, plus `Icon`.                 | web               |
| `packages/bloom`              | `@journ/bloom`              | Styled UI library A. Wraps nude with a Tailwind style layer.                 | web               |
| `packages/bloom-solid`        | `@journ/bloom-solid`        | Bloom design system for SolidJS 2, built on nude-solid.                      | web               |
| `packages/lotus`              | `@journ/lotus`              | Styled UI library B. Same approach, its own visual language.                 | web               |
| `packages/lotus-solid`        | `@journ/lotus-solid`        | Lotus design system for SolidJS 2, built on nude-solid.                      | web               |
| `packages/ok-computer-solid`  | `@journ/ok-computer-solid`  | Unstyled SolidJS 2 chat and agent parts, plus AI SDK helpers.                | web               |
| `packages/pb`                 | `@journ/pb`                 | PocketBase live lists, records and presence. No React, no DOM.               | web, React Native |
| `packages/pb-react`           | `@journ/pb-react`           | React hooks for pb, plus a browser page visibility source.                   | web, React Native |
| `packages/pb-solid`           | `@journ/pb-solid`           | SolidJS 2 primitives for pb, plus a browser page visibility source.          | web               |
| `packages/reckoner`           | `@journ/reckoner`           | WebGPU and WebGL2 shader art for React.                                      | web               |
| `packages/reckoner-core`      | `@journ/reckoner-core`      | Shared shaders and canvas playback for Reckoner.                             | web               |
| `packages/reckoner-solid`     | `@journ/reckoner-solid`     | WebGPU and WebGL2 shader art for SolidJS 2.                                  | web               |
| `apps/playground`             | private                     | Ladle previews for React and Solid UI packages, including ok-computer-solid. | web               |

Web means PWAs and Wails webviews.

## Dependency graph

```
fitter-happier  <-  lift  <-  lift-dom
fitter-happier-dom  <-  lift-dom
fitter-happier  <-  lift-solid  <-  lift-dom-solid
fitter-happier-dom  <-  lift-dom-solid
fitter-happier  <-  pb  <-  pb-react
fitter-happier  <-  pb  <-  pb-solid
fitter-happier  <-  reckoner-core  <-  reckoner, reckoner-solid  <-  playground
nude-solid  <-  ok-computer-solid  <-  bloom-solid, playground
fitter-happier-dom  <-  pb-react, pb-solid
lift  <-  nude  <-  bloom  <-  playground
                                    <-  lotus  <-
```

reckoner uses lift and reckoner-solid uses lift-solid for reduced motion. nude also uses fitter-happier directly, and bloom and lotus use lift. lozenge depends on no other package here; the playground uses it.

| Tag                | Project                                                                   | May depend on                      |
| ------------------ | ------------------------------------------------------------------------- | ---------------------------------- |
| `scope:utils`      | fitter-happier, fitter-happier-dom                                        | nothing                            |
| `scope:data`       | pb                                                                        | utils                              |
| `scope:hooks`      | lift, lift-dom, lift-solid, lift-dom-solid, pb-react, pb-solid            | hooks, data, utils                 |
| `scope:primitives` | nude, lozenge, ok-computer-solid, reckoner, reckoner-core, reckoner-solid | primitives, hooks, data, utils     |
| `scope:ui`         | bloom, lotus                                                              | primitives, hooks, data, utils     |
| `scope:app`        | playground                                                                | ui, primitives, hooks, data, utils |

`pnpm check-boundaries` (`tools/check-boundaries.ts`) reads the Nx project graph and fails when:

- a project depends on a scope it is not allowed to (so bloom and lotus can never import each other, and nude can never import them),
- `fitter-happier` declares any dependency or imports React,
- `react`, `react-dom` or `react-native` is a `dependency` of a published package instead of a `peerDependency`,
- an internal dependency is not `workspace:*`.

## Setup

Requires Node 24 (`.nvmrc`), pnpm 11 and [Cocogitto](https://docs.cocogitto.io/) (`cog`) for the commit-msg hook.

```sh
pnpm install
```

## Scripts

| Script                  | What it does                                                                     |
| ----------------------- | -------------------------------------------------------------------------------- |
| `pnpm build`            | tsdown build of every package (ESM + `.d.ts`)                                    |
| `pnpm test`             | Vitest                                                                           |
| `pnpm lint`             | oxlint                                                                           |
| `pnpm format`           | oxfmt, write                                                                     |
| `pnpm format:check`     | oxfmt, check only                                                                |
| `pnpm typecheck`        | `tsc -b` per project                                                             |
| `pnpm check-boundaries` | dependency rules above                                                           |
| `pnpm check-design`     | lotus and bloom design rules (`DESIGN.md` in each); also runs inside `pnpm lint` |
| `pnpm playground`       | Ladle dev server                                                                 |
| `pnpm graph`            | Nx project graph                                                                 |

Inside the workspace, packages resolve each other's `src` through the `@journ/source` export condition, so tests, typecheck and the playground need no build first.

## Commits

Conventional commits, verified by `cog verify` in the commit-msg hook (Lefthook). The pre-commit hook runs oxfmt and oxlint on staged files.

## Releasing

`nx release` with conventional commits, independent versions per package and a `CHANGELOG.md` per package.

Run the Release workflow manually from the Actions tab. Pushes to `main` only run CI. The release workflow writes changelogs, tags each package (`@journ/<name>@<version>`), pushes the changes, creates GitHub releases and publishes to npm.

- Select `dry-run` to preview. Use `first-release` for the first workspace publish.
- Set `projects` to release specific packages (`@journ/lozenge,@journ/bloom`). Leave it empty to release every package with changes.
- Set `version` to override the commit-derived version or bump (`0.1.0`, `minor`) for every selected package.
- A package with no release tag yet starts from the version in its `package.json` (`fallbackCurrentVersionResolver` in `nx.json`), and its first changelog covers its whole history (`automaticFromRef`). No `first-release` run is needed for it.
- Local preview: `pnpm nx release --dry-run`.

The workflow uses `NPM_TOKEN` to publish and `RELEASE_DEPLOY_KEY` to push commits and tags. It uses the built-in `GITHUB_TOKEN` to create GitHub releases.
