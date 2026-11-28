# @journ/bloom-solid

Bloom's design system for SolidJS 2. Styled components compose `@journ/nude-solid` primitives and add Bloom's tokens, variants, and motion. React `@journ/bloom` remains a separate package.

The catalog covers all 33 components in `nude-solid`, plus `Spinner` and `TouchTarget`. The package uses native form controls and native dialogs. It has no React dependency.

## Install

```sh
pnpm add @journ/bloom-solid solid-js@^2.0.4 @solidjs/web@^2.0.4
```

Import the precompiled stylesheet once. Your application does not need Tailwind to use this stylesheet.

```ts
import '@journ/bloom-solid/styles.css'
```

Compile JSX with a Solid 2 compiler. For Vite, use `@solidjs/vite-plugin`. Configure TypeScript with `"jsx": "preserve"` and `"jsxImportSource": "@solidjs/web"`.

## Compose components

```tsx
import { Button } from '@journ/bloom-solid/button'
import { Card } from '@journ/bloom-solid/card'

const Project = () => (
	<Card.Root tone='surface'>
		<Card.Header>
			<Card.Title>Project overview</Card.Title>
		</Card.Header>
		<Card.Content>Your next milestone is ready for review.</Card.Content>
		<Card.Footer>
			<Button tone='neutral'>Open project</Button>
			<Button tone='outline'>Share</Button>
		</Card.Footer>
	</Card.Root>
)
```

Every component has a subpath export. The package also exports its components from the root.

## State and providers

Behavior and state belong to `nude-solid`. Stateful compounds preserve its `Root`, `Provider`, and `useX` APIs. A provider can receive state from a signal, store, or application service.

```tsx
import { createSignal } from 'solid-js'
import { Tabs } from '@journ/bloom-solid/tabs'

const Settings = () => {
	const [value, select] = createSignal('profile')

	return (
		<Tabs.Provider
			state={{
				get value() {
					return value()
				},
			}}
			actions={{ select }}
			meta={{ id: 'settings', orientation: 'horizontal', activationMode: 'automatic', dir: 'ltr' }}
		>
			<Tabs.Frame>
				<Tabs.List aria-label='Settings'>
					<Tabs.Trigger value='profile'>Profile</Tabs.Trigger>
					<Tabs.Trigger value='security'>Security</Tabs.Trigger>
				</Tabs.List>
				<Tabs.Content value='profile'>Profile settings</Tabs.Content>
				<Tabs.Content value='security'>Security settings</Tabs.Content>
			</Tabs.Frame>
		</Tabs.Provider>
	)
}
```

`Root` renders no DOM for Accordion, Collapsible, Dialog, Tabs, and TagInput. Use their DOM parts to choose layout and semantics. `Tabs.Frame` supplies the vertical layout and 16px gap used by React Bloom. Props and classes remain reactive. Consumer handlers run first and can call `preventDefault()` to cancel internal behavior.

## Native controls

Checkbox and Switch roots render labels. Their `Control` parts render native inputs with decorative marks. Add the label text beside the control. Radio uses a fieldset, legend, labels, and radio inputs. Select renders a native select.

```tsx
import { Checkbox } from '@journ/bloom-solid/checkbox'
import { Switch } from '@journ/bloom-solid/switch'

const Preferences = () => (
	<form>
		<Checkbox.Root name='updates' value='yes' defaultChecked>
			<Checkbox.Control />
			Receive project updates
		</Checkbox.Root>
		<Switch.Root name='notifications'>
			<Switch.Control />
			Enable notifications
		</Switch.Root>
	</form>
)
```

Control refs point to the native input. Form submission, required validation, disabled state, and form reset behavior come from `nude-solid`. `Switch.Control` includes its track and thumb. `Checkbox.Control` includes its check mark.

`Dialog.Content` uses a native dialog and preserves browser focus containment, Escape dismissal, and focus restoration. Give every dialog a title. Its `tone` changes the surface color without changing behavior.

## Variants and customization

- Button: `tone` is `neutral`, `field`, `coral`, `yellow`, `ink`, `ghost`, or `outline`. `size` is `md` or `lg`.
- Card, Alert, Tile, Field.Frame, and Dialog.Content: `tone` is `surface`, `coral`, `yellow`, `indigo`, `mint`, or `sky`.
- Badge: `tone` is `neutral`, `coral`, `yellow`, `indigo`, `mint`, `sky`, or `ink`.
- Page.Root: `tone` is `canvas`, `ink`, `coral`, `yellow`, `indigo`, `mint`, or `sky`.
- ListRow: `tone` is `surface`, `soft`, or `outline`.
- Progress: `tone` is `neutral`, `coral`, `yellow`, `indigo`, `mint`, or `sky`.
- Text: `size` is `sm`, `md`, or `lg`. `tone` is `default` or `muted`.

Use Solid's `class`, `style`, and `ref` props. Classes accept strings, arrays, and condition objects. Later Tailwind utilities win when classes conflict. Structural parts preserve the typed `as` prop, including custom Solid components.

```tsx
<Card.Root as='article' tone='mint' class='project-card'>
	<Card.Title as='h1'>Project</Card.Title>
</Card.Root>
```

The stylesheet contains the package's utilities. Add custom rules in your CSS, or use your own Tailwind build for additional utilities.

## With your own Tailwind

Import the tokens and scan the package instead of importing `styles.css`:

```css
@import 'tailwindcss';
@import '@journ/bloom-solid/tokens.css';
@source '../node_modules/@journ/bloom-solid/dist';
```

Tokens use the `bloom-*` names. Without a class, the theme follows the operating system. Add `.light` or `.dark` to the document root to force a theme. The token entry includes motion utilities. Animations respect reduced motion.

[DESIGN.md](./DESIGN.md) describes the styling and composition rules.

## Ladle

Run `pnpm nx run @journ/playground:dev` and select **Bloom Solid / Components**. Each of the 33 components has a preview. Relevant previews expose tone, size, pending, disabled, invalid, orientation, and activation controls. **Bloom Solid / Style parity** renders matching React and Solid samples side by side for checking typography, spacing, colors, and states.

## Validation

```sh
pnpm nx run-many -t build typecheck test lint format:check test:package --projects=@journ/bloom-solid
```

The build emits declarations, JSX with a `solid` export condition, precompiled CSS, and tokens. The package check builds browser and SSR consumers, verifies CSS output, and checks hydration with working controls.
