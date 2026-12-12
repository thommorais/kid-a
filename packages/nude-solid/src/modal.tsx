import type { JSX } from '@solidjs/web'
import { createContext, createEffect, createUniqueId, omit, useContext, type ParentProps } from 'solid-js'
import { Button, type ButtonProps } from './button.jsx'
import { createControllable } from './controllable.js'
import { composeEventHandlers } from './events.js'
import { part } from './part.jsx'
import { createDismissLayer } from './lib/dismiss.js'
import { createPresence } from './lib/presence.js'
import { tabbables } from './lib/tabbable.js'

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

const focusInside = (dialog: HTMLDialogElement) => {
	const target: HTMLElement | SVGElement =
		dialog.querySelector<HTMLElement>('[autofocus]') ?? tabbables(dialog)[0] ?? dialog
	target.focus()
	if (document.activeElement !== target) dialog.focus()
}

const activeElement = (): HTMLElement | undefined =>
	document.activeElement instanceof HTMLElement ? document.activeElement : undefined

const createModal = (slot: string) => {
	const Context = createContext<ModalContextValue>()
	const useModal = (): ModalContextValue => useContext(Context)
	const Provider = (props: ParentProps<ModalContextValue>): JSX.Element => (
		<Context value={props}>{props.children}</Context>
	)

	const Root = (props: ModalProps): JSX.Element => {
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
		const context = useModal()
		return (
			<Button
				{...omit(props, 'onClick')}
				data-slot={`${slot}-trigger`}
				aria-haspopup='dialog'
				aria-expanded={context.state.open ? 'true' : 'false'}
				aria-controls={context.meta.id}
				onClick={event => composeEventHandlers(props.onClick, () => context.actions.setOpen(true))(event)}
			/>
		)
	}

	const Close = (props: ButtonProps): JSX.Element => {
		const context = useModal()
		return (
			<Button
				{...omit(props, 'onClick')}
				data-slot={`${slot}-close`}
				onClick={event => composeEventHandlers(props.onClick, () => context.actions.setOpen(false))(event)}
			/>
		)
	}

	const Content = (props: ModalContentProps): JSX.Element => {
		const context = useModal()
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
				data-slot={`${slot}-content`}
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
		const context = useModal()
		return <h2 {...props} data-slot={`${slot}-title`} id={context.meta.titleId} />
	}

	const Description = (props: JSX.HTMLAttributes<HTMLParagraphElement>): JSX.Element => {
		const context = useModal()
		return <p {...props} data-slot={`${slot}-description`} id={context.meta.descriptionId ?? props.id} />
	}

	const Body = part('div', `${slot}-body`)
	const Actions = part('div', `${slot}-actions`)

	return { Root, Provider, Trigger, Close, Content, Title, Description, Body, Actions, useModal }
}

export { createModal }
export type { ModalContentProps, ModalContextValue, ModalProps }
