import { Empty, Frame, Group, Input, Item, ItemIndicator, List } from './combobox-parts'
import { Content, Root, Trigger } from './command-palette-parts'

const CommandPalette: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
	Frame: typeof Frame
	Input: typeof Input
	List: typeof List
	Empty: typeof Empty
	Group: typeof Group
	Item: typeof Item
	ItemIndicator: typeof ItemIndicator
} = { Root, Trigger, Content, Frame, Input, List, Empty, Group, Item, ItemIndicator }

export { CommandPalette }
export type { RootProps as CommandPaletteProps } from './command-palette-parts'
