# @journ/lift

React hooks for state and timing, built on fitter-happier. No DOM access, so they work in PWAs, React Native and Wails desktop apps alike.

## Install

```sh
pnpm add @journ/lift react
```

## Usage

```tsx
import { useControllableState, useDebouncedValue, useDraft } from '@journ/lift'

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

| Entry                                | Exports                                                                |
| ------------------------------------ | ---------------------------------------------------------------------- |
| `@journ/lift/use-controllable-state` | `useControllableState(value, defaultValue, onChange)`                  |
| `@journ/lift/use-debounced-value`    | `useDebouncedValue(value, delay)`                                      |
| `@journ/lift/use-draft`              | `useDraft`: text typed freely that becomes a value on commit           |
| `@journ/lift/required-context`       | `createRequiredContext(owner)`: a context whose hook throws outside it |
| `@journ/lift/prefers-reduced-motion` | `prefersReducedMotion()`                                               |
