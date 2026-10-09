'use client'

import { datePlaceholder, formatDate, parseDate } from '@journ/fitter-happier/parse-date'
import { createRequiredContext } from '@journ/lift/required-context'
import { useControllableState } from '@journ/lift/use-controllable-state'
import { useState, type ReactNode, type JSX } from 'react'
import { Input } from './input'
import { commitOn } from './lib/commit-on'
import type { Styled } from './styled'

type DateInputContextValue = {
	text: string
	invalid: boolean
	locale: string
	setText: (text: string) => void
	commit: () => void
}

const [DateInputContext, useDateInput] = createRequiredContext<DateInputContextValue>('DateInput.Root')

type RootProps = {
	value?: Date | null
	defaultValue?: Date | null
	onValueChange?: (date: Date | null) => void
	locale?: string
	children?: ReactNode
}

/** Holds the typed text and commits a real date on blur or Enter. */
const Root = ({ value, defaultValue = null, onValueChange, locale = 'en', children }: RootProps): JSX.Element => {
	const [date, setDate] = useControllableState<Date | null>(value, defaultValue, onValueChange)
	const [text, setText] = useState(date ? formatDate(date, locale) : '')
	const [invalid, setInvalid] = useState(false)

	const commit = () => {
		const parsed = parseDate(text, locale)
		if (text.trim() && !parsed) {
			setInvalid(true)
			return
		}
		setInvalid(false)
		setText(parsed ? formatDate(parsed, locale) : '')
		setDate(parsed)
	}

	return (
		<DateInputContext value={{ text, invalid, locale, setText: next => (setInvalid(false), setText(next)), commit }}>
			{children}
		</DateInputContext>
	)
}

const Field: Styled<typeof Input> = ({ onBlur, onKeyDown, ...props }) => {
	const { text, invalid, locale, setText, commit } = useDateInput()

	return (
		<Input
			data-slot='date-input'
			inputMode='numeric'
			autoComplete='off'
			placeholder={datePlaceholder(locale)}
			aria-invalid={invalid || undefined}
			{...props}
			value={text}
			onChange={event => setText(event.target.value)}
			{...commitOn(commit, { onBlur, onKeyDown })}
		/>
	)
}

export { Root, Field }
export type { RootProps }
