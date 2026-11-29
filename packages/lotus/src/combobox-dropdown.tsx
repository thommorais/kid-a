import {
	Provider,
	Root,
	Trigger,
	Content,
	Frame,
	Input,
	List,
	Empty,
	Group,
	Item,
	ItemIndicator,
	Value,
	Create,
	useCombobox,
} from './combobox-dropdown-parts'

const ComboboxDropdown: {
	Provider: typeof Provider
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
	Value: typeof Value
	Create: typeof Create
} = { Provider, Root, Trigger, Content, Frame, Input, List, Empty, Group, Item, ItemIndicator, Value, Create }

export { ComboboxDropdown, useCombobox }
