# @journ/nude-solid

Unstyled, composable UI primitives for SolidJS 2. Components expose behavior through context, native controls, and `data-slot` attributes. Consumers supply styles and icons.

This package is independent of React `@journ/nude`. It requires `solid-js` and `@solidjs/web` 2.0.4 or later within major version 2.

## Install

```sh
pnpm add @journ/nude-solid solid-js@^2.0.4 @solidjs/web@^2.0.4
pnpm add -D vite @solidjs/vite-plugin
```

Enable the Solid compiler in your Vite configuration:

```ts
import solid from '@solidjs/vite-plugin'
import { defineConfig } from 'vite'

export default defineConfig({ plugins: [solid()] })
```

Use `"jsx": "preserve"` and `"jsxImportSource": "@solidjs/web"` in your TypeScript configuration.

## Tree shaking

Published components support static access such as `<Card.Root>` and `<Card.Title>` through both root and subpath imports. Treat each group as a read-only module namespace. Spreading a group or looking up parts with a runtime key can retain every part.

## Compose parts

Stateful compounds expose a `Root` for local or controlled state, a `Provider` for external state, and individual DOM parts. Roots for Accordion, Collapsible, Dialog, Tabs, and TagInput render no DOM.

```tsx
import { Tabs } from '@journ/nude-solid/tabs'

const Settings = () => (
	<Tabs.Root defaultValue='profile'>
		<Tabs.List aria-label='Settings'>
			<Tabs.Trigger value='profile'>Profile</Tabs.Trigger>
			<Tabs.Trigger value='security'>Security</Tabs.Trigger>
		</Tabs.List>
		<Tabs.Content value='profile'>Profile settings</Tabs.Content>
		<Tabs.Content value='security'>Security settings</Tabs.Content>
	</Tabs.Root>
)
```

Tabs support arrow keys, Home, End, disabled items, vertical orientation, right-to-left navigation, and manual activation. Inactive panels stay mounted and hidden.

## Motion

`createMotion` watches the content element's `data-state` and plays native Web Animations on open and close. The built-in presets are `pop`, `expand`, and `sheet`. The sheet slides from the bottom by default and from the right for `data-side="right"`. Motion and `TextMorph` skip animation when the user prefers reduced motion or the browser lacks `Element.animate`.

```tsx
import { Collapsible } from '@journ/nude-solid/collapsible'
import { createMotion, expand } from '@journ/nude-solid/motion'

const Details = () => {
	const motion = createMotion(expand)
	return (
		<Collapsible.Root>
			<Collapsible.Trigger>Details</Collapsible.Trigger>
			<Collapsible.Content ref={motion}>Additional details</Collapsible.Content>
		</Collapsible.Root>
	)
}
```

### Migrating custom presets

`MotionPreset` keeps its `enter(element)`, `exit(element)`, and optional `backdrop` duration. Each callback returns keyframe arrays for `opacity`, `scale`, `translateX`, or `translateY`. Numeric translations use pixels. Strings accept CSS lengths and percentages. Set `duration` and `delay` in milliseconds and use a CSS easing function or `inQuad`, `outQuad`, or `outExpo` for `ease`.

Custom presets that used other Anime.js options need to move those effects to a separate `element.animate()` call. The `outExpo` preset now uses a cubic Bézier approximation.

## Own the state

Contexts expose reactive `state`, callable `actions`, and stable or reactive `meta`. Read reactive properties through their object. Preserve their getters when supplying an external provider.

```tsx
import { createSignal } from 'solid-js'
import { Collapsible } from '@journ/nude-solid/collapsible'

const Details = () => {
	const [open, setOpen] = createSignal(false)

	return (
		<Collapsible.Provider
			state={{
				get open() {
					return open()
				},
			}}
			actions={{ setOpen }}
			meta={{ id: 'details', disabled: false }}
		>
			<Collapsible.Trigger>Details</Collapsible.Trigger>
			<Collapsible.Content>Additional information</Collapsible.Content>
		</Collapsible.Provider>
	)
}
```

Each stateful compound exports a `useX` function for custom parts. A missing provider throws Solid's context error. Checkbox and Switch share their toggle implementation but keep separate contexts.

Controlled values remain owned by the caller. Changes request updates through callbacks. `undefined` selects local state, while `null` and `false` remain valid controlled values. Defaults initialize once. `createControllable` also accepts functional updates, including several updates within one event.

## Native form controls

Checkbox and Switch roots render labels. Add a `Control` to render the native checkbox input. Radio uses a fieldset, legend, labels, and native radio inputs. These controls retain native keyboard and form submission behavior.

```tsx
import { Checkbox } from '@journ/nude-solid/checkbox'
import { Field } from '@journ/nude-solid/field'

const Preferences = () => (
	<form>
		<Field.Root required descriptionId='email-help'>
			<Field.Label>Email</Field.Label>
			<Field.Control name='email' type='email' />
			<Field.Description id='email-help'>Use your work address.</Field.Description>
		</Field.Root>
		<Checkbox.Root name='updates' value='yes'>
			<Checkbox.Control />
			Receive updates
			<Checkbox.Indicator>Enabled</Checkbox.Indicator>
		</Checkbox.Root>
	</form>
)
```

Pass `descriptionId` and `errorId` to Field when rendering those optional parts. This avoids references to elements that do not exist. `Field.Control` renders an input. Use `useField` to wire a custom control.

`Select.Root` renders a native select. Compose it with `Select.Item` and `Select.Group`. `Progress` renders native progress and accepts `null` or an omitted value for indeterminate progress.

## Native dialogs

`Dialog.Content` renders a native dialog. The browser handles the modal top layer, focus containment, Escape, and focus restoration. Give every dialog a title.

```tsx
import { Dialog } from '@journ/nude-solid/dialog'

const Confirm = () => (
	<Dialog.Root>
		<Dialog.Trigger>Delete</Dialog.Trigger>
		<Dialog.Content>
			<Dialog.Title>Delete this file?</Dialog.Title>
			<Dialog.Body>This action cannot be undone.</Dialog.Body>
			<Dialog.Actions>
				<Dialog.Close>Cancel</Dialog.Close>
			</Dialog.Actions>
		</Dialog.Content>
	</Dialog.Root>
)
```

Modal dialogs require native `HTMLDialogElement.showModal`. Dialogs enter the top layer after client rendering. `Portal` renders nothing on the server and mounts its children on the client.

## Styling and customization

- Components set `data-slot` and expose relevant state through `data-state`, `data-disabled`, `data-pending`, and ARIA attributes.
- Pass Solid's `class`, `style`, and `ref` props directly. Components add no visual classes. Charts expose configured colors as CSS variables, and combobox content supplies inline styles for popover placement.
- Structural parts accept a typed `as` prop for native tags or custom Solid components. For example, `<Card.Title as='h1'>Title</Card.Title>`.
- Consumer event handlers run before internal behavior. Call `preventDefault()` to cancel that behavior.
- `TagInput.Tags` supplies a default tag list. Compose `TagInput.Tag` and `TagInput.Remove` with `useTagInput` for a custom list.
- Tag input trims values, rejects duplicates without regard to case, preserves invalid text, and ignores IME confirmation keys.

## Available components

| Category    | Components                                                                                                   |
| ----------- | ------------------------------------------------------------------------------------------------------------ |
| Interaction | Accordion, Button, Collapsible, Dialog, Tabs                                                                 |
| Forms       | Checkbox, Composer, Field, Input, Radio, Select, Switch, TagInput, Textarea                                  |
| Feedback    | Alert, Badge, EmptyState, Progress, Skeleton                                                                 |
| Layout      | BulkBar, Card, DescriptionList, Divider, ListRow, NavBar, Page, PageHeader, Sidebar, Stat, Table, Text, Tile |
| Utilities   | Portal, createControllable, composeEventHandlers, part                                                       |

Every public module has a subpath export. A root export is also available. The advanced React widgets, including DataTable, Calendar, audio controls, and animated components, are not part of this initial Solid package.

## Ladle previews

Run `pnpm nx run @journ/playground:dev`, then open **Nude Solid / Components** in Ladle. All 40 components have previews, and interactive examples include controls for their supported states.

## Build and test

```sh
pnpm nx run-many -t build typecheck test lint format:check test:package --projects=@journ/nude-solid
```

The build emits declarations and preserves JSX. Each export includes the `solid` condition, so the consuming app compiles the components for its own browser, SSR, or hydration target. Use a Solid-aware bundler. Raw Node cannot import the JSX component output directly.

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

Ladle includes seven examples under **Nude Solid / components / Midday compositions**.
