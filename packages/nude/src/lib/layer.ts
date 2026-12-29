import { useDismiss } from './dismiss'
import type { RefObject } from 'react'

type Outside<T> = CustomEvent<{ originalEvent: T }>
type LayerProps = {
	onEscapeKeyDown?: (event: KeyboardEvent) => void
	onPointerDownOutside?: (event: Outside<PointerEvent>) => void
	onFocusOutside?: (event: Outside<FocusEvent>) => void
	onInteractOutside?: (event: Outside<PointerEvent> | Outside<FocusEvent>) => void
	onOpenAutoFocus?: (event: Event) => void
	onCloseAutoFocus?: (event: Event) => void
}

const autoFocus = (handler?: (event: Event) => void): boolean => {
	const event = new Event('autoFocus', { cancelable: true })
	handler?.(event)
	return !event.defaultPrevented
}

const focusFirst = (node: HTMLElement): void => {
	const candidates = node.querySelectorAll<HTMLElement>(
		'button,input,select,textarea,a[href],[tabindex],[contenteditable=true]',
	)
	for (const candidate of candidates) {
		if (candidate.tabIndex < 0 || candidate.matches(':disabled,[type=hidden]') || candidate.closest('[hidden],[inert]'))
			continue
		candidate.focus()
		if (node.ownerDocument.activeElement === candidate) return
	}
	node.focus()
}

const useLayer = (
	open: boolean,
	content: RefObject<HTMLElement | null>,
	trigger: RefObject<HTMLElement | null> | undefined,
	handlers: LayerProps,
	close: () => void,
	options: { modal?: boolean; alert?: boolean } = {},
): void => {
	useDismiss({
		open,
		content,
		trigger,
		onDismiss: close,
		onEvent: event => {
			if (event.type === 'keydown') {
				handlers.onEscapeKeyDown?.(event as KeyboardEvent)
				const allowed = !event.defaultPrevented
				event.preventDefault()
				return allowed
			}
			if (options.alert) return false
			const outside = <T extends PointerEvent | FocusEvent>(
				originalEvent: T,
				handler?: (event: Outside<T>) => void,
			) => {
				const interaction = new CustomEvent('interactOutside', { cancelable: true, detail: { originalEvent } })
				originalEvent.target?.dispatchEvent(interaction)
				handler?.(interaction)
				handlers.onInteractOutside?.(interaction)
				return !interaction.defaultPrevented
			}
			if (event.type === 'focusin') return outside(event as FocusEvent, handlers.onFocusOutside) && !options.modal
			return outside(event as PointerEvent, handlers.onPointerDownOutside)
		},
	})
}
export { autoFocus, focusFirst, useLayer }
export type { LayerProps }
