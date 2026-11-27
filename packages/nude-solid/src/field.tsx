import type { JSX } from '@solidjs/web'
import { Show, createContext, createUniqueId, omit, useContext, type ParentProps } from 'solid-js'
import { part } from './part.jsx'

type FieldContextValue = {
	state: { readonly invalid: boolean; readonly disabled: boolean; readonly required: boolean }
	meta: { readonly id: string; readonly descriptionId?: string; readonly errorId?: string }
}

const Context = createContext<FieldContextValue>()
const useField = (): FieldContextValue => useContext(Context)
const Provider = (props: ParentProps<FieldContextValue>): JSX.Element => (
	<Context value={props}>{props.children}</Context>
)

type FieldProps = JSX.HTMLAttributes<HTMLDivElement> & {
	invalid?: boolean
	disabled?: boolean
	required?: boolean
	descriptionId?: string
	errorId?: string
}

const Root = (props: FieldProps): JSX.Element => {
	const id = createUniqueId()
	return (
		<Provider
			state={{
				get invalid() {
					return props.invalid ?? false
				},
				get disabled() {
					return props.disabled ?? false
				},
				get required() {
					return props.required ?? false
				},
			}}
			meta={{
				get id() {
					return typeof props.id === 'string' ? props.id : id
				},
				get descriptionId() {
					return props.descriptionId
				},
				get errorId() {
					return props.errorId
				},
			}}
		>
			<div
				{...omit(props, 'invalid', 'disabled', 'required', 'descriptionId', 'errorId', 'id')}
				data-slot='field'
				data-invalid={props.invalid || undefined}
				data-disabled={props.disabled || undefined}
			/>
		</Provider>
	)
}

const Label = (props: JSX.LabelHTMLAttributes<HTMLLabelElement>): JSX.Element => {
	const field = useField()
	return <label {...props} data-slot='field-label' for={field.meta.id} />
}

const Control = (props: JSX.InputHTMLAttributes<HTMLInputElement>): JSX.Element => {
	const field = useField()
	return (
		<input
			{...props}
			data-slot='field-control'
			id={field.meta.id}
			disabled={field.state.disabled || props.disabled}
			required={field.state.required || props.required}
			aria-invalid={field.state.invalid ? 'true' : undefined}
			aria-describedby={
				[props['aria-describedby'], field.meta.descriptionId, field.state.invalid ? field.meta.errorId : undefined]
					.filter(Boolean)
					.join(' ') || undefined
			}
		/>
	)
}

const Description = (props: JSX.HTMLAttributes<HTMLParagraphElement>): JSX.Element => {
	const field = useField()
	return <p {...props} data-slot='field-description' id={field.meta.descriptionId ?? props.id} />
}

const FieldError = (props: JSX.HTMLAttributes<HTMLParagraphElement>): JSX.Element => {
	const field = useField()
	return (
		<Show when={field.state.invalid}>
			<p {...props} data-slot='field-error' id={field.meta.errorId ?? props.id} role='alert' />
		</Show>
	)
}

const Frame = part('div', 'field-frame')
const Action = part('div', 'field-action')
const Field = { Root, Provider, Label, Control, Description, Error: FieldError, Frame, Action }

export { Field, useField }
export type { FieldContextValue, FieldProps }
