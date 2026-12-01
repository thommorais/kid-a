# @journ/lift-dom-solid

Browser and DOM primitives for SolidJS 2. Call them inside a component or reactive root so Solid can dispose of their listeners, timers, and observers.

```tsx
import { createMediaQuery } from '@journ/lift-dom-solid/create-media-query'

function Layout() {
	const wide = createMediaQuery('(min-width: 48rem)')
	return <main class={wide() ? 'wide' : 'narrow'} />
}
```

Media queries return `false` during server rendering and read the browser preference after mounting. Pass an accessor to follow a changing query.

| Subpath                        | Exports and use                                                                                                                                                                       |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `create-battery`               | `createBattery()` returns an accessor for support, loading, level, and charging state.                                                                                                |
| `create-browser`               | `createBrowser()` returns a browser-name accessor. `getBrowserVersion()` reads the major version.                                                                                     |
| `create-haptic`                | `createHaptic()`, `createHapticsConfirm()`, and `createHapticsError()` return trigger functions. `supportsHaptics` reports support.                                                   |
| `create-headroom`              | `createHeadroom(options?)` exposes `pinned()` and `scrollProgress()` for a header that hides on scroll.                                                                               |
| `create-idle-queue`            | `createIdleQueue(options?)` schedules, inspects, clears, and runs idle tasks.                                                                                                         |
| `create-intersection-observer` | `createIntersectionObserver(options?)` returns a ref callback and accessors for intersection state and the last entry.                                                                |
| `create-isomorphic-effect`     | `createIsomorphicEffect(compute, apply)` uses Solid's render-effect timing.                                                                                                           |
| `create-keybindings`           | `createKeybindings(map, target?, options?)` binds shortcuts and sequences. The map and target also accept accessors.                                                                  |
| `create-local-storage`         | `createLocalStorage(options)` and `createSessionStorage(options)` return a value accessor, setter, and remove function. Instances observe same-tab writes and browser storage events. |
| `create-logger`                | `createLogger(name, readProps)` logs mount, updates, and disposal.                                                                                                                    |
| `create-long-press`            | `createLongPress(callback, disabled?)` returns pointer handlers for a 500 ms hold.                                                                                                    |
| `create-measure`               | `createMeasure()` returns a ref callback and a dimensions accessor.                                                                                                                   |
| `create-media-query`           | `createMediaQuery(query)` and `createBreakpoint(name)` return match accessors. `breakpoints` contains the named queries.                                                              |
| `create-mouse`                 | `createMouse(options?)` returns an element ref and `position()`. `createMousePosition(options?)` tracks the window. Use `onChange` with `reactive: false` for callback-only tracking. |
| `create-network`               | `createNetwork()` returns an accessor for online status and available connection details.                                                                                             |
| `create-page-leave`            | `createPageLeave(callback)` listens for the pointer leaving the page.                                                                                                                 |
| `create-reduced-motion`        | `createReducedMotion()` tracks the reduced-motion preference.                                                                                                                         |
| `create-scroll-direction`      | `createScrollDirection()` tracks vertical scrolling and ignores resize-induced changes.                                                                                               |
| `create-window-event`          | `createWindowEvent(type, listener, options?)` supports built-in and custom events.                                                                                                    |
| `create-window-scroll`         | `createWindowScroll()` returns a position accessor and smooth scroll function. Consumers share the window listeners.                                                                  |
