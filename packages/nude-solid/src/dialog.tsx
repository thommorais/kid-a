import type { JSX } from '@solidjs/web'
import { createContext, createEffect, createUniqueId, omit, useContext, type ParentProps } from 'solid-js'
import { Button, type ButtonProps } from './button.jsx'
import { createControllable } from './controllable.js'
import { composeEventHandlers } from './events.js'
import { createDismissLayer } from './lib/dismiss.js'
import { createPresence } from './lib/presence.js'
import { tabbables } from './lib/tabbable.js'
import { part } from './part.jsx'

type DialogContextValue = {
	state: { readonly open: boolean }
	actions: { setOpen: (open: boolean) => void }
	meta: { readonly id: string; readonly titleId: string; readonly descriptionId?: string; readonly modal: boolean }
}

const Context = createContext<DialogContextValue>()
const useDialog = (): DialogContextValue => useContext(Context)
const Provider = (props: ParentProps<DialogContextValue>): JSX.Element => (
	<Context value={props}>{props.children}</Context>
)

type DialogProps = ParentProps<{
	open?: boolean
	defaultOpen?: boolean
	onOpenChange?: (open: boolean) => void
	modal?: boolean
	descriptionId?: string
}>

const Root = (props: DialogProps): JSX.Element => {
	const id = createUniqueId()
	const [open, setOpen] = createControllable({
		value: () => props.open,
		defaultValue: () => props.defaultOpen ?? false,
		onChange: next => props.onOpenChange?.(next),
	})
	return (
		<Provider
			state={{
				get open() {
					return open()
				},
			}}
			actions={{ setOpen }}
			meta={{
				id,
				titleId: `${id}-title`,
				get descriptionId() {
					return props.descriptionId
				},
				get modal() {
					return props.modal ?? true
				},
			}}
		>
			{props.children}
		</Provider>
	)
}

const Trigger = (props: ButtonProps): JSX.Element => {
	const context = useDialog()
	return (
		<Button
			{...omit(props, 'onClick')}
			data-slot='dialog-trigger'
			aria-haspopup='dialog'
			aria-expanded={context.state.open ? 'true' : 'false'}
			aria-controls={context.meta.id}
			onClick={event => composeEventHandlers(props.onClick, () => context.actions.setOpen(true))(event)}
		/>
	)
}

const Close = (props: ButtonProps): JSX.Element => {
	const context = useDialog()
	return (
		<Button
			{...omit(props, 'onClick')}
			data-slot='dialog-close'
			onClick={event => composeEventHandlers(props.onClick, () => context.actions.setOpen(false))(event)}
		/>
	)
}

type DialogContentProps = Omit<JSX.DialogHtmlAttributes<HTMLDialogElement>, 'open' | 'onCancel' | 'onClose'> & {
	onCancel?: JSX.EventHandler<HTMLDialogElement, Event>
	onClose?: JSX.EventHandler<HTMLDialogElement, Event>
}

const focusInside = (dialog: HTMLDialogElement) => {
	const target: HTMLElement | SVGElement =
		dialog.querySelector<HTMLElement>('[autofocus]') ?? tabbables(dialog)[0] ?? dialog
	target.focus()
	if (document.activeElement !== target) dialog.focus()
}

const activeElement = (): HTMLElement | undefined =>
	document.activeElement instanceof HTMLElement ? document.activeElement : undefined

const Content = (props: DialogContentProps): JSX.Element => {
	const context = useDialog()
	let element: HTMLDialogElement | undefined
	let wantPresent = false
	let opener: HTMLElement | undefined
	let shown = false
	const presence = createPresence({
		open: () => context.state.open,
		element: () => element,
		returnFocus: () => (context.meta.modal ? undefined : opener),
	})
	createDismissLayer({
		open: () => context.state.open,
		present: presence.present,
		exiting: presence.exiting,
		element: () => element,
		onDismiss: () => context.actions.setOpen(false),
		escape: () => (context.meta.modal ? 'native' : 'pass'),
		outsidePress: false,
		replaces: () => context.meta.modal,
		replaceable: false,
		syncNativeClose: false,
	})
	createEffect(
		() => ({ open: context.state.open, present: presence.present(), modal: context.meta.modal }),
		state => {
			wantPresent = state.present
			if (!element?.isConnected) return
			if (state.open && !element.open) {
				opener = activeElement()
				if (state.modal) element.showModal()
				else element.show()
			} else if (state.open && !shown) {
				const active = activeElement()
				if (active && active !== document.body && !element.contains(active)) opener = active
				focusInside(element)
			} else if (!state.present && element.open) {
				// Some DOMs fire `close` synchronously; deferring keeps its handler's reads out of this effect.
				const dialog = element
				queueMicrotask(() => {
					if (!wantPresent && dialog.open) dialog.close()
				})
			}
			shown = state.open
		},
	)
	return (
		<dialog
			{...omit(props, 'ref', 'onCancel', 'onClose')}
			ref={[
				props.ref,
				next => {
					element = next
				},
			]}
			data-slot='dialog-content'
			data-state={presence.state()}
			inert={props.inert || presence.exiting()}
			data-starting-style={presence.starting() ? '' : undefined}
			data-ending-style={presence.exiting() ? '' : undefined}
			id={context.meta.id}
			aria-labelledby={context.meta.titleId}
			aria-describedby={context.meta.descriptionId ?? props['aria-describedby']}
			onCancel={event => {
				composeEventHandlers(props.onCancel, () => {
					event.preventDefault()
					context.actions.setOpen(false)
				})(event)
			}}
			onClose={event => {
				composeEventHandlers(props.onClose, () => {
					if (context.state.open && !event.currentTarget.open) context.actions.setOpen(false)
				})(event)
			}}
		/>
	)
}

const Title = (props: JSX.HTMLAttributes<HTMLHeadingElement>): JSX.Element => {
	const context = useDialog()
	return <h2 {...props} data-slot='dialog-title' id={context.meta.titleId} />
}

const Description = (props: JSX.HTMLAttributes<HTMLParagraphElement>): JSX.Element => {
	const context = useDialog()
	return <p {...props} data-slot='dialog-description' id={context.meta.descriptionId ?? props.id} />
}

const Body = part('div', 'dialog-body')
const Actions = part('div', 'dialog-actions')
const Dialog = { Root, Provider, Trigger, Close, Content, Title, Description, Body, Actions }

export { Dialog, useDialog }
export type { DialogContextValue, DialogProps, DialogContentProps }
