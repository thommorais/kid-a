'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { useControllableState } from '@journ/lift/use-controllable-state'
import {
	useCallback,
	useEffect,
	useEffectEvent,
	useLayoutEffect,
	useState,
	type ComponentPropsWithRef,
	type JSX,
	type KeyboardEvent,
	type MouseEvent,
} from 'react'
import { flushSync } from 'react-dom'
import { useMergedRef } from './lib/merge-refs'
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
	state: ControlSnapshot & { revealed: boolean; clearable: boolean }
	actions: {
		attach: (control: Control | null) => void
		sync: () => void
		reveal: (revealed: boolean) => void
		clear: () => void
		registerClear: (onClear: () => void) => () => void
	}
	meta: { control: Control | null }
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

const insertText = (value: string): boolean => {
	try {
		return document.execCommand(value ? 'insertText' : 'delete', false, value)
	} catch {
		return false
	}
}

const writeValue = (element: Control, value: string) => {
	const prototype = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
	Object.getOwnPropertyDescriptor(prototype, 'value')?.set?.call(element, value)
	element.dispatchEvent(new Event('input', { bubbles: true }))
}

const setControlValue = (element: Control, value: string) => {
	element.focus()
	element.select()
	if (insertText(value) && element.value === value) return
	writeValue(element, value)
}

const useControlEvents = (control: Control | null, sync: () => void) => {
	useEffect(() => {
		if (!control) return

		const form = control.form
		const timers = new Set<ReturnType<typeof setTimeout>>()
		const onReset = () => timers.add(setTimeout(sync))

		control.addEventListener('input', sync)
		form?.addEventListener('reset', onReset)

		return () => {
			control.removeEventListener('input', sync)
			form?.removeEventListener('reset', onReset)
			for (const timer of timers) clearTimeout(timer)
		}
	}, [control, sync])
}

const useHideOnSubmit = (control: Control | null, revealed: boolean, reveal: (revealed: boolean) => void) => {
	const hide = useEffectEvent(() => {
		if (revealed) flushSync(() => reveal(false))
	})

	useEffect(() => {
		const form = control?.form
		if (!form) return

		form.addEventListener('submit', hide)
		return () => form.removeEventListener('submit', hide)
	}, [control])
}

const useClearRegistry = () => {
	const [onClear, setOnClear] = useState<(() => void) | null>(null)

	const registerClear = useCallback((handler: () => void) => {
		setOnClear(() => handler)
		return () => setOnClear(current => (current === handler ? null : current))
	}, [])

	return [onClear, registerClear] as const
}

type RootProps = ComponentPropsWithRef<'div'> & {
	revealed?: boolean
	defaultRevealed?: boolean
	onRevealedChange?: (revealed: boolean) => void
}

const Root = ({
	revealed: revealedProp,
	defaultRevealed = false,
	onRevealedChange,
	...props
}: RootProps): JSX.Element => {
	const [control, attach] = useState<Control | null>(null)
	const [snapshot, setSnapshot] = useState(emptySnapshot)
	const [onClear, registerClear] = useClearRegistry()
	const [revealed, reveal] = useControllableState(revealedProp, defaultRevealed, onRevealedChange)

	const sync = useCallback(() => {
		const next = readControl(control)
		setSnapshot(previous => (sameSnapshot(previous, next) ? previous : next))
	}, [control])

	const clear = useCallback(() => {
		if (!control) return
		setControlValue(control, '')
		onClear?.()
	}, [control, onClear])

	useControlEvents(control, sync)
	useHideOnSubmit(control, revealed ?? false, reveal)

	return (
		<InputGroupContext
			value={{
				state: { ...snapshot, revealed: revealed ?? false, clearable: onClear !== null },
				actions: { attach, sync, reveal, clear, registerClear },
				meta: { control },
			}}
		>
			<div data-slot='input-group' role='group' data-filled={snapshot.value ? '' : undefined} {...props} />
		</InputGroupContext>
	)
}

type SyncedProps = {
	value?: unknown
	disabled?: boolean | undefined
	readOnly?: boolean | undefined
	maxLength?: number | undefined
}

const useSyncOnChange = (
	{ actions }: InputGroupContextValue,
	{ value, disabled, readOnly, maxLength }: SyncedProps,
) => {
	const { sync } = actions
	useLayoutEffect(sync, [sync, value, disabled, readOnly, maxLength])
}

const clearOnEscape = (event: KeyboardEvent<Control>, { state, actions }: InputGroupContextValue) => {
	const { key, defaultPrevented, nativeEvent, currentTarget } = event
	if (key !== 'Escape' || defaultPrevented || nativeEvent.isComposing) return
	if (!state.clearable || !currentTarget.value || currentTarget.readOnly) return

	event.preventDefault()
	event.stopPropagation()
	actions.clear()
}

const Input = ({ ref, type, onKeyDown, ...props }: ComponentPropsWithRef<'input'>): JSX.Element => {
	const context = useInputGroup()
	useSyncOnChange(context, props)

	return (
		<input
			data-slot='input-group-control'
			ref={useMergedRef(context.actions.attach, ref)}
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
	useSyncOnChange(context, props)

	return (
		<textarea
			data-slot='input-group-control'
			ref={useMergedRef(context.actions.attach, ref)}
			onKeyDown={event => {
				onKeyDown?.(event)
				clearOnEscape(event, context)
			}}
			{...props}
		/>
	)
}

const interactive = 'button, a, input, textarea, select, [tabindex]'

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
				if (!event.defaultPrevented) focusControl(event, meta.control)
			}}
			{...props}
		/>
	)
}

const Text: Styled<'span'> = part('span', 'input-group-text')
const Button: Styled<'button'> = part('button', 'input-group-button', { type: 'button' })

const noop = () => {}

type ClearProps = ComponentPropsWithRef<'button'> & { onClear?: () => void }

const Clear = ({
	onClear = noop,
	onClick,
	onMouseDown,
	'aria-label': label = 'Clear',
	...props
}: ClearProps): JSX.Element => {
	const { state, actions } = useInputGroup()
	const { registerClear } = actions
	const visible = Boolean(state.value && !state.disabled && !state.readOnly)

	useLayoutEffect(() => registerClear(onClear), [registerClear, onClear])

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
				if (!event.defaultPrevented) event.preventDefault()
			}}
			onClick={event => {
				onClick?.(event)
				if (!event.defaultPrevented) actions.clear()
			}}
			{...props}
		/>
	)
}

const restoreSelection = (control: Control | null, start: number | null, end: number | null) => {
	if (!control || start === null || end === null) return
	try {
		control.setSelectionRange(start, end)
	} catch {
		return
	}
}

const PasswordToggle = ({
	onClick,
	onMouseDown,
	'aria-label': label = 'Show password',
	...props
}: ComponentPropsWithRef<'button'>): JSX.Element => {
	const { state, actions, meta } = useInputGroup()
	const { control } = meta

	return (
		<button
			data-slot='input-group-password-toggle'
			type='button'
			aria-label={label}
			aria-pressed={state.revealed}
			disabled={state.disabled}
			data-revealed={state.revealed ? '' : undefined}
			onMouseDown={event => {
				onMouseDown?.(event)
				if (!event.defaultPrevented && control === document.activeElement) event.preventDefault()
			}}
			onClick={event => {
				onClick?.(event)
				if (event.defaultPrevented) return

				const start = control?.selectionStart ?? null
				const end = control?.selectionEnd ?? null
				flushSync(() => actions.reveal(!state.revealed))
				restoreSelection(control, start, end)
			}}
			{...props}
		/>
	)
}

const defaultAnnouncement = (remaining: number): string =>
	remaining === 0 ? 'Character limit reached' : `${remaining} ${remaining === 1 ? 'character' : 'characters'} left`

type CountStatus = 'near' | 'limit' | undefined

const countStatus = (remaining: number | null, near: number): CountStatus => {
	if (remaining === null) return undefined
	if (remaining === 0) return 'limit'
	return remaining <= near ? 'near' : undefined
}

type CountProps = Omit<ComponentPropsWithRef<'span'>, 'children'> & {
	threshold?: number
	announcement?: (remaining: number) => string
}

const Count = ({ threshold, announcement = defaultAnnouncement, ...props }: CountProps): JSX.Element => {
	const { state } = useInputGroup()
	const length = state.value.length
	const max = state.maxLength
	const remaining = max === null ? null : Math.max(0, max - length)
	const near = max === null ? Infinity : Math.max(1, threshold ?? Math.ceil(Math.min(max * 0.1, 20)))
	const status = countStatus(remaining, near)

	const [message, setMessage] = useState('')
	const [lastStatus, setLastStatus] = useState<CountStatus>(status)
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
			<output style={visuallyHidden}>{message}</output>
		</span>
	)
}

export { Addon, Button, Clear, Count, Input, PasswordToggle, Root, Text, Textarea, useInputGroup }
export type { AddonProps, ClearProps, CountProps, InputGroupContextValue, RootProps }
