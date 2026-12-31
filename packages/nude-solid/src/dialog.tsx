import { part } from './part.jsx'
import {
	createModalContext,
	modalRoot,
	modalTrigger,
	modalClose,
	modalContent,
	modalTitle,
	modalDescription,
} from './lib/modal.jsx'
import type { ModalContextValue, ModalContentProps, ModalProps } from './modal.jsx'

type DialogContextValue = ModalContextValue
type DialogProps = ModalProps
type DialogContentProps = ModalContentProps

const modal = createModalContext('dialog')
const useDialog = modal.useModal
const Dialog = {
	Root: modalRoot(modal),
	Provider: modal.Provider,
	Trigger: modalTrigger(modal),
	Close: modalClose(modal),
	Content: modalContent(modal),
	Title: modalTitle(modal),
	Description: modalDescription(modal),
	Body: part('div', 'dialog-body'),
	Actions: part('div', 'dialog-actions'),
}

export { Dialog, useDialog }
export type { DialogContextValue, DialogProps, DialogContentProps }
