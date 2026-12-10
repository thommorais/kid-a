import type { JSX } from '@solidjs/web'
import { createContext, createUniqueId, omit, useContext, type ParentProps } from 'solid-js'
import { Button, type ButtonProps } from './button.jsx'
import { createControllable } from './controllable.js'
import { composeEventHandlers } from './events.js'
import { createPresence } from './lib/presence.js'
import { mergeRefs } from './lib/refs.js'
import { part } from './part.jsx'

type AccordionContextValue = {
	state: { readonly value: readonly string[] }
	actions: { toggle: (value: string) => void }
	meta: { readonly multiple: boolean; readonly disabled: boolean }
}

const Context = createContext<AccordionContextValue>()
const ItemContext = createContext<{ readonly value: string; readonly id: string; readonly disabled: boolean }>()
const useAccordion = (): AccordionContextValue => useContext(Context)
const Provider = (props: ParentProps<AccordionContextValue>): JSX.Element => (
	<Context value={props}>{props.children}</Context>
)

type AccordionProps = ParentProps<{
	value?: readonly string[]
	defaultValue?: readonly string[]
	onValueChange?: (value: readonly string[]) => void
	multiple?: boolean
	disabled?: boolean
}>

const Root = (props: AccordionProps): JSX.Element => {
	const [value, setValue] = createControllable<readonly string[]>({
		value: () => props.value,
		defaultValue: () => props.defaultValue ?? [],
		onChange: next => props.onValueChange?.(next),
	})
	const toggle = (item: string) => {
		if (props.disabled) return
		setValue(current =>
			current.includes(item) ? current.filter(entry => entry !== item) : props.multiple ? [...current, item] : [item],
		)
	}
	return (
		<Provider
			state={{
				get value() {
					return value()
				},
			}}
			actions={{ toggle }}
			meta={{
				get multiple() {
					return props.multiple ?? false
				},
				get disabled() {
					return props.disabled ?? false
				},
			}}
		>
			{props.children}
		</Provider>
	)
}

const Item = (props: JSX.HTMLAttributes<HTMLDivElement> & { value: string; disabled?: boolean }): JSX.Element => {
	const context = useAccordion()
	const id = createUniqueId()
	return (
		<ItemContext
			value={{
				id,
				get value() {
					return props.value
				},
				get disabled() {
					return props.disabled || context.meta.disabled
				},
			}}
		>
			<div
				{...omit(props, 'value', 'disabled')}
				data-slot='accordion-item'
				data-state={context.state.value.includes(props.value) ? 'open' : 'closed'}
			/>
		</ItemContext>
	)
}

const Trigger = (props: ButtonProps): JSX.Element => {
	const context = useAccordion()
	const item = useContext(ItemContext)
	return (
		<Button
			{...omit(props, 'onClick')}
			data-slot='accordion-trigger'
			id={`${item.id}-trigger`}
			aria-controls={`${item.id}-content`}
			aria-expanded={context.state.value.includes(item.value) ? 'true' : 'false'}
			disabled={item.disabled || props.disabled}
			onClick={event => composeEventHandlers(props.onClick, () => context.actions.toggle(item.value))(event)}
		/>
	)
}

const Content = (props: JSX.HTMLAttributes<HTMLDivElement>): JSX.Element => {
	const context = useAccordion()
	const item = useContext(ItemContext)
	let element: HTMLDivElement | undefined
	const presence = createPresence({
		open: () => context.state.value.includes(item.value),
		element: () => element,
		returnFocus: () => document.getElementById(`${item.id}-trigger`),
	})
	return (
		<div
			{...omit(props, 'ref')}
			ref={mergeRefs(props.ref, next => {
				element = next
			})}
			data-slot='accordion-content'
			data-state={presence.state()}
			inert={props.inert || presence.exiting()}
			data-starting-style={presence.starting() ? '' : undefined}
			data-ending-style={presence.exiting() ? '' : undefined}
			id={`${item.id}-content`}
			role='region'
			aria-labelledby={`${item.id}-trigger`}
			hidden={!presence.present()}
		/>
	)
}

const Header = part('h3', 'accordion-header')
const Frame = part('div', 'accordion')
const Accordion = { Root, Provider, Frame, Item, Header, Trigger, Content }

export { Accordion, useAccordion }
export type { AccordionContextValue, AccordionProps }
