import type { JSX } from '@solidjs/web'
import {
	Show,
	createContext,
	createSignal,
	createUniqueId,
	omit,
	untrack,
	useContext,
	type ParentProps,
} from 'solid-js'
import { composeEventHandlers } from './events.js'
import { part } from './part.jsx'

type FormValues = Record<string, string>
type FormErrors = Partial<Record<string, string>>
type FormContextValue = {
	state: {
		readonly values: FormValues
		readonly errors: FormErrors
		readonly submitting: boolean
		readonly touched: Readonly<Record<string, boolean>>
	}
	actions: {
		setValue: (name: string, value: string) => void
		touch: (name: string) => void
		submit: () => Promise<void>
		reset: () => void
	}
	meta: Record<string, never>
}
type FormOptions<T extends FormValues> = {
	defaultValues: T
	validate?: (values: T) => FormErrors
	onSubmit: (values: T) => void | Promise<void>
}
const createForm = <T extends FormValues>(options: FormOptions<T>): FormContextValue => {
	const defaults = untrack(() => ({ ...options.defaultValues }))
	let draft: FormValues = { ...defaults }
	const [values, setValues] = createSignal<FormValues>(draft)
	const [errors, setErrors] = createSignal<FormErrors>({})
	const [touched, setTouched] = createSignal<Record<string, boolean>>({})
	const [submitting, setSubmitting] = createSignal(false)
	let busy = false
	let submitted = false
	const validate = (next: FormValues) => options.validate?.(next as T) ?? {}
	return {
		state: {
			get values() {
				return values()
			},
			get errors() {
				return errors()
			},
			get touched() {
				return touched()
			},
			get submitting() {
				return submitting()
			},
		},
		actions: {
			setValue: (name, value) => {
				draft = { ...draft, [name]: value }
				setValues(draft)
				if (submitted || touched()[name]) setErrors(validate(draft))
			},
			touch: name => {
				setTouched(current => ({ ...current, [name]: true }))
				setErrors(validate(draft))
			},
			submit: async () => {
				if (busy) return
				submitted = true
				const next = validate(draft)
				setErrors(next)
				if (Object.values(next).some(Boolean)) return
				busy = true
				setSubmitting(true)
				try {
					await options.onSubmit({ ...draft } as T)
				} finally {
					busy = false
					setSubmitting(false)
				}
			},
			reset: () => {
				if (busy) return
				submitted = false
				draft = { ...defaults }
				setValues(draft)
				setErrors({})
				setTouched({})
			},
		},
		meta: {},
	}
}
const Context = createContext<FormContextValue>()
const useForm = (): FormContextValue => useContext(Context)
const Provider = (props: ParentProps<FormContextValue>): JSX.Element => (
	<Context value={props}>{props.children}</Context>
)
const Root = <T extends FormValues>(props: ParentProps<FormOptions<T>>): JSX.Element => {
	const form = createForm(props)
	return <Provider {...form}>{props.children}</Provider>
}
type FrameProps = Omit<JSX.FormHTMLAttributes<HTMLFormElement>, 'onSubmit' | 'onReset'> & {
	onSubmit?: JSX.EventHandler<HTMLFormElement, SubmitEvent>
	onReset?: JSX.EventHandler<HTMLFormElement, Event>
	onError?: (error: unknown) => void
}
const Frame = (props: FrameProps): JSX.Element => {
	const form = useForm()
	return (
		<form
			{...omit(props, 'onSubmit', 'onReset', 'onError')}
			data-slot='form'
			aria-busy={form.state.submitting ? 'true' : undefined}
			onSubmit={event =>
				composeEventHandlers(props.onSubmit, () => {
					event.preventDefault()
					void form.actions.submit().catch(error => {
						if (props.onError) props.onError(error)
						else reportError(error)
					})
				})(event)
			}
			onReset={event =>
				composeEventHandlers(props.onReset, () => {
					event.preventDefault()
					form.actions.reset()
				})(event)
			}
		/>
	)
}
type FormFieldContextValue = {
	state: { readonly value: string; readonly error?: string; readonly touched: boolean }
	actions: { setValue: (value: string) => void; blur: () => void }
	meta: { readonly name: string; readonly id: string; readonly descriptionId?: string; readonly errorId: string }
}
const FieldContext = createContext<FormFieldContextValue>()
const useFormField = (): FormFieldContextValue => useContext(FieldContext)
const FieldProvider = (props: ParentProps<FormFieldContextValue>): JSX.Element => (
	<FieldContext value={props}>{props.children}</FieldContext>
)
const Field = (props: ParentProps<{ name: string; id?: string; descriptionId?: string }>): JSX.Element => {
	const form = useForm()
	const id = createUniqueId()
	return (
		<FieldProvider
			state={{
				get value() {
					return form.state.values[props.name] ?? ''
				},
				get error() {
					return form.state.errors[props.name]
				},
				get touched() {
					return form.state.touched[props.name] ?? false
				},
			}}
			actions={{
				setValue: value => form.actions.setValue(props.name, value),
				blur: () => form.actions.touch(props.name),
			}}
			meta={{
				get name() {
					return props.name
				},
				get id() {
					return props.id ?? id
				},
				get descriptionId() {
					return props.descriptionId
				},
				get errorId() {
					return `${props.id ?? id}-error`
				},
			}}
		>
			{props.children}
		</FieldProvider>
	)
}
const Item = part('div', 'form-item')
const Label = (props: JSX.LabelHTMLAttributes<HTMLLabelElement>): JSX.Element => {
	const field = useFormField()
	return <label {...props} data-slot='form-label' for={field.meta.id} />
}
type ControlProps = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, 'onInput' | 'onBlur'> & {
	onInput?: JSX.EventHandler<HTMLInputElement, InputEvent>
	onBlur?: JSX.EventHandler<HTMLInputElement, FocusEvent>
}
const Control = (props: ControlProps): JSX.Element => {
	const field = useFormField()
	return (
		<input
			{...omit(props, 'onInput', 'onBlur')}
			data-slot='form-control'
			id={field.meta.id}
			name={field.meta.name}
			value={field.state.value}
			aria-invalid={field.state.error ? 'true' : undefined}
			aria-describedby={
				[props['aria-describedby'], field.meta.descriptionId, field.state.error ? field.meta.errorId : undefined]
					.filter(Boolean)
					.join(' ') || undefined
			}
			onInput={event =>
				composeEventHandlers(props.onInput, () => field.actions.setValue(event.currentTarget.value))(event)
			}
			onBlur={event => composeEventHandlers(props.onBlur, field.actions.blur)(event)}
		/>
	)
}
const Description = (props: JSX.HTMLAttributes<HTMLParagraphElement>): JSX.Element => {
	const field = useFormField()
	return <p {...props} data-slot='form-description' id={field.meta.descriptionId ?? props.id} />
}
const FieldError = (props: JSX.HTMLAttributes<HTMLParagraphElement>): JSX.Element => {
	const field = useFormField()
	return (
		<Show when={field.state.error}>
			<p {...props} data-slot='form-error' id={field.meta.errorId} role='alert'>
				{props.children ?? field.state.error}
			</p>
		</Show>
	)
}
const Form = { Root, Provider, Frame, Field, FieldProvider, Item, Label, Control, Description, Error: FieldError }
export { Form, createForm, useForm, useFormField }
export type {
	FormContextValue,
	FormFieldContextValue,
	FormValues,
	FormErrors,
	FormOptions,
	FrameProps as FormFrameProps,
}
