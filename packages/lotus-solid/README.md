# @journ/lotus-solid

Lotus's design system for SolidJS 2. Styled components compose `@journ/nude-solid` primitives and add Lotus's tokens, variants, and motion. React `@journ/lotus` remains a separate package.

The catalog covers all 40 components in `nude-solid`, plus `Spinner` and `TouchTarget`. The package uses native form controls and native dialogs. It has no React dependency.

## Install

```sh
pnpm add @journ/lotus-solid solid-js@^2.0.4 @solidjs/web@^2.0.4
```

Import the precompiled stylesheet once. Your application does not need Tailwind to use this stylesheet.

```ts
import '@journ/lotus-solid/styles.css'
```

Compile JSX with a Solid 2 compiler. For Vite, use `@solidjs/vite-plugin`. Configure TypeScript with `"jsx": "preserve"` and `"jsxImportSource": "@solidjs/web"`.

## Compose components

```tsx
import { Button } from '@journ/lotus-solid/button'
import { Card } from '@journ/lotus-solid/card'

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

## Tree shaking

Published components support static access such as `<Card.Root>` and `<Card.Title>` through both root and subpath imports. Treat each group as a read-only module namespace. Spreading a group or looking up parts with a runtime key can retain every part.

JavaScript tree shaking leaves the precompiled `styles.css` intact. Import it once if your app uses the full stylesheet.

## State and providers

Behavior and state belong to `nude-solid`. Stateful compounds preserve its `Root`, `Provider`, and `useX` APIs. A provider can receive state from a signal, store, or application service.

```tsx
import { createSignal } from 'solid-js'
import { Tabs } from '@journ/lotus-solid/tabs'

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

`Root` renders no DOM for Accordion, Collapsible, Dialog, Tabs, and TagInput. Use their DOM parts to choose layout and semantics. `Tabs.Frame` supplies the vertical layout and 16px gap used by React Lotus. Props and classes remain reactive. Consumer handlers run first and can call `preventDefault()` to cancel internal behavior.

## Native controls

Checkbox and Switch roots render labels. Their `Control` parts render native inputs with decorative marks. Add the label text beside the control. Radio uses a fieldset, legend, labels, and radio inputs. Select renders a native select.

```tsx
import { Checkbox } from '@journ/lotus-solid/checkbox'
import { Switch } from '@journ/lotus-solid/switch'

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
- Card, Alert, Tile, Field.Frame, and Dialog.Content: `tone` is `surface`, `coral`, `yellow`, `indigo`, `mint`, or `sky`. Colored tones are solid fills with `journ-ink` text.
- Card.Icon: `tone` is `coral`, `yellow`, `indigo`, `mint`, or `sky`. The default is `yellow`.
- Badge: `tone` is `neutral`, `coral`, `yellow`, `indigo`, `mint`, `sky`, or `ink`.
- Page.Root: `tone` is `canvas`, `ink`, `coral`, `yellow`, `indigo`, `mint`, or `sky`.
- ListRow: `tone` is `surface`, `soft`, or `outline`.
- Progress: `tone` is `neutral`, `coral`, `yellow`, `indigo`, `mint`, or `sky`. The default is `coral`.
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
@import '@journ/lotus-solid/tokens.css';
@source '../node_modules/@journ/lotus-solid/dist';
```

Tokens use the `journ-*` names. Without a class, the theme follows the operating system. Add `.light` or `.dark` to the document root to force a theme. The token entry includes motion utilities. Animations respect reduced motion.

[DESIGN.md](./DESIGN.md) describes the styling and composition rules.

## Ladle

Run `pnpm nx run @journ/playground:dev` and select **Lotus Solid / Components**. Each of the 40 components has a preview. Relevant previews expose tone, size, pending, disabled, invalid, orientation, and activation controls. **Lotus Solid / Style parity / Default** compares the full catalog. **Style parity / Midday** focuses on the seven Midday compositions. Both views use matching React and Solid samples, with shared chart data, form errors, submit states, dropdown options, pricing, scenarios, and phone content.

## Validation

```sh
pnpm nx run-many -t build typecheck test lint format:check test:package --projects=@journ/lotus-solid
```

The build emits declarations, JSX with a `solid` export condition, precompiled CSS, and tokens. The package check builds browser and SSR consumers, verifies CSS output, and checks hydration with working controls.

## Midday compositions

The seven Midday compositions are available from the root and their named subpaths.

| Entry               | Solid API                                                                                                                                                                                                                                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `chart`             | Native SVG bar, line, area, composed, and pie charts. `Root` supplies config and tooltip state. `Container` measures the available size. `Provider` and `useChart` support external state.                                                                                                                |
| `form`              | `Root`, `Provider`, `Frame`, `Field`, `FieldProvider`, `Item`, `Label`, `Control`, `Description`, and `Error`. `createForm` manages string values, validation, touched fields, submission, and reset. `useForm` reads the form context. `useFormField` reads a field adapter.                             |
| `submit-button`     | `Root` accepts `idle`, `pending`, or `complete`. Pass `announce` with text for each status so screen readers hear the change. Compose `Frame`, conditional `Status`, and `Label`. `Provider` and `useSubmitButton` expose external state. Pending submissions block presses while keeping keyboard focus. |
| `combobox-dropdown` | `Root`, `Provider`, `Trigger`, native popover `Content`, `Frame`, `Input`, `List`, `Group`, `Item`, `Create`, `Value`, and `Empty`. Supports search, arrow keys, Home, End, Enter, Escape, disabled options, and category creation.                                                                       |
| `plan-cards`        | Structural pricing parts with `Features` as a list. Compose the DOM-free `Billing` with `BillingFrame` and `BillingOption` for period selection.                                                                                                                                                          |
| `chat-demo-rail`    | DOM-free `Root` and `Provider`, a `Frame` radiogroup, and `Item` buttons. `useChatDemoRail` exposes selection. Arrow keys follow orientation and text direction.                                                                                                                                          |
| `phone-mock`        | Independent `Root`, `Screen`, `Controls`, and `Caption` parts.                                                                                                                                                                                                                                            |

Charts use Solid SVG components. Place `Tooltip` and `LegendContent` beside `Container` inside `Frame`. Put series and axes inside the plot. For grouped bars, supply `seriesCount` and each bar's `seriesIndex`. Series colors come from `config` and scoped `--color-<key>` variables. Set a chart's `aria-label`. Focus a Cartesian plot and use the arrow keys to inspect values. Pie slices support keyboard focus.

Forms accept `defaultValues`, a synchronous `validate(values)` function that returns errors by field name, and an async or synchronous `onSubmit(values)`. `Form.Control` renders a managed text input. Use `FieldProvider` and `useFormField` to adapt custom controls. Pass `descriptionId` to fields that include a description. `Form.Frame` handles submission and reset. Supply `onError` to handle rejected submissions.

Combobox content uses the browser Popover API for the top layer and outside dismissal. It restores trigger focus after selection or Escape. Add created options in `Create.onCreate`. `Root` controls `value` and `open` through callbacks, or uses their defaults for local state.

Ladle includes seven examples under **Lotus Solid / components / Midday compositions**.

Lotus adds responsive pricing columns, condensed display prices, yellow scenario selection, chart axes and tooltips, and a rounded phone frame. `SubmitButton.Frame` and `ComboboxDropdown.Trigger` accept Button's `tone` and `size`. Motion respects reduced motion. Pass Solid's `class` prop to override styles.
