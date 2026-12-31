import type { JSX } from '@solidjs/web'
import { createEffect, createSignal, omit } from 'solid-js'
import { canDrag, dragIntent, dragOffset, releaseOutcome } from './lib/drawer-drag.js'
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

type DrawerContextValue = ModalContextValue
type DrawerProps = ModalProps
type DrawerSide = 'bottom' | 'right'
type DrawerContentProps = ModalContentProps & { side?: DrawerSide }

const modal = createModalContext('drawer')
const ModalContent = modalContent(modal)
const useDrawer = modal.useModal

type Gesture = {
	pointerId: number
	startX: number
	startY: number
	startTime: number
	offset: number
	moving: boolean
}

const selectedText = () => (typeof window === 'undefined' ? '' : (window.getSelection()?.toString() ?? ''))

const Content = (props: DrawerContentProps): JSX.Element => {
	const context = useDrawer()
	const [dragging, setDragging] = createSignal(false)
	let element: HTMLDialogElement | undefined
	let gesture: Gesture | undefined
	let suppressClick = false
	const side = () => props.side ?? 'bottom'
	const horizontal = () => side() === 'right'

	const place = (offset: number) => {
		if (!element) return
		element.style.translate = offset > 0 ? (horizontal() ? `${offset}px 0` : `0 ${offset}px`) : ''
	}

	createEffect(
		() => context.state.open,
		open => {
			if (open) place(0)
		},
	)

	const stop = (event: PointerEvent) => {
		const current = gesture
		gesture = undefined
		if (!current?.moving || !element) return undefined
		if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId)
		setDragging(false)
		suppressClick = true
		setTimeout(() => {
			suppressClick = false
		})
		return current
	}

	const release = (event: PointerEvent) => {
		const current = stop(event)
		if (!current || !element) return
		const rect = element.getBoundingClientRect()
		const outcome = releaseOutcome({
			offset: current.offset,
			height: horizontal() ? rect.width : rect.height,
			viewport: horizontal() ? window.innerWidth : window.innerHeight,
			elapsed: event.timeStamp - current.startTime,
		})
		if (outcome === 'close') context.actions.setOpen(false)
		else place(0)
	}

	const cancel = (event: PointerEvent) => {
		if (stop(event)) place(0)
	}

	const attach = (next: HTMLDialogElement) => {
		element = next
		next.addEventListener('pointerdown', event => {
			if (event.button !== 0 || !(event.target instanceof Element)) return
			if (!canDrag(event.target, next, horizontal() ? 'x' : 'y') || selectedText()) return
			gesture = {
				pointerId: event.pointerId,
				startX: event.clientX,
				startY: event.clientY,
				startTime: event.timeStamp,
				offset: 0,
				moving: false,
			}
		})
		next.addEventListener('pointermove', event => {
			if (!gesture || event.pointerId !== gesture.pointerId) return
			const dx = event.clientX - gesture.startX
			const dy = event.clientY - gesture.startY
			const delta = horizontal() ? dx : dy
			if (!gesture.moving) {
				const intent = dragIntent(delta, horizontal() ? dy : dx)
				if (intent === 'pending') return
				if (intent === 'scroll') {
					gesture = undefined
					return
				}
				gesture.moving = true
				next.setPointerCapture(event.pointerId)
				setDragging(true)
			}
			gesture.offset = dragOffset(delta)
			place(gesture.offset)
		})
		next.addEventListener('pointerup', release)
		next.addEventListener('pointercancel', cancel)
		next.addEventListener(
			'touchmove',
			event => {
				if (gesture?.moving && event.cancelable) event.preventDefault()
			},
			{ passive: false },
		)
		next.addEventListener(
			'click',
			event => {
				if (!suppressClick) return
				suppressClick = false
				event.preventDefault()
				event.stopPropagation()
			},
			true,
		)
	}

	return (
		<ModalContent
			{...omit(props, 'side')}
			ref={[props.ref, attach]}
			data-side={side()}
			data-dragging={dragging() ? '' : undefined}
		/>
	)
}

const Drawer = {
	Root: modalRoot(modal),
	Provider: modal.Provider,
	Trigger: modalTrigger(modal),
	Close: modalClose(modal),
	Content,
	Title: modalTitle(modal),
	Description: modalDescription(modal),
	Body: part('div', 'drawer-body'),
	Actions: part('div', 'drawer-actions'),
}

export { Drawer, useDrawer }
export type { DrawerContentProps, DrawerContextValue, DrawerProps, DrawerSide }
