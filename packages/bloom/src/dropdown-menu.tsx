import {
	Content,
	Group,
	Item,
	ItemIndicator,
	Label,
	RadioGroup,
	RadioItem,
	Root,
	Separator,
	Trigger,
} from './dropdown-menu-parts'

const DropdownMenu: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
	Group: typeof Group
	Label: typeof Label
	Item: typeof Item
	Separator: typeof Separator
	RadioGroup: typeof RadioGroup
	RadioItem: typeof RadioItem
	ItemIndicator: typeof ItemIndicator
} = { Root, Trigger, Content, Group, Label, Item, Separator, RadioGroup, RadioItem, ItemIndicator }

export { DropdownMenu }
