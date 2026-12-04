import { Root, Separator, Text } from './button-group-parts'

const ButtonGroup: {
	Root: typeof Root
	Text: typeof Text
	Separator: typeof Separator
} = { Root, Text, Separator }

export { ButtonGroup }
export type { RootProps as ButtonGroupProps } from './button-group-parts'
