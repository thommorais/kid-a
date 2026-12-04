import { Addon, Button, Clear, Count, Input, PasswordToggle, Root, Text, Textarea } from './input-group-parts'

const InputGroup: {
	Root: typeof Root
	Addon: typeof Addon
	Text: typeof Text
	Button: typeof Button
	Input: typeof Input
	Textarea: typeof Textarea
	Clear: typeof Clear
	PasswordToggle: typeof PasswordToggle
	Count: typeof Count
} = { Root, Addon, Text, Button, Input, Textarea, Clear, PasswordToggle, Count }

export { InputGroup }
export { useInputGroup } from './input-group-parts'
export type {
	AddonProps as InputGroupAddonProps,
	ClearProps as InputGroupClearProps,
	CountProps as InputGroupCountProps,
	InputGroupContextValue,
	PasswordToggleProps as InputGroupPasswordToggleProps,
} from './input-group-parts'
