'use client'
import { dragIntent, dragOffset, releaseOutcome } from '@journ/fitter-happier/drawer-drag'
import { createContext, useContext, useRef, type JSX, type PointerEvent } from 'react'
import * as Native from './lib/dialog'
import { createDialogContent, type ModalContentProps } from './lib/modal-content'
import { part } from './lib/part'
import type { Styled } from './styled'

type Options = { direction?: 'top' | 'right' | 'bottom' | 'left'; dismissible?: boolean; handleOnly?: boolean }
const DrawerContext = createContext<Options>({})
const Root = ({
	direction = 'bottom',
	dismissible = true,
	handleOnly = false,
	onClose,
	onOpenChange,
	...props
}: Native.RootProps & Options & { onClose?: () => void }): JSX.Element => (
	<DrawerContext value={{ direction, dismissible, handleOnly }}>
		<Native.Root
			{...props}
			onOpenChange={open => {
				onOpenChange?.(open)
				if (!open) onClose?.()
			}}
		/>
	</DrawerContext>
)
const Panel = createDialogContent('drawer')
type Gesture = { id: number; x: number; y: number; start: number; offset: number; translate: string }
const Content = ({
	onPointerDown,
	onPointerMove,
	onPointerUp,
	onPointerCancel,
	onEscapeKeyDown,
	onInteractOutside,
	style,
	...props
}: ModalContentProps): JSX.Element => {
	const { direction, dismissible, handleOnly } = useContext(DrawerContext)
	const { setOpen } = Native.useDialog()
	const gesture = useRef<Gesture | null>(null)
	const horizontal = direction === 'left' || direction === 'right'
	const sign = direction === 'top' || direction === 'left' ? -1 : 1
	const finish = (event: PointerEvent<HTMLDivElement>, cancelled: boolean) => {
		const start = gesture.current
		if (!start || event.pointerId !== start.id) return
		gesture.current = null
		const node = event.currentTarget
		node.style.translate = start.translate
		if (
			!cancelled &&
			releaseOutcome({
				offset: start.offset,
				height: horizontal ? node.offsetWidth : node.offsetHeight,
				viewport: horizontal ? window.innerWidth : window.innerHeight,
				elapsed: event.timeStamp - start.start,
			}) === 'close'
		)
			setOpen(false)
	}
	return (
		<Panel
			data-direction={direction}
			{...props}
			style={{ touchAction: horizontal ? 'pan-y' : 'pan-x', ...style }}
			onInteractOutside={event => {
				onInteractOutside?.(event)
				if (!dismissible) event.preventDefault()
			}}
			onEscapeKeyDown={event => {
				onEscapeKeyDown?.(event)
				if (!dismissible) event.preventDefault()
			}}
			onPointerDown={event => {
				onPointerDown?.(event)
				if (!dismissible || event.defaultPrevented || event.button !== 0 || !(event.target instanceof Element)) return
				if (handleOnly && !event.target.closest('[data-slot=drawer-handle]')) return
				if (
					event.target.closest(
						'input,textarea,select,button,a,[contenteditable=true],[data-drawer-no-drag],[data-vaul-no-drag]',
					)
				)
					return
				for (let node: Element | null = event.target; node; node = node.parentElement) {
					if ((horizontal ? node.scrollLeft : node.scrollTop) > 0) return
					if (node === event.currentTarget) break
				}
				gesture.current = {
					x: event.clientX,
					y: event.clientY,
					id: event.pointerId,
					start: event.timeStamp,
					translate: event.currentTarget.style.translate,
					offset: 0,
				}
			}}
			onPointerMove={event => {
				onPointerMove?.(event)
				const start = gesture.current
				if (!start || event.pointerId !== start.id || event.defaultPrevented) return
				const dx = event.clientX - start.x
				const dy = event.clientY - start.y
				const along = sign * (horizontal ? dx : dy)
				if (!start.offset) {
					const intent = dragIntent(along, horizontal ? dy : dx)
					if (intent === 'scroll') gesture.current = null
					if (intent !== 'drag') return
					event.currentTarget.setPointerCapture?.(event.pointerId)
				}
				start.offset = dragOffset(along)
				const shift = sign * start.offset + 'px'
				event.currentTarget.style.translate = horizontal ? shift : '0 ' + shift
			}}
			onPointerUp={event => {
				onPointerUp?.(event)
				finish(event, event.defaultPrevented)
			}}
			onPointerCancel={event => {
				onPointerCancel?.(event)
				finish(event, true)
			}}
		/>
	)
}
const Title: Styled<typeof Native.Title> = part(Native.Title, 'drawer-title')
const Description: Styled<typeof Native.Description> = part(Native.Description, 'drawer-description')
export { Root, Content, Title, Description }
export { Trigger, Close, Actions, Body } from './dialog-parts'
