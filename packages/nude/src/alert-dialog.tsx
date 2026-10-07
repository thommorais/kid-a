import { Action, Actions, Cancel, Content, Description, Root, Title, Trigger } from './alert-dialog-parts'

const AlertDialog: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
	Title: typeof Title
	Description: typeof Description
	Actions: typeof Actions
	Cancel: typeof Cancel
	Action: typeof Action
} = { Root, Trigger, Content, Title, Description, Actions, Cancel, Action }

export { AlertDialog }
