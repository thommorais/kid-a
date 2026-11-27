import { createToggle } from './lib/toggle.jsx'

const { useToggle: useCheckbox, ...Checkbox } = createToggle('checkbox')

export { Checkbox, useCheckbox }
export type { ToggleContextValue as CheckboxContextValue, ToggleProps as CheckboxProps } from './lib/toggle.jsx'
