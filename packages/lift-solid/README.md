# @journ/lift-solid

State and timing primitives for SolidJS 2. Import each primitive from its own subpath and call it inside a component or reactive root. Read changing values by calling their accessors.

```tsx
import { createDisclosure } from '@journ/lift-solid/create-disclosure'

function Toggle() {
	const [open, { toggle }] = createDisclosure()
	return (
		<button aria-expanded={open()} onClick={toggle}>
			Toggle
		</button>
	)
}
```

| Subpath                     | API                                                                                                                                                                    |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `create-callback-ref`       | `createCallbackRef(readCallback)` returns a stable function that looks up the callback on each call.                                                                   |
| `create-controllable-state` | `createControllableState(readValue, defaultValue, onChange?)` returns a value accessor and setter. An external value of `undefined` enables local state.               |
| `create-debounced-state`    | `createDebouncedState(initial, wait, { leading }?)` returns an accessor and a debounced setter.                                                                        |
| `create-debounced-callback` | `createDebouncedCallback(fn, delayOrOptions)` supports `cancel`, `flush`, `isPending`, `leading`, `maxWait`, and `flushOnDispose`.                                     |
| `create-debounced-value`    | `createDebouncedValue(source, delay)` returns a delayed accessor.                                                                                                      |
| `create-did-update`         | `createDidUpdate(source, effect)` skips the initial value. Return a cleanup function from the effect to run it before the next update or on disposal.                  |
| `create-disclosure`         | `createDisclosure(initial?, options?)` returns an open-state accessor and open, close, toggle, and set handlers.                                                       |
| `create-draft`              | `createDraft(options)` returns a text accessor with edit, discard, and commit handlers.                                                                                |
| `create-map`                | `createMap(entries?)` returns `[map, actions]`. Read a snapshot with `map()`. Use `actions.set(key, value)`, `actions.delete(key)`, or `actions.clear()` to update it. |
| `create-pagination`         | `createPagination(options)` returns `active()`, `range()`, and `setPage(page)`. The range uses `DOTS` for gaps.                                                        |
| `create-uncontrolled`       | `createUncontrolled(options)` returns a value accessor, setter, and controlled-state accessor.                                                                         |
| `create-validated-state`    | `createValidatedState(initial, validate, initialValidity?)` tracks the current value, validity, and last valid value.                                                  |
| `required-context`          | `createRequiredContext(owner)` returns a Solid context and reader. The reader names the required provider in its error.                                                |
| `prefers-reduced-motion`    | `prefersReducedMotion()` reads the current preference where available.                                                                                                 |

For reactive options such as the page count or committed draft value, pass an object with a getter, for example `createPagination({ get total() { return props.pages } })`. Browser subscriptions are in `@journ/lift-dom-solid`.
