'use client'

import { useEffect, useEffectEvent, type RefObject } from 'react'

type DismissReason = 'escape' | 'pointer-outside' | 'focus-outside'

type DismissOptions = {
	open: boolean
	content: RefObject<HTMLElement | null>
	trigger?: RefObject<HTMLElement | null>
	onDismiss: (reason: DismissReason) => void
}

const layers = new WeakMap<Document, symbol[]>()

const useDismiss = ({ open, content, trigger, onDismiss }: DismissOptions): void => {
	const dismiss = useEffectEvent(onDismiss)
	useEffect(() => {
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
			if (isTop() && !event.defaultPrevented && !event.isComposing && event.key === 'Escape') dismiss('escape')
		}
		const pointerdown = (event: PointerEvent) => {
			if (isTop() && !event.defaultPrevented && event.button === 0 && outside(event)) dismiss('pointer-outside')
		}
		const focusin = (event: FocusEvent) => {
			if (isTop() && outside(event)) dismiss('focus-outside')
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
