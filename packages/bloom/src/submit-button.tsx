import { Provider, Root, Frame, Status, Label, useSubmitButton } from './submit-button-parts'

const SubmitButton: {
	Provider: typeof Provider
	Root: typeof Root
	Frame: typeof Frame
	Status: typeof Status
	Label: typeof Label
} = { Provider, Root, Frame, Status, Label }

export { SubmitButton, useSubmitButton }
