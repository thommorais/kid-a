import { Content, Description, Title } from './drawer-parts'
import {
	Create,
	Empty,
	Frame,
	Group,
	Input,
	Item,
	ItemIndicator,
	List,
	Root,
	Tags,
	Trigger,
	Value,
	useMultipleSelector,
} from './multiple-selector-parts'

const MultipleSelector: {
	Root: typeof Root
	Trigger: typeof Trigger
	Value: typeof Value
	Tags: typeof Tags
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
	Create: typeof Create
} = {
	Root,
	Trigger,
	Value,
	Tags,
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
	Create,
}

export type { RootProps as MultipleSelectorProps } from './multiple-selector-parts'
export { MultipleSelector, useMultipleSelector }
