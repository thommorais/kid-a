'use client'
import { createRequiredContext } from '@journ/lift/required-context'
import { useControllableState } from '@journ/lift/use-controllable-state'
import {
	createContext,
	useId,
	useLayoutEffect,
	useRef,
	type ComponentPropsWithRef,
	type JSX,
	type ReactNode,
	type RefObject,
} from 'react'
import { Portal as BodyPortal } from '../portal'
import { autoFocus, focusFirst, useLayer, lockScroll, type LayerProps } from './layer'
import { useMergedRef } from './merge-refs'
import { usePresence } from './presence'
import { Slot } from './slot'

type RootProps = {
	children?: ReactNode
	open?: boolean
	defaultOpen?: boolean
	onOpenChange?: (next: boolean) => void
	modal?: boolean
}
type ButtonProps = ComponentPropsWithRef<'button'> & { asChild?: boolean }
type ContentProps = ComponentPropsWithRef<'div'> &
	LayerProps & { asChild?: boolean; forceMount?: boolean; overlay?: ReactNode }
type DialogState = {
	open: boolean
	setOpen: (next: boolean) => void
	modal: boolean
	id: string
	trigger: RefObject<HTMLButtonElement | null>
	alert: boolean
}
const [Context, readDialog] = createRequiredContext<DialogState>('Dialog.Root')
const useDialog = (): DialogState => readDialog()
const LayerContainer: React.Context<RefObject<HTMLElement | null> | null> =
	createContext<RefObject<HTMLElement | null> | null>(null)

const Root = ({
	open,
	defaultOpen = false,
	onOpenChange,
	modal = true,
	children,
	alert = false,
}: RootProps & { alert?: boolean }): JSX.Element => {
	const [value, setOpen] = useControllableState(open, defaultOpen, onOpenChange)
	const id = useId()
	const trigger = useRef<HTMLButtonElement>(null)
	return <Context value={{ id, trigger, open: !!value, setOpen, modal: alert || modal, alert }}>{children}</Context>
}
const Trigger = ({ asChild, ref, onClick, ...props }: ButtonProps): JSX.Element => {
	const { trigger, open, setOpen, id } = useDialog()
	const merged = useMergedRef(trigger, ref)
	const Tag = asChild ? Slot : 'button'
	return (
		<Tag
			type='button'
			ref={merged}
			aria-haspopup='dialog'
			aria-expanded={open}
			aria-controls={id}
			data-state={open ? 'open' : 'closed'}
			{...props}
			onClick={event => {
				onClick?.(event)
				if (!event.defaultPrevented) setOpen(!open)
			}}
		/>
	)
}
const Close = ({ asChild, onClick, ...props }: ButtonProps): JSX.Element => {
	const { setOpen } = useDialog()
	const Tag = asChild ? Slot : 'button'
	return (
		<Tag
			type='button'
			{...props}
			onClick={event => {
				onClick?.(event)
				if (!event.defaultPrevented) setOpen(false)
			}}
		/>
	)
}
const Cancel = (props: ButtonProps): JSX.Element => <Close data-dialog-cancel='' {...props} />
const Title = ({ asChild, ...props }: ComponentPropsWithRef<'h2'> & { asChild?: boolean }): JSX.Element => {
	const Tag = asChild ? Slot : 'h2'
	return <Tag id={useDialog().id + '-title'} {...props} />
}
const Description = ({ asChild, ...props }: ComponentPropsWithRef<'p'> & { asChild?: boolean }): JSX.Element => {
	const Tag = asChild ? Slot : 'p'
	return <Tag id={useDialog().id + '-description'} {...props} />
}
const Portal = ({ children }: { children?: ReactNode }): JSX.Element => <BodyPortal>{children}</BodyPortal>
const Overlay = ({ forceMount, ...props }: ComponentPropsWithRef<'div'> & { forceMount?: boolean }): ReactNode => {
	const { open, modal } = useDialog()
	const ref = useRef<HTMLDivElement>(null)
	const merged = useMergedRef(ref, props.ref)
	const { present, state } = usePresence(open, ref)
	return modal && (present || forceMount) ? (
		<div aria-hidden data-state={state} hidden={!present} {...props} ref={merged} />
	) : null
}
const Content = ({
	asChild,
	forceMount,
	overlay,
	ref,
	onOpenAutoFocus,
	onCloseAutoFocus,
	onEscapeKeyDown,
	onInteractOutside,
	onPointerDownOutside,
	onFocusOutside,
	...props
}: ContentProps): ReactNode => {
	const { open, setOpen, modal, trigger, id, alert } = useDialog()
	const host = useRef<HTMLDialogElement>(null)
	const panel = useRef<HTMLDivElement>(null)
	const merged = useMergedRef(panel, ref)
	const { present, state } = usePresence(open, host)
	const callbacks = useRef({ onOpenAutoFocus, onCloseAutoFocus })
	useLayoutEffect(() => {
		callbacks.current = { onOpenAutoFocus, onCloseAutoFocus }
	})
	useLayer(
		open,
		panel,
		trigger,
		{ onEscapeKeyDown, onInteractOutside, onPointerDownOutside, onFocusOutside },
		() => setOpen(false),
		{ modal, alert },
	)
	useLayoutEffect(() => {
		const dialog = host.current
		const node = panel.current
		if (!present || !dialog || !node) return
		const doc = dialog.ownerDocument
		const opener =
			doc.activeElement instanceof HTMLElement && doc.activeElement !== doc.body ? doc.activeElement : trigger.current
		if (modal && dialog.showModal) dialog.showModal()
		else if (dialog.show) dialog.show()
		else dialog.setAttribute('open', '')
		const unlock = modal ? lockScroll(doc) : undefined
		if (autoFocus(callbacks.current.onOpenAutoFocus)) {
			const target = node.querySelector<HTMLElement>(alert ? '[data-dialog-cancel]' : '[autofocus]')
			if (target) target.focus()
			else focusFirst(node)
		}
		return () => {
			const focused = doc.activeElement
			const restore = modal || focused === doc.body || dialog.contains(focused)
			if (dialog.open) {
				if (dialog.close) dialog.close()
				else dialog.removeAttribute('open')
			}
			unlock?.()
			if (autoFocus(callbacks.current.onCloseAutoFocus) && restore) opener?.focus()
		}
	}, [present, modal, alert, trigger])
	if (!present && !forceMount) return null
	const Tag = asChild ? Slot : 'div'
	return (
		<dialog
			role='presentation'
			ref={host}
			data-nude-dialog=''
			inert={!open}
			style={{
				position: 'fixed',
				inset: 0,
				margin: 0,
				width: '100%',
				height: '100%',
				maxWidth: 'none',
				maxHeight: 'none',
				border: 0,
				padding: 0,
				background: 'transparent',
				color: 'inherit',
				pointerEvents: modal ? 'auto' : 'none',
			}}
			onCancel={event => {
				event.preventDefault()
				if (open) setOpen(false)
			}}
			onClose={event => {
				if (open && !event.currentTarget.open) setOpen(false)
			}}
		>
			<style>{'dialog[data-nude-dialog]::backdrop{background:transparent}'}</style>
			{overlay}
			<LayerContainer value={host}>
				<Tag
					tabIndex={-1}
					role={alert ? 'alertdialog' : 'dialog'}
					aria-modal={modal || undefined}
					aria-labelledby={id + '-title'}
					aria-describedby={id + '-description'}
					id={id}
					data-state={state}
					{...props}
					style={{ pointerEvents: 'auto', ...props.style }}
					ref={merged}
				/>
			</LayerContainer>
		</dialog>
	)
}
export { Root, Trigger, Close, Cancel, Portal, Content, Overlay, Title, Description, LayerContainer, useDialog }
export type { RootProps, ButtonProps, ContentProps }
