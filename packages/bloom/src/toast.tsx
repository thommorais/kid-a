import { Action, Description, Provider, Root, show, Title } from './toast-parts'

type ToastParts = {
	Provider: typeof Provider
	show: typeof show
	Root: typeof Root
	Title: typeof Title
	Description: typeof Description
	Action: typeof Action
}

const Toast: ToastParts = { Provider, show, Root, Title, Description, Action }

export { Toast }
