'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
	type ComponentPropsWithRef,
	type JSX,
	type KeyboardEvent,
	type MouseEvent,
	type RefObject,
} from 'react'
import { flushSync } from 'react-dom'
import { mergeRefs } from './lib/merge-refs'
import { part } from './lib/part'
import { visuallyHidden } from './lib/visually-hidden'
import type { Styled } from './styled'

type Control = HTMLInputElement | HTMLTextAreaElement

type ControlSnapshot = {
	value: string
	maxLength: number | null
	disabled: boolean
	readOnly: boolean
}

type InputGroupContextValue = {
	state: ControlSnapshot & { revealed: boolean }
	actions: {
		/** Reads the control again. Parts call it after the control changes. */
		sync: () => void
		reveal: (revealed: boolean) => void
	}
	meta: {
		control: RefObject<Control | null>
		/** Set by `InputGroup.Clear`. Escape in the control calls it. */
		clear: RefObject<(() => void) | null>
	}
}

const [InputGroupContext, useInputGroupContext] = createRequiredContext<InputGroupContextValue>('InputGroup.Root')
const useInputGroup: () => InputGroupContextValue = useInputGroupContext

const emptySnapshot: ControlSnapshot = { value: '', maxLength: null, disabled: false, readOnly: false }

const readControl = (control: Control | null): ControlSnapshot =>
	control
		? {
				value: control.value,
				maxLength: control.maxLength > 0 ? control.maxLength : null,
				disabled: control.disabled,
				readOnly: control.readOnly,
			}
		: emptySnapshot

const sameSnapshot = (a: ControlSnapshot, b: ControlSnapshot): boolean =>
	a.value === b.value && a.maxLength === b.maxLength && a.disabled === b.disabled && a.readOnly === b.readOnly

const Root = (props: ComponentPropsWithRef<'div'>): JSX.Element => {
	const control = useRef<Control | null>(null)
	const clear = useRef<(() => void) | null>(null)
	const [snapshot, setSnapshot] = useState(emptySnapshot)
	const [revealed, reveal] = useState(false)

	const sync = useCallback(() => {
		const next = readControl(control.current)
		setSnapshot(previous => (sameSnapshot(previous, next) ? previous : next))
	}, [])

	return (
		<InputGroupContext
			value={{ state: { ...snapshot, revealed }, actions: { sync, reveal }, meta: { control, clear } }}
		>
			<div data-slot='input-group' role='group' data-filled={snapshot.value ? '' : undefined} {...props} />
		</InputGroupContext>
	)
}

/** Keeps the group's snapshot of the control current: after renders, typing, form reset and form submit. */
const useControlSync = (
	{ actions, meta }: InputGroupContextValue,
	props: {
		value?: unknown
		disabled?: boolean | undefined
		readOnly?: boolean | undefined
		maxLength?: number | undefined
	},
) => {
	const { sync, reveal } = actions
	const { control } = meta

	useLayoutEffect(sync, [sync, props.value, props.disabled, props.readOnly, props.maxLength])

	useEffect(() => {
		const element = control.current
		if (!element) return

		const form = element.form
		let timer: ReturnType<typeof setTimeout> | undefined
		// The form writes the reset values after the reset event, so the group reads them on the next task.
		const onReset = () => {
			clearTimeout(timer)
			timer = setTimeout(sync)
		}
		// The password must be hidden before the browser reads the form, so this state change cannot wait.
		const onSubmit = () => flushSync(() => reveal(false))
		const onInput = (event: Event) => {
			if (event.target === element) sync()
		}

		window.addEventListener('input', onInput)
		form?.addEventListener('reset', onReset)
		form?.addEventListener('submit', onSubmit)

		return () => {
			window.removeEventListener('input', onInput)
			form?.removeEventListener('reset', onReset)
			form?.removeEventListener('submit', onSubmit)
			clearTimeout(timer)
		}
	}, [control, sync, reveal])
}

const clearOnEscape = (event: KeyboardEvent<Control>, { meta }: InputGroupContextValue) => {
	if (
		event.key !== 'Escape' ||
		event.defaultPrevented ||
		event.nativeEvent.isComposing ||
		!meta.clear.current ||
		!event.currentTarget.value ||
		event.currentTarget.readOnly
	)
		return

	event.preventDefault()
	event.stopPropagation()
	meta.clear.current()
}

const Input = ({ ref, type, onKeyDown, ...props }: ComponentPropsWithRef<'input'>): JSX.Element => {
	const context = useInputGroup()
	useControlSync(context, props)

	return (
		<input
			data-slot='input-group-control'
			ref={mergeRefs(context.meta.control, ref)}
			type={type === 'password' && context.state.revealed ? 'text' : type}
			onKeyDown={event => {
				onKeyDown?.(event)
				clearOnEscape(event, context)
			}}
			{...props}
		/>
	)
}

const Textarea = ({ ref, onKeyDown, ...props }: ComponentPropsWithRef<'textarea'>): JSX.Element => {
	const context = useInputGroup()
	useControlSync(context, props)

	return (
		<textarea
			data-slot='input-group-control'
			ref={mergeRefs(context.meta.control, ref)}
			onKeyDown={event => {
				onKeyDown?.(event)
				clearOnEscape(event, context)
			}}
			{...props}
		/>
	)
}

const interactive = 'button, a, input, textarea, select, [tabindex]'

/** A press on the addon's empty space or text moves focus to the control, as a press on the field itself would. */
const focusControl = (event: MouseEvent<HTMLDivElement>, control: Control | null) => {
	if ((event.target as HTMLElement).closest(interactive)) return
	if (!control || control.disabled) return

	event.preventDefault()
	control.focus()
}

type AddonProps = ComponentPropsWithRef<'div'> & {
	align?: 'inline-start' | 'inline-end' | 'block-start' | 'block-end'
}

const Addon = ({ align = 'inline-start', onMouseDown, ...props }: AddonProps): JSX.Element => {
	const { meta } = useInputGroup()

	return (
		<div
			data-slot='input-group-addon'
			role='group'
			data-align={align}
			onMouseDown={event => {
				onMouseDown?.(event)
				if (!event.defaultPrevented) focusControl(event, meta.control.current)
			}}
			{...props}
		/>
	)
}

const Text: Styled<'span'> = part('span', 'input-group-text')
const Button: Styled<'button'> = part('button', 'input-group-button', { type: 'button' })

/**
 * Writes a value as if the user typed it, so undo history and React's change handler both see it.
 * `execCommand` is deprecated but still the only way to keep undo history. The setter is the fallback.
 */
const setControlValue = (element: Control, value: string) => {
	element.focus()
	element.select()
	let done = false
	try {
		done =
			typeof document.execCommand === 'function' && document.execCommand(value ? 'insertText' : 'delete', false, value)
	} catch {
		done = false
	}
	if (done && element.value === value) return

	const prototype = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
	Object.getOwnPropertyDescriptor(prototype, 'value')?.set?.call(element, value)
	element.dispatchEvent(new Event('input', { bubbles: true }))
}

type ClearProps = ComponentPropsWithRef<'button'> & { onClear?: () => void }

/** Empties the control. Present only while there is text to clear, and out of the tab order because Escape does the same. */
const Clear = ({ onClear, onClick, onMouseDown, 'aria-label': label = 'Clear', ...props }: ClearProps): JSX.Element => {
	const { state, meta } = useInputGroup()
	const visible = Boolean(state.value && !state.disabled && !state.readOnly)
	const { control, clear: clearHandler } = meta

	const clear = useCallback(() => {
		if (!control.current) return
		setControlValue(control.current, '')
		onClear?.()
	}, [control, onClear])

	useLayoutEffect(() => {
		clearHandler.current = clear
		return () => {
			if (clearHandler.current === clear) clearHandler.current = null
		}
	}, [clearHandler, clear])

	return (
		<button
			data-slot='input-group-clear'
			type='button'
			tabIndex={-1}
			aria-label={label}
			aria-hidden={visible ? undefined : true}
			data-visible={visible ? '' : undefined}
			onMouseDown={event => {
				onMouseDown?.(event)
				// Keeps focus in the control.
				if (!event.defaultPrevented) event.preventDefault()
			}}
			onClick={event => {
				onClick?.(event)
				if (!event.defaultPrevented) clear()
			}}
			{...props}
		/>
	)
}

type PasswordToggleProps = ComponentPropsWithRef<'button'> & {
	revealed?: boolean
	onRevealedChange?: (revealed: boolean) => void
}

/** Shows the password as text and hides it again. State shows as `aria-pressed` and `data-revealed`. */
const PasswordToggle = ({
	revealed: revealedProp,
	onRevealedChange,
	onClick,
	onMouseDown,
	'aria-label': label = 'Show password',
	...props
}: PasswordToggleProps): JSX.Element => {
	const { state, actions, meta } = useInputGroup()
	const { reveal } = actions
	const revealed = revealedProp ?? state.revealed

	useLayoutEffect(() => {
		if (revealedProp !== undefined) reveal(revealedProp)
	}, [revealedProp, reveal])

	useEffect(() => () => reveal(false), [reveal])

	return (
		<button
			data-slot='input-group-password-toggle'
			type='button'
			aria-label={label}
			aria-pressed={revealed}
			disabled={state.disabled}
			data-revealed={revealed ? '' : undefined}
			onMouseDown={event => {
				onMouseDown?.(event)
				// Keeps focus in the control when it already has it.
				if (!event.defaultPrevented && meta.control.current === document.activeElement) event.preventDefault()
			}}
			onClick={event => {
				onClick?.(event)
				if (event.defaultPrevented) return

				const element = meta.control.current
				const start = element?.selectionStart ?? null
				const end = element?.selectionEnd ?? null
				const next = !revealed
				// Changing the input type resets the caret, so the type changes now and the caret goes back after it.
				if (revealedProp === undefined) flushSync(() => reveal(next))
				onRevealedChange?.(next)
				if (element && start !== null && end !== null) {
					try {
						element.setSelectionRange(start, end)
					} catch {
						// Some input types do not support selection.
					}
				}
			}}
			{...props}
		/>
	)
}

const defaultAnnouncement = (remaining: number): string =>
	remaining === 0 ? 'Character limit reached' : `${remaining} ${remaining === 1 ? 'character' : 'characters'} left`

type CountProps = Omit<ComponentPropsWithRef<'span'>, 'children'> & {
	/** Characters left at which the count turns `near`. Defaults to 10% of the limit, from 1 to 20. */
	threshold?: number
	announcement?: (remaining: number) => string
}

/**
 * Shows `length/max` from the control's `maxLength`. `data-state` is `near` close to the limit and `limit` at it.
 * Screen readers hear a message each time the state changes.
 */
const Count = ({ threshold, announcement = defaultAnnouncement, ...props }: CountProps): JSX.Element => {
	const { state } = useInputGroup()
	const length = state.value.length
	const max = state.maxLength
	const remaining = max === null ? null : Math.max(0, max - length)
	const near = max === null ? Infinity : Math.max(1, threshold ?? Math.ceil(Math.min(max * 0.1, 20)))
	const status = remaining === null ? undefined : remaining === 0 ? 'limit' : remaining <= near ? 'near' : undefined

	const [message, setMessage] = useState('')
	const [lastStatus, setLastStatus] = useState(status)
	if (status !== lastStatus) {
		setLastStatus(status)
		setMessage(status && remaining !== null ? announcement(remaining) : '')
	}

	return (
		<span data-slot='input-group-count' data-state={status} {...props}>
			<span aria-hidden dir='ltr'>
				{length}
				{max !== null && `/${max}`}
			</span>
			<span role='status' style={visuallyHidden}>
				{message}
			</span>
		</span>
	)
}

export { Addon, Button, Clear, Count, Input, PasswordToggle, Root, Text, Textarea, useInputGroup }
export type { AddonProps, ClearProps, CountProps, InputGroupContextValue, PasswordToggleProps }
