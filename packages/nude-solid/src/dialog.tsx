import { createModal, type ModalContentProps, type ModalContextValue, type ModalProps } from './modal.jsx'

type DialogContextValue = ModalContextValue
type DialogProps = ModalProps
type DialogContentProps = ModalContentProps

const modal = createModal('dialog')
const useDialog = modal.useModal
const Dialog = {
	Root: modal.Root,
	Provider: modal.Provider,
	Trigger: modal.Trigger,
	Close: modal.Close,
	Content: modal.Content,
	Title: modal.Title,
	Description: modal.Description,
	Body: modal.Body,
	Actions: modal.Actions,
}

export { Dialog, useDialog }
export type { DialogContextValue, DialogProps, DialogContentProps }
