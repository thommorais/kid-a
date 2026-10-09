# @journ/lift

React hooks for state, timing and browser APIs, built on fitter-happier. Hooks marked * read `window`, `document` or `navigator` and need a browser; the others run anywhere React does.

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

| Entry                                   | Exports                                                                | Notes                                                                     |
| --------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `@journ/lift/use-battery`               | `useBattery()`                                                         | Battery level and charging state *                                        |
| `@journ/lift/use-browser`               | `useBrowser()`, `getBrowserVersion()`                                  | The detected browser and its major version *                              |
| `@journ/lift/use-callback-ref`          | `useCallbackRef(fn)`                                                   | A stable callback that always calls the latest `fn`                       |
| `@journ/lift/use-controllable-state`    | `useControllableState(value, defaultValue, onChange)`                  |                                                                           |
| `@journ/lift/use-debounce-state`        | `useDebouncedState(initial, wait, options)`                            | State whose setter debounces updates *                                    |
| `@journ/lift/use-debounced-callback`    | `useDebouncedCallback(fn, delayOrOptions)`                             | A debounced `fn` with `flush`, `cancel` and `isPending` *                 |
| `@journ/lift/use-debounced-value`       | `useDebouncedValue(value, delay)`                                      |                                                                           |
| `@journ/lift/use-did-update`            | `useDidUpdate(effect, deps)`                                           | An effect that skips the first run                                        |
| `@journ/lift/use-disclosure`            | `useDisclosure(initial, options)`                                      | Open, close and toggle state with `onOpen` and `onClose`                  |
| `@journ/lift/use-draft`                 | `useDraft`                                                             | Text typed freely that becomes a value on commit                          |
| `@journ/lift/use-haptic`                | `useHaptic`, `useHapticsConfirm`, `useHapticsError`, `supportsHaptics` | Vibration and iOS haptic feedback *                                       |
| `@journ/lift/use-headroom`              | `useHeadroom(options)`                                                 | Pinned state and scroll progress for a header that hides on scroll down * |
| `@journ/lift/use-idle-queue`            | `useIdleQueue(options)`                                                | A queue that runs tasks while the browser is idle *                       |
| `@journ/lift/use-intersection-observer` | `useIntersectionObserver(options)`                                     | Whether an element intersects the viewport *                              |
| `@journ/lift/use-isomorphic-effect`     | `useIsomorphicEffect`                                                  | `useLayoutEffect` in the browser, `useEffect` on the server *             |
| `@journ/lift/use-keybindings`           | `useKeybindings(map, target, options)`                                 | Keyboard shortcuts and key sequences *                                    |
| `@journ/lift/use-local-storage`         | `useLocalStorage`, `useSessionStorage`                                 | State synced with web storage *                                           |
| `@journ/lift/use-logger`                | `useLogger(name, props)`                                               | Logs mount, update and unmount                                            |
| `@journ/lift/use-long-press`            | `useLongPress(onLongPress, disabled)`                                  | Pointer handlers that fire after a 500 ms hold                            |
| `@journ/lift/use-map`                   | `useMap(entries)`                                                      | A `Map` that re-renders on change                                         |
| `@journ/lift/use-measure`               | `useMeasure()`                                                         | Element width and height *                                                |
| `@journ/lift/use-media-query`           | `useMediaQuery(query)`, `useBreakpoint(name)`, `breakpoints`           | A media query match *                                                     |
| `@journ/lift/use-mouse`                 | `useMouse(options)`, `useMousePosition()`                              | Pointer position, relative to an element or the window *                  |
| `@journ/lift/use-network`               | `useNetwork()`                                                         | Online state and connection details *                                     |
| `@journ/lift/use-page-leave`            | `usePageLeave(fn)`                                                     | Calls `fn` when the pointer leaves the page *                             |
| `@journ/lift/use-pagination`            | `usePagination(options)`, `DOTS`                                       | Page ranges with siblings and boundaries                                  |
| `@journ/lift/use-reduced-motion`        | `useReducedMotion()`                                                   | The `prefers-reduced-motion` media query *                                |
| `@journ/lift/use-scroll-direction`      | `useScrollDirection()`                                                 | `up`, `down` or `unknown` *                                               |
| `@journ/lift/use-uncontrolled`          | `useUncontrolled(options)`                                             | Controlled or uncontrolled value with a change handler                    |
| `@journ/lift/use-validated-state`       | `useValidatedState(initial, validate)`                                 | A value with its validity and last valid value                            |
| `@journ/lift/use-window-event`          | `useWindowEvent(type, listener, options)`                              | A window event listener that never goes stale *                           |
| `@journ/lift/use-window-scroll`         | `useWindowScroll()`                                                    | Window scroll position and a smooth `scrollTo` *                          |
| `@journ/lift/required-context`          | `createRequiredContext(owner)`                                         | a context whose hook throws outside it                                    |
| `@journ/lift/prefers-reduced-motion`    | `prefersReducedMotion()`                                               |                                                                           |
