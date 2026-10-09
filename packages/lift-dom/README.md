# @journ/lift-dom

React hooks that read `window`, `document` or `navigator`. They need a browser or a Wails webview and do not run in React Native. State and timing hooks with no DOM access are in `@journ/lift`.

## Install

```sh
pnpm add @journ/lift-dom react
```

## Usage

```tsx
import { useMediaQuery } from '@journ/lift-dom/use-media-query'

const Layout = () => (useMediaQuery('(min-width: 768px)') ? <Wide /> : <Narrow />)
```

| Entry                                       | Exports                                                                | Notes                                                                   |
| ------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `@journ/lift-dom/use-battery`               | `useBattery()`                                                         | Battery level and charging state                                        |
| `@journ/lift-dom/use-browser`               | `useBrowser()`, `getBrowserVersion()`                                  | The detected browser and its major version                              |
| `@journ/lift-dom/use-haptic`                | `useHaptic`, `useHapticsConfirm`, `useHapticsError`, `supportsHaptics` | Vibration and iOS haptic feedback                                       |
| `@journ/lift-dom/use-headroom`              | `useHeadroom(options)`                                                 | Pinned state and scroll progress for a header that hides on scroll down |
| `@journ/lift-dom/use-idle-queue`            | `useIdleQueue(options)`                                                | A queue that runs tasks while the browser is idle                       |
| `@journ/lift-dom/use-intersection-observer` | `useIntersectionObserver(options)`                                     | Whether an element intersects the viewport                              |
| `@journ/lift-dom/use-isomorphic-effect`     | `useIsomorphicEffect`                                                  | `useLayoutEffect` in the browser, `useEffect` on the server             |
| `@journ/lift-dom/use-keybindings`           | `useKeybindings(map, target, options)`                                 | Keyboard shortcuts and key sequences                                    |
| `@journ/lift-dom/use-local-storage`         | `useLocalStorage`, `useSessionStorage`                                 | State synced with web storage                                           |
| `@journ/lift-dom/use-logger`                | `useLogger(name, props)`                                               | Logs mount, update and unmount                                          |
| `@journ/lift-dom/use-long-press`            | `useLongPress(onLongPress, disabled)`                                  | Pointer handlers that fire after a 500 ms hold                          |
| `@journ/lift-dom/use-measure`               | `useMeasure()`                                                         | Element width and height                                                |
| `@journ/lift-dom/use-media-query`           | `useMediaQuery(query)`, `useBreakpoint(name)`, `breakpoints`           | A media query match                                                     |
| `@journ/lift-dom/use-mouse`                 | `useMouse(options)`, `useMousePosition()`                              | Pointer position, relative to an element or the window                  |
| `@journ/lift-dom/use-network`               | `useNetwork()`                                                         | Online state and connection details                                     |
| `@journ/lift-dom/use-page-leave`            | `usePageLeave(fn)`                                                     | Calls `fn` when the pointer leaves the page                             |
| `@journ/lift-dom/use-reduced-motion`        | `useReducedMotion()`                                                   | The `prefers-reduced-motion` media query                                |
| `@journ/lift-dom/use-scroll-direction`      | `useScrollDirection()`                                                 | `up`, `down` or `unknown`                                               |
| `@journ/lift-dom/use-window-event`          | `useWindowEvent(type, listener, options)`                              | A window event listener that never goes stale                           |
| `@journ/lift-dom/use-window-scroll`         | `useWindowScroll()`                                                    | Window scroll position and a smooth `scrollTo`                          |
