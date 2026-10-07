import { Actions, Body, Close, Content, Description, Root, Title, Trigger } from './dialog-parts'

const Dialog: {
	Root: typeof Root
	Trigger: typeof Trigger
	Close: typeof Close
	Content: typeof Content
	Title: typeof Title
	Description: typeof Description
	Body: typeof Body
	Actions: typeof Actions
} = { Root, Trigger, Close, Content, Title, Description, Body, Actions }

export { Dialog }
