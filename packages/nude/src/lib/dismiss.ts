'use client'

import { useLayoutEffect, useEffectEvent, type RefObject } from 'react'

type DismissReason = 'escape' | 'pointer-outside' | 'focus-outside'

type DismissOptions = {
	open: boolean
	content: RefObject<HTMLElement | null>
	trigger?: RefObject<HTMLElement | null>
	onEvent?: (event: KeyboardEvent | PointerEvent | FocusEvent) => boolean
	onDismiss: (reason: DismissReason) => void
}

const layers = new WeakMap<Document, symbol[]>()

const useDismiss = ({ open, content, trigger, onEvent, onDismiss }: DismissOptions): void => {
	const dismiss = useEffectEvent((reason: DismissReason, event: KeyboardEvent | PointerEvent | FocusEvent) => {
		if (onEvent?.(event) !== false) onDismiss(reason)
	})
	useLayoutEffect(() => {
		const element = content.current
		if (!open || !element) return
		const document = element.ownerDocument
		const stack = layers.get(document) ?? []
		layers.set(document, stack)
		const layer = Symbol()
		stack.push(layer)

		const isTop = () => stack.at(-1) === layer
		const outside = (event: Event) => {
			const path = event.composedPath()
			return !path.includes(element) && (!trigger?.current || !path.includes(trigger.current))
		}
		const keydown = (event: KeyboardEvent) => {
			if (isTop() && !event.defaultPrevented && !event.isComposing && event.key === 'Escape') dismiss('escape', event)
		}
		const pointerdown = (event: PointerEvent) => {
			if (isTop() && !event.defaultPrevented && event.button === 0 && outside(event)) dismiss('pointer-outside', event)
		}
		const focusin = (event: FocusEvent) => {
			if (isTop() && outside(event)) dismiss('focus-outside', event)
		}
		document.addEventListener('keydown', keydown)
		document.addEventListener('pointerdown', pointerdown)
		document.addEventListener('focusin', focusin)
		return () => {
			stack.splice(stack.indexOf(layer), 1)

			document.removeEventListener('keydown', keydown)
			document.removeEventListener('pointerdown', pointerdown)
			document.removeEventListener('focusin', focusin)
		}
	}, [open, content, trigger])
}

export { useDismiss }
export type { DismissOptions, DismissReason }
