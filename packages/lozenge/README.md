# @journ/lozenge

SVG sprite icons for React. A CLI builds one sprite from the Lucide icons you list, and types the `Icon` component with their names.

## Install

```sh
pnpm add @journ/lozenge react
```

## Configure

`lozenge.config.json`, next to the app's `package.json`. Paths are relative to the config file.

```json
{
	"lucide": ["power", "share", "trash"],
	"sprite": "public/icons/sprite.svg",
	"types": "src/icons.gen.ts"
}
```

| Key      | Holds                                                                    |
| -------- | ------------------------------------------------------------------------ |
| `lucide` | [Lucide](https://lucide.dev/icons) icon names, kebab-case                |
| `sprite` | Where the sprite is written. Must be served by the app                   |
| `types`  | Where the icon name types are written. Must be covered by the `tsconfig` |

## Generate

```sh
pnpm exec lozenge
```

Or `npx @journ/lozenge`. `--config <path>` points at a config file elsewhere. The run fails on an icon name Lucide does not have, and leaves both files untouched when nothing changed. Run it again after every change to the list.

## Usage

Render `IconSprites` once, near the root. It fetches the sprite and inlines it. `Icon` then references a symbol by name.

```tsx
import { Icon, IconSprites } from '@journ/lozenge'

function App() {
	return (
		<>
			<IconSprites src='/icons/sprite.svg' />
			<Icon name='trash' size={24} className='text-red-500' />
		</>
	)
}
```

| Export        | Props                                                                                |
| ------------- | ------------------------------------------------------------------------------------ |
| `Icon`        | `name`, `size` (default `16`), plus any `svg` prop. Always `aria-hidden`             |
| `IconSprites` | `src`: the sprite URL                                                                |
| `IconName`    | The union of the configured names. `string` until the generated file is in the build |

The generated file types `name` by augmenting `Register`, so there is nothing to import or wire:

```ts
declare module '@journ/lozenge' {
	interface Register {
		iconName: 'power' | 'share' | 'trash'
	}
}
```

Icons take the text color (`stroke='currentColor'`). Stroke width, line caps and joins are fixed in the sprite at Lucide's defaults.
