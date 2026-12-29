import { datePlaceholder, formatDate, parseDate } from '@journ/fitter-happier/parse-date'
import type { JSX } from '@solidjs/web'
import { createContext, createMemo, createSignal, omit, useContext, type ParentProps } from 'solid-js'
import { createControllable } from './controllable.js'
import { composeEventHandlers } from './events.js'

type DateInputContextValue = {
	state: { readonly text: string; readonly invalid: boolean }
	actions: { setText: (text: string) => void; commit: () => void }
	meta: { readonly locale: string }
}

const Context = createContext<DateInputContextValue | null>(null, { name: 'DateInput.Root' })

const useDateInput = (): DateInputContextValue => {
	const value = useContext(Context)
	if (value === null) throw new Error('Must be rendered inside DateInput.Root')
	return value
}

type DateInputProps = ParentProps<{
	value?: Date | null
	defaultValue?: Date | null
	onValueChange?: (date: Date | null) => void
	locale?: string
}>

type Draft = { text: string; invalid: boolean; timestamp: number | undefined; locale: string }

const Root = (props: DateInputProps): JSX.Element => {
	const locale = () => props.locale ?? 'en'
	const [date, setDate] = createControllable<Date | null>({
		value: () => props.value,
		defaultValue: () => props.defaultValue ?? null,
		equals: (a, b) => a?.getTime() === b?.getTime(),
		onChange: next => props.onValueChange?.(next),
	})
	const [draft, setDraft] = createSignal<Draft | null>(null)
	const current = createMemo(() => {
		const edit = draft()
		return edit && edit.timestamp === date()?.getTime() && edit.locale === locale() ? edit : null
	})
	const text = () => current()?.text ?? (date() ? formatDate(date() as Date, locale()) : '')

	const commit = () => {
		const edit = current()
		if (!edit) return
		const parsed = parseDate(edit.text, locale())
		if (edit.text.trim() && !parsed) {
			setDraft({ ...edit, invalid: true })
			return
		}
		setDraft(null)
		setDate(parsed)
	}

	return (
		<Context
			value={{
				state: {
					get text() {
						return text()
					},
					get invalid() {
						return current()?.invalid ?? false
					},
				},
				actions: {
					setText: next => setDraft({ text: next, invalid: false, timestamp: date()?.getTime(), locale: locale() }),
					commit,
				},
				meta: {
					get locale() {
						return locale()
					},
				},
			}}
		>
			{props.children}
		</Context>
	)
}

type DateInputFieldProps = Omit<
	JSX.InputHTMLAttributes<HTMLInputElement>,
	'value' | 'onInput' | 'onBlur' | 'onKeyDown'
> & {
	onInput?: JSX.EventHandler<HTMLInputElement, InputEvent>
	onBlur?: JSX.EventHandler<HTMLInputElement, FocusEvent>
	onKeyDown?: JSX.EventHandler<HTMLInputElement, KeyboardEvent>
}

const Field = (props: DateInputFieldProps): JSX.Element => {
	const context = useDateInput()
	return (
		<input
			inputmode='numeric'
			autocomplete='off'
			placeholder={datePlaceholder(context.meta.locale)}
			{...omit(props, 'onInput', 'onBlur', 'onKeyDown')}
			data-slot='date-input'
			aria-invalid={context.state.invalid ? 'true' : undefined}
			value={context.state.text}
			onInput={event =>
				composeEventHandlers(props.onInput, () => context.actions.setText(event.currentTarget.value))(event)
			}
			onBlur={event => composeEventHandlers(props.onBlur, () => context.actions.commit())(event)}
			onKeyDown={event =>
				composeEventHandlers(props.onKeyDown, () => {
					if (event.key === 'Enter') context.actions.commit()
				})(event)
			}
		/>
	)
}

const DateInput = { Root, Field }

export { DateInput, useDateInput }
export type { DateInputContextValue, DateInputFieldProps, DateInputProps }
