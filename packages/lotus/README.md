# @journ/lotus

Styled UI library B. Same nude primitives as bloom under a different visual language, with its own precompiled, prefixed CSS. Web only.

Every component is the `@journ/nude` primitive of the same name plus a style layer. Behavior, state and accessibility come from nude; lotus adds classes, icons and enter animations. The API matches nude's, plus variant props such as `tone` and `size`.

## Install

```sh
pnpm add @journ/lotus react react-dom
```

## Usage

Import the stylesheet once, at the root of the app. It is precompiled, so the app does not need Tailwind.

```ts
import '@journ/lotus/styles.css'
```

```tsx
import { Button } from '@journ/lotus/button'
import { Dialog } from '@journ/lotus/dialog'

function Example() {
	return (
		<Dialog.Root>
			<Dialog.Trigger asChild>
				<Button tone='coral'>Delete</Button>
			</Dialog.Trigger>
			<Dialog.Content>
				<Dialog.Title>Delete file</Dialog.Title>
				<Dialog.Description>This cannot be undone.</Dialog.Description>
				<Dialog.Actions>
					<Dialog.Close asChild>
						<Button tone='ghost'>Cancel</Button>
					</Dialog.Close>
				</Dialog.Actions>
			</Dialog.Content>
		</Dialog.Root>
	)
}
```

Every component has its own entry (`@journ/lotus/button`, `@journ/lotus/dialog`, ...). `@journ/lotus` exports all of them.

### With your own Tailwind

Apps that already run Tailwind v4 can skip `styles.css`, import the tokens and scan the package instead. The class names are plain, unprefixed utilities and the tokens are named `journ-*`.

```css
@import 'tailwindcss';
@import '@journ/lotus/tokens.css';
@source '../node_modules/@journ/lotus/dist';
```

## Design system

[DESIGN.md](./DESIGN.md) describes the look: color and tones, themes, shape, typography, layout, motion, the component list, and the rules that `pnpm lint` enforces. Read it before adding or changing a component.
