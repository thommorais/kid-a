# @journ/lozenge

SVG sprite icons for React. A CLI builds one sprite from the icons you list, out of seven icon libraries and your own SVG files, and types the `Icon` component with their names.

## Set up

```sh
npx @journ/lozenge init
```

Or `pnpm dlx`, `bunx`, `deno run -A npm:@journ/lozenge`. The wizard asks which icon libraries you want and where the sprite and the types go, then:

- writes `lozenge.config.json` with a few starter icons per library,
- installs `@journ/lozenge`, `react` if the project lacks it, and the chosen libraries, with the project's own package manager (npm, pnpm, yarn, bun or deno, read from the lockfile),
- builds the sprite and the types.

It shows each install command and waits for a yes before running it. After that, `lozenge` rebuilds from the config.

| Config key     | Package                                 | Name prefix |
| -------------- | --------------------------------------- | ----------- |
| `lucide`       | `lucide-static`                         | `lucide:`   |
| `phosphor`     | `@phosphor-icons/core`                  | `ph:`       |
| `material`     | `@material-design-icons/svg`            | `material:` |
| `radix`        | `@iconify-json/radix-icons`             | `radix:`    |
| `heroicons`    | `heroicons`                             | `hero:`     |
| `tabler`       | `@tabler/icons`                         | `tabler:`   |
| `simple-icons` | `simple-icons`                          | `si:`       |
| `local`        | none, a directory of your own SVG files | `local:`    |

## Configure

`lozenge.config.json`, next to the app's `package.json`. Paths are relative to the config file.

```json
{
	"lucide": ["trash"],
	"phosphor": ["trash", "trash-bold"],
	"material": ["delete", "delete-outlined"],
	"radix": ["trash"],
	"heroicons": ["trash", "trash-solid"],
	"tabler": ["trash", "trash-filled"],
	"simple-icons": ["github"],
	"local": "src/icons",
	"sprite": "public/icons/sprite.svg",
	"types": "src/icons.gen.ts"
}
```

| Key            | Holds                                                                                                                                                                                                      |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lucide`       | [Lucide](https://lucide.dev/icons) names                                                                                                                                                                   |
| `phosphor`     | [Phosphor](https://phosphoricons.com) names. A `-bold`, `-duotone`, `-fill`, `-light` or `-thin` suffix picks the weight, none means regular                                                               |
| `material`     | [Material Icons](https://fonts.google.com/icons?icon.set=Material+Icons) names, kebab-case (`delete-forever`). An `-outlined`, `-round`, `-sharp` or `-two-tone` suffix picks the style, none means filled |
| `radix`        | [Radix Icons](https://www.radix-ui.com/icons) names, kebab-case (`hamburger-menu`, `cross-1`)                                                                                                              |
| `heroicons`    | [Heroicons](https://heroicons.com) names. A `-solid`, `-mini` (20px) or `-micro` (16px) suffix picks the variant, none means the 24px outline                                                              |
| `tabler`       | [Tabler](https://tabler.io/icons) names. A `-filled` suffix picks the filled variant, none means outline                                                                                                   |
| `simple-icons` | [Simple Icons](https://simpleicons.org) brand slugs, kebab-case (`github`, `hive-blockchain`)                                                                                                              |
| `local`        | A directory. Every `.svg` directly inside it is added under its file name, which must be kebab-case. Files are used as they are, so draw them with `currentColor` to take the text color                   |
| `sprite`       | Where the sprite is written. Must be served by the app                                                                                                                                                     |
| `types`        | Where the icon name types are written. Must be covered by the `tsconfig`                                                                                                                                   |

Every library key and `local` are optional. Any other key is an error.

## Generate

```sh
pnpm exec lozenge
```

Or `npx lozenge`, `bunx lozenge`. `--config <path>` points at a config file elsewhere. The run fails on a name its library does not have, and leaves both files untouched when nothing changed. Run it again after every change to the lists.

In a terminal, a library that the config lists but the project has not installed is offered for install, and a missing config offers the wizard. Outside one, in CI or a script, both fail with exit code 1 and nothing is installed.

## Usage

Render `IconSprites` once, near the root. It fetches the sprite and inlines it. `Icon` then references a symbol by name.

```tsx
import { Icon, IconSprites } from '@journ/lozenge'

function App() {
	return (
		<>
			<IconSprites src='/icons/sprite.svg' />
			<Icon name='lucide:trash' size={24} className='text-red-500' />
		</>
	)
}
```

| Export        | Props                                                                                        |
| ------------- | -------------------------------------------------------------------------------------------- |
| `Icon`        | `name` (`<prefix>:<name>`), `size` (default `16`), plus any `svg` prop. Always `aria-hidden` |
| `IconSprites` | `src`: the sprite URL                                                                        |
| `IconName`    | The union of the configured names. `string` until the generated file is in the build         |

The generated file types `name` by augmenting `Register`, so there is nothing to import or wire:

```ts
declare module '@journ/lozenge' {
	interface Register {
		iconName: 'lucide:trash' | 'ph:trash' | 'ph:trash-bold'
	}
}
```

Icons take the text color. Each keeps its library's own drawing: Lucide's stroke width, line caps and joins are fixed in the sprite, and Radix icons are drawn on a 15 by 15 grid.
