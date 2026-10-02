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

## Design style

Mobile-first, dark, playful. Flat saturated color blocks on a near-black canvas, big rounded shapes, condensed uppercase display type, and monospace micro-labels.

### Color

Never use raw colors or Tailwind palette colors in components. Tokens live in `src/styles/tokens.css`.

**Palette tokens** are the same in both themes:

| Token          | Role                                                        |
| -------------- | ----------------------------------------------------------- |
| `journ-ink`    | Text on colored fills, the tooltip, dimmed backdrops        |
| `journ-paper`  | Text on `ink`, the switch thumb, the dark-theme select fill |
| `journ-coral`  | Primary accent, key actions, warm blocks                    |
| `journ-yellow` | Highlights, alerts                                          |
| `journ-indigo` | Secondary block color                                       |
| `journ-mint`   | Calm block color, positive emphasis                         |
| `journ-sky`    | Active state (nav item), user message bubbles               |

**Role tokens** come in a light/dark pair, `journ-<role>` and `journ-<role>-dark`:

| Role         | Used for                                                  |
| ------------ | --------------------------------------------------------- |
| `canvas`     | Page background                                           |
| `surface`    | Cards, drawers, toasts, nav, menus                        |
| `foreground` | Text and icons on the canvas and on surfaces              |
| `accent`     | Accent text on a surface (amber in light, yellow in dark) |

Rules:

- Color is applied as whole surfaces ("tones"), not as borders or gradients. Cards have no border; in light mode a faint ring separates them from the canvas.
- Text on a colored fill is `journ-ink` in both themes. Text on `canvas` and `surface` is `foreground`.
- Secondary text is the same color at reduced opacity (`opacity-70`), never a separate gray.
- Dim layers use the current text color (`bg-current/10`) or the `dim` pair, so they follow the theme.
- Three kinds of fill that change with the theme: `neutral` (action buttons, thumbs: dark in light, light in dark), `control` (selects and picker triggers: always a light field) and `surface`.

### Themes

Components follow Tailwind's `dark:` variant. The package defines it in `tokens.css` so it works both ways:

- With no class it follows the OS (`prefers-color-scheme`).
- `.dark` on `<html>` (or any ancestor) forces dark, `.light` forces light. Themes can nest.

The package has no switcher. Build one from a system/light/dark `ToggleGroup` that sets the class on `<html>` and remembers the choice. Portals render on `<body>`, so the class must be on `<html>`.

- Every light/dark pairing is written once in `src/lib/theme.ts` (`canvas`, `surface`, `raised`, `control`, `neutral`, `dim`, `foreground`, `accentText`). Components import these; do not write `dark:` pairs inline.
- To restyle a theme, override the role tokens in your app's `@theme`, for example `--color-journ-surface-dark`. Light and dark are independent.
- To follow only a class (never the OS), redefine the variant in your app: `@custom-variant dark (&:where(.dark, .dark *));`.

### Shape

- Cards and drawers use `--radius-journ` (1.75rem). Inner tiles (`Card.Icon`) use `rounded-2xl`.
- Anything pressable or label-like is a full pill (`rounded-full`): buttons, chips, selects, nav, composer.
- Stacked cards may overlap with negative margin to create layered "folders". Integration cards may tilt a few degrees. Use sparingly.

### Typography

- Display: `font-journ-display` (Barlow Condensed, weight 500 or 600), uppercase, tight leading (`leading-[0.95]` to `leading-none`). Used for titles, stat labels and values.
- Body: the host app font, small (`text-sm/5`, `text-sm/6`).
- Micro labels (chips, counters, tags): `font-mono text-xs`.
- Inputs are 16px on mobile and 14px from `sm` up, to prevent iOS focus zoom.

### Layout

- Every screen is a `Page.Root` with its own `tone`. Each page can pick a different background, as in the references. `canvas` is the default and follows the theme; the colored tones switch text to `journ-ink`.
- Controls that must adapt to the page (`IconButton` and `Button` with `ghost` or `outline`, `Composer`) inherit the page text color and use `currentColor` for their tint, so they stay legible on any page tone. Cards keep their own tone and do not depend on the page.
- `Page.Content` is the column (safe-area padding included). `Page.Footer` pins its content, usually the `NavBar`, to the bottom.
- Single column, content width capped at `max-w-sm`, `px-4` gutters.
- Page structure: `Page.Root` > `Page.Content` > `PageHeader` (back button, title, actions), optional filter row of `PillSelect`, a stack of cards, `NavBar` inside `Page.Footer`.
- Spacing between blocks is `gap-4`. Inside cards, `gap-3`.
- Icons come from `lucide-react`, sized by the parent (`size-5`, `size-4` in small buttons).

### Interaction

Every pressable thing shares `src/lib/interactive.ts`, ported from Catalyst:

- Keyboard-only focus ring (`focus-visible`), never on tap.
- Hover and press overlay using `currentColor` (`/10` hover, `/15` press), layered between background and content.
- Disabled and `aria-disabled` dim to 50% and ignore pointer events.
- `TouchTarget` expands the hit area to at least 44x44px on touch devices only.

Use `Button`, `IconButton` or `NavBar.Item` for anything pressable. Do not hand-roll pressable elements.

### Shared building blocks

Before writing a class string or an animation, look in `src/lib` first:

- `theme.ts`: every light/dark pairing written with `dark:`.
- `tones.ts`: `fills`, `solidTones`, `inkTone`, `surfaceTones`. Every tone map is built from these.
- `text-styles.ts`: `displayTitle`, `displayHeading`, `displayLabel`, `mutedText`, `controlSize`, `fieldText`, `fieldRing` and the `selectedWhen*` pill classes.
- `overlay.ts`: floating surface/item/card styles, the modal overlay and the centered panel (Dialog, AlertDialog).
- `modal-content.tsx`: `ModalContent` gives a nude modal content (Dialog, AlertDialog, Sheet) its fading overlay and animated panel.
- `menu-parts.tsx`: `styleMenuParts(parts)` styles the nude `Content`, `Item`, `Label` and `Separator` of a menu. Used by DropdownMenu and ContextMenu.
- `picker.tsx`: `stylePicker(parts)` styles a nude picker's `Trigger` and `Value`. Used by Combobox, DatePicker, DateRangePicker and MultipleSelector.
- `step-button.tsx`: `stepButton(Icon, style)` gives the ghost icon button look to a nude previous, next, minus or plus part (Calendar, Carousel, MonthStepper, QuantityInput).
- `button.tsx`, `input.tsx`, `composer.tsx`: besides the component, each exports its class builder (`button`, `input`, `composerRoot`, `composerInput`) for parts that bind a nude element to their own state.
- `icon-tile.ts`: the rounded icon square used by Card.Icon, EmptyState.Icon and FileDropzone.Icon.
- `interactive.ts`: `interactive` and `pressReset` for anything pressable.
- `use-enter.ts`: `useEnter`, `usePopEnter`, `useDropEnter` and `useExpand`.
- `touch-target.tsx`: the 44px touch area, never re-implement it with classes.

### Scrollbars

- Native scroll containers inside journ use the `scrollbar-journ` utility (defined in `tokens.css`): thin, transparent track, thumb in the current text color at 30%.
- For a fully custom, overlay scrollbar use `ScrollArea` (Radix). It shows on hover by default and has a 44px touch hit area.

### Motion and touch

Rules from the design style guide, applied across the package:

- Interactions stay at or under 200ms. Frequent surfaces (menus, popovers, tooltips) are quiet: small scale, short fade.
- Dialogs scale in from 0.85, pressed controls scale to 0.96. Never animate from 0.
- Animate `transform` and `opacity` only. Skip animation when `prefers-reduced-motion` is set.
- Pressable controls share `interactive`/`pressReset` from `src/lib/interactive.ts`: no text selection, no iOS tap flash, press scale, keyboard-only focus ring.
- Numbers that change or line up (stats, table cells, badges, pagination, calendar days) use `tabular-nums`.
- Inputs are 16px on mobile. Hover styles come from Tailwind, which already gates them behind `(hover: hover)`.
- Focus rings use `outline` with an offset. Modern browsers round it to the element radius, so we do not use `box-shadow` rings.

## How a lotus component is built

- Wrap the nude part and merge `className` through `cn` or a `tv` recipe. Never import Radix, vaul, cmdk or sonner here; they belong to nude.
- Inner elements that nude renders are styled through its `classNames` prop. Composites take lotus components through nude's `components` prop.
- Icons (`lucide-react`), the touch target and the spinner are passed as children.
- Variants are string unions (`tone`, `size`, `side`), never combinations of booleans.
- Components are arrow functions, exported in one `export { ... }` block at the end of the file.
- Client-only parts live in `*-parts.tsx` with `'use client'`. The sibling file without the directive builds the namespace object (`Dialog.X`), because a namespace object exported from a client file cannot be read from a server component.
