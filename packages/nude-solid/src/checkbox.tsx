import { createToggleContext, toggleRoot, toggleControl, toggleIndicator, toggleThumb } from './lib/toggle.jsx'

const toggle = createToggleContext('checkbox')
const useCheckbox = toggle.useToggle
const Checkbox = {
	Root: toggleRoot(toggle),
	Provider: toggle.Provider,
	Control: toggleControl(toggle),
	Indicator: toggleIndicator(toggle),
	Thumb: toggleThumb(toggle),
}

export { Checkbox, useCheckbox }
export type { ToggleContextValue as CheckboxContextValue, ToggleProps as CheckboxProps } from './lib/toggle.jsx'
