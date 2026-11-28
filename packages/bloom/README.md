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

Every component has its own entry (`@journ/bloom/button`, `@journ/bloom/dialog`, ...).

### With your own Tailwind

Apps that already run Tailwind v4 can skip `styles.css`, import the tokens and scan the package instead. The class names are plain, unprefixed utilities and the tokens are named `bloom-*`.

```css
@import 'tailwindcss';
@import '@journ/bloom/tokens.css';
@source '../node_modules/@journ/bloom/dist';
```

## Design system

[DESIGN.md](./DESIGN.md) describes the look: color and tones, themes, shape, typography, layout, motion, the component list, and the rules that `pnpm lint` enforces. Read it before adding or changing a component.

## Midday compositions

These entries compose existing primitives instead of duplicating their behavior:

| Entry               | Parts and behavior                                                                                                                                                                                                                                                                                                                        |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `chart`             | `Root`, injectable `Provider`, `Frame`, responsive `Container`, Recharts series, axes, `Tooltip`, and `Legend`. Compose `TooltipContent` and `LegendContent`, or supply children and replacement `components`. Configured colors become scoped `--color-<key>` variables on `Frame`. Set a series fill or stroke to `var(--color-<key>)`. |
| `form`              | React Hook Form `Provider`, `Frame`, `Field`, `Item`, `Label`, `Control`, `Description`, and `Error`. Reuses Field accessibility wiring. Exports `useForm` and `useFormField`. `FieldProvider` accepts `{ state, actions, meta }` for an external field adapter.                                                                          |
| `submit-button`     | `Root` with `status='idle'                                                                                                                                                                                                                                                                                                                | 'pending' | 'complete'`, `Frame`, conditional `Status`, and animated `Label`. Compose your own spinner and completion icon as children. `Provider` accepts external state. |
| `combobox-dropdown` | Combobox parts hosted in a Popover. `Root` owns selection and open state. `Provider` accepts external state and actions. `Create` offers an action for an unmatched query. Add the created option in `onCreate`.                                                                                                                          |
| `plan-cards`        | Card parts for `Plan`, `Header`, `Title`, `Description`, `Price`, `Features`, `Feature`, and `Footer`. `Billing` and `BillingOption` reuse ToggleGroup. Application state supplies prices and currency.                                                                                                                                   |
| `chat-demo-rail`    | `Root` and `Item` reuse ToggleGroup keyboard navigation. Use `type='single'` and an accessible label. Scenario data stays in the application.                                                                                                                                                                                             |
| `phone-mock`        | `Root`, `Screen`, `Controls`, and `Caption`. Compose preview content and media controls as children.                                                                                                                                                                                                                                      |

React examples are in `apps/playground/src/bloom/midday.stories.tsx`.

```tsx
import { Form, useForm } from '@journ/bloom/form'
import { Input } from '@journ/bloom/input'
import { Button } from '@journ/bloom/button'

function EmailForm() {
	const methods = useForm({ defaultValues: { email: '' } })
	return (
		<Form.Provider {...methods}>
			<Form.Frame onSubmit={methods.handleSubmit(values => console.log(values))}>
				<Form.Field name='email' rules={{ required: 'Enter your email' }}>
					<Form.Item>
						<Form.Label>Email</Form.Label>
						<Form.Control>
							<Input />
						</Form.Control>
						<Form.Description>Use your work email.</Form.Description>
						<Form.Error />
					</Form.Item>
				</Form.Field>
				<Button type='submit'>Save</Button>
			</Form.Frame>
		</Form.Provider>
	)
}
```

For controls with `onValueChange` or `onCheckedChange`, bind the value and callback through `useFormField().state` and `.actions`. `Form.Control` binds native input events by default.
