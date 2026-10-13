import { Action, Control, Description, Error, Frame, Label, Root } from './field-parts'

const Field: {
	Root: typeof Root
	Label: typeof Label
	Description: typeof Description
	Error: typeof Error
	Control: typeof Control
	Frame: typeof Frame
	Action: typeof Action
} = { Root, Label, Description, Error, Control, Frame, Action }

export { Field }
