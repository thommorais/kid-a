import {
	FieldProvider,
	Provider,
	Frame,
	Field,
	Item,
	Control,
	Error,
	Label,
	Description,
	useFormField,
} from './form-parts'

const Form: {
	FieldProvider: typeof FieldProvider
	Provider: typeof Provider
	Frame: typeof Frame
	Field: typeof Field
	Item: typeof Item
	Control: typeof Control
	Error: typeof Error
	Label: typeof Label
	Description: typeof Description
} = { FieldProvider, Provider, Frame, Field, Item, Control, Error, Label, Description }

export { Form, useFormField }
export { useForm } from '@journ/nude/form-parts'
