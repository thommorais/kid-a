# @journ/lift

React hooks for state and timing, built on fitter-happier. None touch `window`, `document` or `navigator`, so they run in browsers, React Native and Wails webviews. Hooks that need the DOM are in `@journ/lift-dom`.

## Install

```sh
pnpm add @journ/lift react
```

## Usage

```tsx
import { useControllableState } from '@journ/lift/use-controllable-state'
import { useDebouncedValue } from '@journ/lift/use-debounced-value'

function Toggle(props: { pressed?: boolean; defaultPressed?: boolean; onPressedChange?: (pressed: boolean) => void }) {
	const [pressed, setPressed] = useControllableState(
		props.pressed,
		props.defaultPressed ?? false,
		props.onPressedChange,
	)
	return (
		<button type='button' aria-pressed={pressed ?? false} onClick={() => setPressed(!pressed)}>
			Toggle
		</button>
	)
}

function Search({ query }: { query: string }) {
	const debouncedQuery = useDebouncedValue(query, 300)
	return <p>{debouncedQuery}</p>
}
```

| Entry                                | Exports                                               | Notes                                                    |
| ------------------------------------ | ----------------------------------------------------- | -------------------------------------------------------- |
| `@journ/lift/use-callback-ref`       | `useCallbackRef(fn)`                                  | A stable callback that always calls the latest `fn`      |
| `@journ/lift/use-controllable-state` | `useControllableState(value, defaultValue, onChange)` |                                                          |
| `@journ/lift/use-debounce-state`     | `useDebouncedState(initial, wait, options)`           | State whose setter debounces updates                     |
| `@journ/lift/use-debounced-callback` | `useDebouncedCallback(fn, delayOrOptions)`            | A debounced `fn` with `flush`, `cancel` and `isPending`  |
| `@journ/lift/use-debounced-value`    | `useDebouncedValue(value, delay)`                     |                                                          |
| `@journ/lift/use-did-update`         | `useDidUpdate(effect, deps)`                          | An effect that skips the first run                       |
| `@journ/lift/use-disclosure`         | `useDisclosure(initial, options)`                     | Open, close and toggle state with `onOpen` and `onClose` |
| `@journ/lift/use-draft`              | `useDraft`                                            | Text typed freely that becomes a value on commit         |
| `@journ/lift/use-logger`             | `useLogger(name, props)`                              | Logs mount, update and unmount                           |
| `@journ/lift/use-long-press`         | `useLongPress(onLongPress, disabled)`                 | Pointer handlers that fire after a 500 ms hold           |
| `@journ/lift/use-map`                | `useMap(entries)`                                     | A `Map` that re-renders on change                        |
| `@journ/lift/use-pagination`         | `usePagination(options)`, `DOTS`                      | Page ranges with siblings and boundaries                 |
| `@journ/lift/use-uncontrolled`       | `useUncontrolled(options)`                            | Controlled or uncontrolled value with a change handler   |
| `@journ/lift/use-validated-state`    | `useValidatedState(initial, validate)`                | A value with its validity and last valid value           |
| `@journ/lift/logger`                 | `logger`                                              | Console logger that only emits errors in production      |
| `@journ/lift/required-context`       | `createRequiredContext(owner)`                        | a context whose hook throws outside it                   |
| `@journ/lift/prefers-reduced-motion` | `prefersReducedMotion()`                              |                                                          |
