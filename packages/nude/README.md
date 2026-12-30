# @journ/nude

Unstyled, accessible React primitives for the web. They own behavior, state, focus and ARIA, and leave every visual decision to you.

Built with React, native dialogs, Embla and TanStack Table. Nothing here sets a class, a color or a size. `@journ/lotus` and `@journ/bloom` are style layers over these parts.

## Install

```sh
pnpm add @journ/nude react react-dom
```

## Usage

```tsx
import { Button } from '@journ/nude/button'
import { Dialog } from '@journ/nude/dialog'

function Example() {
	return (
		<Dialog.Root>
			<Dialog.Trigger asChild>
				<Button>Delete</Button>
			</Dialog.Trigger>
			<Dialog.Content>
				<Dialog.Title>Delete file</Dialog.Title>
				<Dialog.Description>This cannot be undone.</Dialog.Description>
				<Dialog.Close>Cancel</Dialog.Close>
			</Dialog.Content>
		</Dialog.Root>
	)
}
```

Every component has its own entry (`@journ/nude/button`, `@journ/nude/dialog`, ...). The individual parts behind a namespace live in `@journ/nude/<name>-parts`.

## Toasts

Mount `<Toast.Provider />` once and call `Toast.show(message, options)` from an event handler. Use `Toast.show.dismiss(id)` for one toast or `Toast.show.dismiss()` for all. Alt+T focuses notifications and Escape returns focus.

`Toast.show.promise(task, options)` returns `{ id, unwrap }`. Pass a loading message to get a toast ID and call `unwrap()` to await the original result.

The provider uses local markup. Style it with `toastOptions.classNames` or the `toast-list` and `toast-item` data slots. Supply status icons through `icons`.

## Styling contract

- Every part sets a `data-slot` and passes `className`, `style` and `ref` to its element. State is exposed as `data-*` and `aria-*` attributes (`data-state`, `data-active`, `data-status`, `aria-pressed`, ...).
- A part that renders inner elements takes `classNames`, one key per inner element. State-dependent keys are functions:

  ```tsx
  <Calendar.Days className='grid' classNames={{ day: state => (state === 'selected' ? 'on' : 'off') }} />
  ```

- A composite that renders other components takes `components` and defaults to the nude ones. `DataTable.Root` takes `components`, `classNames` and `icons` once for all of its parts; `MultipleSelector.Tags` and `TagInput.Tags` take `components={{ Tag }}`.
- Nude renders no icons. Parts that usually hold one (`Select.Trigger`, `Select.Item`, step buttons, indicators) take it as `icon`, `indicator` or `children`.
- The only inline styles are the ones a behavior needs: clipping in `AnimatedSize`, toast positioning and swipe gestures, the transform in `Progress.Indicator`, the bar height (`block-size`) in `BarChart.Bar` and `Waveform.Bar`, `order` and `z-index` in `Stack.Item`, and visually hidden labels.

## Composition rules

- Compound components: `Card.Root`, `Card.Header`, `Card.Title`. Consumers pick the parts they need.
- Pass `children`, not `renderX` props. No boolean props like `showFooter`.
- React 19 style: `ref` is a regular prop, no `forwardRef`.
- Shared state lives in a provider only when parts truly share it. Context is `{ state, actions, meta }`: `X.Provider` takes all three, so the state can come from anywhere, and `X.Root` is the default provider that owns local state with `value`, `defaultValue` and `onValueChange`. Neither renders DOM.
- A `useX` hook is exported next to the namespace (`useCalendar`, `useCombobox`, `useDataTable`, ...), so custom UI inside the provider can read state and call actions.
- Parts that must live inside a root throw a clear error when used alone (`createRequiredContext` from `@journ/lift`).
- Client-only parts live in `*-parts.tsx` with `'use client'`. The sibling file without the directive builds the namespace object.
- `src/lib/part.tsx`: `part(element, slot, defaults)` builds a part that only tags its element. Use it for every part without logic.

## Combobox filtering

`Combobox.Frame` matches case and accent insensitive text, using `keywords` when supplied and otherwise the item value. It caches normalized item text per collection and normalizes each query once. Replacing the frame's children resets the item cache.

For async search, control `Combobox.Input` with `value` and `onValueChange`, fetch results in the application, and set `shouldFilter={false}` on `Combobox.Frame` so the returned results are displayed directly. Debounce requests and discard stale responses when the query changes.

For large lists, prefer server filtering or cap the displayed results. Normalization caching does not reduce the cost of mounting thousands of options. If adding virtualization, preserve keyboard navigation and active option semantics, and verify that offscreen options remain reachable.

## DataTable subscriptions

Built-in DataTable parts subscribe to the state they render. Selecting a row updates that row, the page selection checkbox, and the selection bar. Custom parts using `useDataTable()` retain a subscription to the full table state.

## Midday primitives

`chart`, `form`, `submit-button`, `combobox-dropdown`, `plan-cards`, `chat-demo-rail`, and `phone-mock` expose unstyled composition parts. The styled usage and part inventory are documented in [Bloom's README](../bloom/README.md#midday-compositions).

The chart adapter owns the Recharts dependency. The form adapter owns React Hook Form and re-exports `useForm`. Importing other entries does not load these adapters.
