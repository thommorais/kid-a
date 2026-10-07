import { Control, Description, Error, Label, Root } from './field-parts'

const Field: {
	Root: typeof Root
	Label: typeof Label
	Description: typeof Description
	Error: typeof Error
	Control: typeof Control
} = { Root, Label, Description, Error, Control }

export { Field }
