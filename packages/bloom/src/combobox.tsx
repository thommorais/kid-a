import {
	Create,
	Empty,
	Frame,
	Group,
	Input,
	Item,
	ItemIndicator,
	List,
	Provider,
	Root,
	Trigger,
	Value,
	useCombobox,
	type ComboboxActions,
	type ComboboxContextValue,
	type ComboboxState,
	type RootProps,
} from './combobox-parts'
import { Content, Description, Title } from './drawer-parts'

const Combobox: {
	Create: typeof Create
	Provider: typeof Provider
	Root: typeof Root
	Trigger: typeof Trigger
	Value: typeof Value
	Content: typeof Content
	Title: typeof Title
	Description: typeof Description
	Frame: typeof Frame
	Input: typeof Input
	List: typeof List
	Empty: typeof Empty
	Group: typeof Group
	Item: typeof Item
	ItemIndicator: typeof ItemIndicator
} = {
	Create,
	Provider,
	Root,
	Trigger,
	Value,
	Content,
	Title,
	Description,
	Frame,
	Input,
	List,
	Empty,
	Group,
	Item,
	ItemIndicator,
}

export { Combobox, useCombobox }
export type { ComboboxActions, ComboboxContextValue, ComboboxState, RootProps as ComboboxProps }
