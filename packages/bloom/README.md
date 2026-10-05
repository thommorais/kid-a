# @journ/bloom

Styled UI library A. Wraps nude primitives with a Tailwind style layer and ships precompiled, prefixed CSS. Sibling of lotus, web only.

Every component is the `@journ/nude` primitive of the same name plus a style layer. Behavior, state and accessibility come from nude; bloom adds classes, icons and enter animations. The API matches nude's, plus variant props such as `tone` and `size`.

## Install

```sh
pnpm add @journ/bloom react react-dom
```

## Usage

Import the stylesheet once, at the root of the app. It is precompiled, so the app does not need Tailwind.

```ts
import '@journ/bloom/styles.css'
```

```tsx
import { Button } from '@journ/bloom/button'
import { Dialog } from '@journ/bloom/dialog'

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

Every component has its own entry (`@journ/bloom/button`, `@journ/bloom/dialog`, ...). `@journ/bloom` exports all of them.

### With your own Tailwind

Apps that already run Tailwind v4 can skip `styles.css`, import the tokens and scan the package instead. The class names are plain, unprefixed utilities and the tokens are named `bloom-*`.

```css
@import 'tailwindcss';
@import '@journ/bloom/tokens.css';
@source '../node_modules/@journ/bloom/dist';
```

## Design system

[DESIGN.md](./DESIGN.md) describes the look: color and tones, themes, shape, typography, layout, motion, the component list, and the rules that `pnpm lint` enforces. Read it before adding or changing a component.
