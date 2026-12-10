import type { JSX } from '@solidjs/web'
import { createContext, createUniqueId, omit, useContext, type ParentProps } from 'solid-js'
import { Button, type ButtonProps } from './button.jsx'
import { createControllable } from './controllable.js'
import { composeEventHandlers } from './events.js'
import { createPresence } from './lib/presence.js'
import { mergeRefs } from './lib/refs.js'
import { part } from './part.jsx'

type CollapsibleContextValue = {
	state: { readonly open: boolean }
	actions: { setOpen: (open: boolean) => void }
	meta: { readonly id: string; readonly disabled: boolean }
}

const Context = createContext<CollapsibleContextValue>()
const useCollapsible = (): CollapsibleContextValue => useContext(Context)
const Provider = (props: ParentProps<CollapsibleContextValue>): JSX.Element => (
	<Context value={props}>{props.children}</Context>
)

type CollapsibleProps = ParentProps<{
	open?: boolean
	defaultOpen?: boolean
	onOpenChange?: (open: boolean) => void
	disabled?: boolean
}>

const Root = (props: CollapsibleProps): JSX.Element => {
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
				get disabled() {
					return props.disabled ?? false
				},
			}}
		>
			{props.children}
		</Provider>
	)
}

const Trigger = (props: ButtonProps): JSX.Element => {
	const context = useCollapsible()
	return (
		<Button
			{...omit(props, 'onClick')}
			data-slot='collapsible-trigger'
			disabled={context.meta.disabled || props.disabled}
			aria-expanded={context.state.open ? 'true' : 'false'}
			aria-controls={context.meta.id}
			onClick={event => composeEventHandlers(props.onClick, () => context.actions.setOpen(!context.state.open))(event)}
		/>
	)
}

const Content = (props: JSX.HTMLAttributes<HTMLDivElement>): JSX.Element => {
	const context = useCollapsible()
	let element: HTMLDivElement | undefined
	const presence = createPresence({
		open: () => context.state.open,
		element: () => element,
		returnFocus: () =>
			[...document.querySelectorAll<HTMLElement>(`[aria-controls="${context.meta.id}"]`)].find(
				trigger => !element?.contains(trigger),
			),
	})
	return (
		<div
			{...omit(props, 'ref')}
			ref={mergeRefs(props.ref, next => {
				element = next
			})}
			id={context.meta.id}
			data-slot='collapsible-content'
			data-state={presence.state()}
			inert={props.inert || presence.exiting()}
			data-starting-style={presence.starting() ? '' : undefined}
			data-ending-style={presence.exiting() ? '' : undefined}
			hidden={!presence.present()}
		/>
	)
}

const Frame = part('div', 'collapsible')
const Collapsible = { Root, Provider, Frame, Trigger, Content }

export { Collapsible, useCollapsible }
export type { CollapsibleContextValue, CollapsibleProps }
