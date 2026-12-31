import { createToggleContext, toggleRoot, toggleControl, toggleIndicator, toggleThumb } from './lib/toggle.jsx'

const toggle = createToggleContext('switch')
const useSwitch = toggle.useToggle
const Switch = {
	Root: toggleRoot(toggle),
	Provider: toggle.Provider,
	Control: toggleControl(toggle),
	Indicator: toggleIndicator(toggle),
	Thumb: toggleThumb(toggle),
}

export { Switch, useSwitch }
export type { ToggleContextValue as SwitchContextValue, ToggleProps as SwitchProps } from './lib/toggle.jsx'
