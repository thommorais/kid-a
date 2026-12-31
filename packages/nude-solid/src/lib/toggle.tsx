import type { JSX } from '@solidjs/web'
import { Show, createContext, createUniqueId, omit, onSettled, useContext, type ParentProps } from 'solid-js'
import { createControllable } from '../controllable.js'
import { composeEventHandlers } from '../events.js'
import { createFormReset } from './form-reset.js'

type ToggleContextValue = {
	state: { readonly checked: boolean }
	actions: { setChecked: (checked: boolean) => void; reset?: () => void }
	meta: {
		readonly disabled: boolean
		readonly required: boolean
		readonly name?: string
		readonly value?: string
		readonly id: string
	}
}

type ToggleProps = Omit<JSX.LabelHTMLAttributes<HTMLLabelElement>, 'onChange'> & {
	checked?: boolean
	defaultChecked?: boolean
	onCheckedChange?: (checked: boolean) => void
	disabled?: boolean
	required?: boolean
	name?: string
	value?: string
}

type ToggleControlProps = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'checked' | 'type'> & {
	onChange?: JSX.EventHandler<HTMLInputElement, Event>
}

const createToggleContext = (slot: 'checkbox' | 'switch') => {
	const Context = createContext<ToggleContextValue>()
	const useToggle = (): ToggleContextValue => useContext(Context)
	const Provider = (props: ParentProps<ToggleContextValue>): JSX.Element => (
		<Context value={props}>{props.children}</Context>
	)
	return { slot, Provider, useToggle }
}

type ToggleContext = ReturnType<typeof createToggleContext>

const toggleRoot =
	({ slot, Provider }: ToggleContext) =>
	(props: ToggleProps): JSX.Element => {
		const id = createUniqueId()
		const [checked, setChecked] = createControllable({
			value: () => props.checked,
			defaultValue: () => props.defaultChecked ?? false,
			onChange: next => props.onCheckedChange?.(next),
		})
		return (
			<Provider
				state={{
					get checked() {
						return checked()
					},
				}}
				actions={{ setChecked, reset: () => setChecked(props.defaultChecked ?? false) }}
				meta={{
					id,
					get disabled() {
						return props.disabled ?? false
					},
					get required() {
						return props.required ?? false
					},
					get name() {
						return props.name
					},
					get value() {
						return props.value
					},
				}}
			>
				<label
					{...omit(props, 'checked', 'defaultChecked', 'onCheckedChange', 'disabled', 'required', 'name', 'value')}
					data-slot={slot}
					data-state={checked() ? 'checked' : 'unchecked'}
					data-disabled={props.disabled || undefined}
				/>
			</Provider>
		)
	}

const toggleControl =
	({ slot, useToggle }: ToggleContext) =>
	(props: ToggleControlProps): JSX.Element => {
		const context = useToggle()
		let element: HTMLInputElement | undefined
		createFormReset(
			() => element,
			() => {
				context.actions.reset?.()
				onSettled(() => {
					if (element) element.checked = context.state.checked
				})
			},
		)
		return (
			<input
				{...omit(props, 'onChange', 'ref')}
				ref={[
					props.ref,
					next => {
						element = next
					},
				]}
				type='checkbox'
				role={slot === 'switch' ? 'switch' : undefined}
				data-slot={`${slot}-control`}
				id={context.meta.id}
				name={context.meta.name}
				value={context.meta.value}
				disabled={context.meta.disabled || props.disabled}
				required={context.meta.required || props.required}
				checked={context.state.checked}
				onChange={event => {
					composeEventHandlers(props.onChange, () => context.actions.setChecked(event.currentTarget.checked))(event)
					event.currentTarget.checked = context.state.checked
				}}
			/>
		)
	}

const toggleIndicator =
	({ slot, useToggle }: ToggleContext) =>
	(props: JSX.HTMLAttributes<HTMLSpanElement>): JSX.Element => {
		const context = useToggle()
		return (
			<Show when={context.state.checked}>
				<span {...props} data-slot={`${slot}-indicator`} aria-hidden='true' />
			</Show>
		)
	}

const toggleThumb =
	({ slot, useToggle }: ToggleContext) =>
	(props: JSX.HTMLAttributes<HTMLSpanElement>): JSX.Element => {
		const context = useToggle()
		return (
			<span
				{...props}
				data-slot={`${slot}-thumb`}
				data-state={context.state.checked ? 'checked' : 'unchecked'}
				aria-hidden='true'
			/>
		)
	}

export { createToggleContext, toggleRoot, toggleControl, toggleIndicator, toggleThumb }
export type { ToggleContextValue, ToggleControlProps, ToggleProps }
