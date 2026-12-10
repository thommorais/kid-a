import type { JSX } from '@solidjs/web'
import {
	createContext,
	createSignal,
	createUniqueId,
	omit,
	useContext,
	type Accessor,
	type ParentProps,
} from 'solid-js'
import { Button, type ButtonProps } from './button.jsx'
import { createControllable } from './controllable.js'
import { composeEventHandlers } from './events.js'
import { createAnchored, type AnchoredOptions } from './lib/anchored.js'
import { mergeRefs } from './lib/refs.js'

type PopoverContextValue = {
	state: { readonly open: boolean }
	actions: { setOpen: (open: boolean) => void; setTrigger: (element: HTMLElement) => void }
	meta: { readonly id: string; readonly trigger: Accessor<HTMLElement | undefined> }
}

const Context = createContext<PopoverContextValue>()
const usePopover = (): PopoverContextValue => useContext(Context)
const Provider = (props: ParentProps<PopoverContextValue>): JSX.Element => (
	<Context value={props}>{props.children}</Context>
)

type PopoverProps = ParentProps<{
	open?: boolean
	defaultOpen?: boolean
	onOpenChange?: (open: boolean) => void
}>

const Root = (props: PopoverProps): JSX.Element => {
	const id = createUniqueId()
	const [trigger, setTrigger] = createSignal<HTMLElement>()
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
			actions={{ setOpen, setTrigger: element => setTrigger(() => element) }}
			meta={{ id, trigger }}
		>
			{props.children}
		</Provider>
	)
}

type TriggerProps<E extends HTMLElement> = {
	ref: (element: E) => void
	'aria-haspopup': 'dialog'
	'aria-controls': string
	readonly 'aria-expanded': 'true' | 'false'
	readonly 'data-state': 'open' | 'closed'
	onClick: (event: MouseEvent) => void
}

const usePopoverTrigger = <E extends HTMLElement = HTMLElement>(): TriggerProps<E> => {
	const context = usePopover()
	return {
		ref: element => context.actions.setTrigger(element),
		'aria-haspopup': 'dialog',
		'aria-controls': context.meta.id,
		get 'aria-expanded'() {
			return context.state.open ? 'true' : 'false'
		},
		get 'data-state'() {
			return context.state.open ? 'open' : 'closed'
		},
		onClick: () => context.actions.setOpen(!context.state.open),
	}
}

const Trigger = (props: ButtonProps): JSX.Element => {
	const trigger = usePopoverTrigger<HTMLButtonElement>()
	return (
		<Button
			{...omit(props, 'onClick', 'ref')}
			ref={mergeRefs(props.ref, trigger.ref)}
			data-slot='popover-trigger'
			aria-haspopup={trigger['aria-haspopup']}
			aria-controls={trigger['aria-controls']}
			aria-expanded={trigger['aria-expanded']}
			data-state={trigger['data-state']}
			onClick={event => composeEventHandlers(props.onClick, trigger.onClick)(event)}
		/>
	)
}

const Close = (props: ButtonProps): JSX.Element => {
	const context = usePopover()
	return (
		<Button
			{...omit(props, 'onClick')}
			data-slot='popover-close'
			onClick={event =>
				composeEventHandlers(props.onClick, () => {
					context.actions.setOpen(false)
					context.meta.trigger()?.focus()
				})(event)
			}
		/>
	)
}

type PopoverContentProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, 'style'> &
	AnchoredOptions & { style?: JSX.CSSProperties }

const focusInside = (element: HTMLElement) => {
	const target = element.querySelector<HTMLElement>('[autofocus]') ?? element
	target.focus({ preventScroll: true })
}

const Content = (props: PopoverContentProps): JSX.Element => {
	const context = usePopover()
	const anchored = createAnchored({
		open: () => context.state.open,
		anchor: context.meta.trigger,
		options: () => ({
			side: props.side,
			align: props.align,
			sideOffset: props.sideOffset,
			alignOffset: props.alignOffset,
			avoidCollisions: props.avoidCollisions,
			collisionPadding: props.collisionPadding,
		}),
		onOpened: focusInside,
		onDismiss: () => context.actions.setOpen(false),
	})
	return (
		<div
			{...omit(
				props,
				'ref',
				'style',
				'side',
				'align',
				'sideOffset',
				'alignOffset',
				'avoidCollisions',
				'collisionPadding',
			)}
			ref={mergeRefs(props.ref, anchored.ref)}
			data-slot='popover-content'
			id={context.meta.id}
			role='dialog'
			tabindex={-1}
			popover='manual'
			data-state={anchored.state()}
			inert={props.inert || anchored.exiting()}
			data-starting-style={anchored.starting() ? '' : undefined}
			data-ending-style={anchored.exiting() ? '' : undefined}
			data-side={anchored.placement().side}
			data-align={anchored.placement().align}
			style={{ ...anchored.style(), ...props.style }}
		/>
	)
}

const Popover = { Root, Provider, Trigger, Close, Content }

export { Popover, usePopover, usePopoverTrigger }
export type { PopoverContentProps, PopoverContextValue, PopoverProps }
