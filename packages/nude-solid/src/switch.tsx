import { createToggle } from './lib/toggle.jsx'

const { useToggle: useSwitch, ...Switch } = createToggle('switch')

export { Switch, useSwitch }
export type { ToggleContextValue as SwitchContextValue, ToggleProps as SwitchProps } from './lib/toggle.jsx'
