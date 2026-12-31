import type { JSX } from '@solidjs/web'
import type { ParentProps } from 'solid-js'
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

type ModalContextValue = {
	state: { readonly open: boolean }
	actions: { setOpen: (open: boolean) => void }
	meta: { readonly id: string; readonly titleId: string; readonly descriptionId?: string; readonly modal: boolean }
}

type ModalProps = ParentProps<{
	open?: boolean
	defaultOpen?: boolean
	onOpenChange?: (open: boolean) => void
	modal?: boolean
	descriptionId?: string
}>

type ModalContentProps = Omit<JSX.DialogHtmlAttributes<HTMLDialogElement>, 'open' | 'onCancel' | 'onClose'> & {
	onCancel?: JSX.EventHandler<HTMLDialogElement, Event>
	onClose?: JSX.EventHandler<HTMLDialogElement, Event>
}

const createModal = (slot: string) => {
	const modal = createModalContext(slot)
	return {
		Root: modalRoot(modal),
		Provider: modal.Provider,
		Trigger: modalTrigger(modal),
		Close: modalClose(modal),
		Content: modalContent(modal),
		Title: modalTitle(modal),
		Description: modalDescription(modal),
		Body: part('div', `${slot}-body`),
		Actions: part('div', `${slot}-actions`),
		useModal: modal.useModal,
	}
}

export { createModal }
export type { ModalContentProps, ModalContextValue, ModalProps }
