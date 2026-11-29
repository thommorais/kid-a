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

| Entry               | Parts and behavior                                                                                                                                                                                                                                                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `chart`             | `Root`, injectable `Provider`, `Frame`, responsive `Container`, Recharts series, axes, `Tooltip`, and `Legend`. Bloom styles grid lines, axis labels, cursors, and tooltip content. Configured colors become scoped `--color-<key>` variables on `Frame`.                                                                                        |
| `form`              | React Hook Form `Provider`, `Frame`, `Field`, `Item`, `Label`, `Control`, `Description`, and `Error`. Labels, descriptions, and validation errors reuse Field accessibility wiring. Exports `useForm` and `useFormField`.                                                                                                                        |
| `submit-button`     | `Root` accepts `idle`, `pending`, or `complete` status. Pass `announce` with text for each status so screen readers hear the change. `Frame` supports Button's `tone` and `size`. Put your spinner and completion icon in `Status`. Keep one `Label` and change its text with the status, so the text morphs. `Provider` accepts external state. |
| `combobox-dropdown` | A styled field trigger and a Popover that matches its width. Use `Trigger asChild` for a custom button. `Root` owns selection and open state. `Provider` accepts external state. `Create` offers an action for an unmatched query. Add the option in `onCreate`.                                                                                 |
| `plan-cards`        | A responsive two-column `Root`, bordered `Plan`, `Header`, `Title`, `Description`, monospace `Price`, `Features`, `Feature`, and bottom-aligned `Footer`. `Plan` accepts Card tones. `Billing` and `BillingOption` reuse ToggleGroup. Application state supplies prices and currency.                                                            |
| `chat-demo-rail`    | Bordered scenario cards with selected, focus, and disabled states. `Root` and `Item` reuse ToggleGroup keyboard navigation. Set `type='single'`, `orientation='horizontal'`, and an accessible label. Horizontal rails use three columns from `sm` up. Vertical rails stay in one column.                                                        |
| `phone-mock`        | `Root`, `Screen`, `Controls`, and `Caption`. A rounded device frame, camera cutout, and scrollable screen. The default width is capped at 20rem. Compose preview content and controls as children.                                                                                                                                               |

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
