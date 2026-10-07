import { Actions, Body, Close, Content, Description, Root, Title, Trigger } from './drawer-parts'

const Drawer: {
	Root: typeof Root
	Trigger: typeof Trigger
	Close: typeof Close
	Content: typeof Content
	Title: typeof Title
	Description: typeof Description
	Body: typeof Body
	Actions: typeof Actions
} = { Root, Trigger, Close, Content, Title, Description, Body, Actions }

export { Drawer }
