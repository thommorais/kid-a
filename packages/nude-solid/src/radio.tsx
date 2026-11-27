import type { JSX } from '@solidjs/web'
import { Show, createContext, createUniqueId, omit, onSettled, useContext } from 'solid-js'
import { createControllable } from './controllable.js'
import { composeEventHandlers } from './events.js'
import { part } from './part.jsx'
import { createFormReset } from './lib/form-reset.js'

type RadioContextValue = {
	state: { readonly value: string | null }
	actions: { select: (value: string) => void }
	meta: { readonly name: string; readonly disabled: boolean; readonly required: boolean }
}

const Context = createContext<RadioContextValue>()
const ItemContext = createContext<{ readonly value: string; readonly disabled: boolean }>()
const useRadio = (): RadioContextValue => useContext(Context)

type RadioProps = Omit<JSX.FieldsetHTMLAttributes<HTMLFieldSetElement>, 'onChange' | 'disabled'> & {
	value?: string | null
	defaultValue?: string | null
	onValueChange?: (value: string | null) => void
	required?: boolean
	disabled?: boolean
}

const Provider = (props: RadioContextValue & { children?: JSX.Element }): JSX.Element => (
	<Context value={props}>{props.children}</Context>
)

const Root = (props: RadioProps): JSX.Element => {
	const id = createUniqueId()
	let element: HTMLFieldSetElement | undefined
	const [value, select] = createControllable<string | null>({
		value: () => props.value,
		defaultValue: () => props.defaultValue ?? null,
		onChange: next => props.onValueChange?.(next),
	})
	createFormReset(
		() => element,
		() => {
			select(props.defaultValue ?? null)
			onSettled(() => {
				for (const input of element?.querySelectorAll<HTMLInputElement>('input[type="radio"]') ?? []) {
					if (input.closest('[data-slot="radio"]') === element) input.checked = input.value === value()
				}
			})
		},
	)
	return (
		<Provider
			state={{
				get value() {
					return value()
				},
			}}
			actions={{ select }}
			meta={{
				get name() {
					return typeof props.name === 'string' ? props.name : id
				},
				get disabled() {
					return props.disabled ?? false
				},
				get required() {
					return props.required ?? false
				},
			}}
		>
			<fieldset
				{...omit(props, 'value', 'defaultValue', 'onValueChange', 'required', 'ref')}
				ref={[
					props.ref,
					next => {
						element = next
					},
				]}
				data-slot='radio'
			/>
		</Provider>
	)
}

const Item = (
	props: JSX.LabelHTMLAttributes<HTMLLabelElement> & { value: string; disabled?: boolean },
): JSX.Element => {
	const context = useRadio()
	return (
		<ItemContext
			value={{
				get value() {
					return props.value
				},
				get disabled() {
					return props.disabled || context.meta.disabled
				},
			}}
		>
			<label
				{...omit(props, 'value', 'disabled')}
				data-slot='radio-item'
				data-state={context.state.value === props.value ? 'checked' : 'unchecked'}
			/>
		</ItemContext>
	)
}

type ControlProps = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'type' | 'checked' | 'value'> & {
	onChange?: JSX.EventHandler<HTMLInputElement, Event>
}

const Control = (props: ControlProps): JSX.Element => {
	const context = useRadio()
	const item = useContext(ItemContext)
	return (
		<input
			{...omit(props, 'onChange')}
			type='radio'
			data-slot='radio-control'
			name={context.meta.name}
			value={item.value}
			checked={context.state.value === item.value}
			disabled={item.disabled || props.disabled}
			required={context.meta.required || props.required}
			onChange={event => {
				composeEventHandlers(props.onChange, () => {
					if (event.currentTarget.checked) context.actions.select(item.value)
				})(event)
				event.currentTarget.checked = context.state.value === item.value
			}}
		/>
	)
}

const Indicator = (props: JSX.HTMLAttributes<HTMLSpanElement>): JSX.Element => {
	const context = useRadio()
	const item = useContext(ItemContext)
	return (
		<Show when={context.state.value === item.value}>
			<span {...props} data-slot='radio-indicator' aria-hidden='true' />
		</Show>
	)
}

const Legend = part('legend', 'radio-legend')
const Radio = { Root, Provider, Legend, Item, Control, Indicator }

export { Radio, useRadio }
export type { RadioContextValue, RadioProps }
