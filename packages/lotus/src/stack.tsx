import { Content, Item, Root, Trigger } from './stack-parts'

const Stack: {
	Root: typeof Root
	Item: typeof Item
	Trigger: typeof Trigger
	Content: typeof Content
} = { Root, Item, Trigger, Content }

export { Stack }
