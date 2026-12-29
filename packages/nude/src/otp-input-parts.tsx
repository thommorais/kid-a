'use client'

import { moveFocus, type Orientation } from '@journ/fitter-happier/roving'
import { createRequiredContext } from '@journ/lift/required-context'
import { useControllableState } from '@journ/lift/use-controllable-state'
import { useEffect, useRef, useState, type ComponentPropsWithRef, type JSX } from 'react'
import { HiddenInput, type HiddenInputProps } from './lib/hidden-input'
import { useMergedRef } from './lib/merge-refs'
import { useFormReset, useOrderedParts } from './lib/ordered-parts'
import { Slot as Child } from './lib/slot'

const validation = {
	numeric: { reject: /[^0-9]/g, pattern: '[0-9]', inputMode: 'numeric' },
	alpha: { reject: /[^a-zA-Z]/g, pattern: '[a-zA-Z]', inputMode: 'text' },
	alphanumeric: { reject: /[^a-zA-Z0-9]/g, pattern: '[a-zA-Z0-9]', inputMode: 'text' },
} as const

type Options = {
	type?: 'text' | 'password'
	name?: string
	form?: string
	dir?: 'ltr' | 'rtl'
	orientation?: Orientation
	disabled?: boolean
	readOnly?: boolean
	autoComplete?: 'one-time-code' | 'off'
	placeholder?: string
	validationType?: 'numeric' | 'alpha' | 'alphanumeric' | 'none'
}

type RootProps = Omit<ComponentPropsWithRef<'div'>, keyof Options | 'defaultValue'> &
	Options & {
		asChild?: boolean
		value?: string
		defaultValue?: string
		autoSubmit?: boolean
		onValueChange?: (value: string) => void
		onAutoSubmit?: (value: string) => void
		sanitizeValue?: (value: string) => string
	}
type SlotProps = Omit<ComponentPropsWithRef<'input'>, keyof Options | 'value' | 'defaultValue' | 'autoFocus'> & {
	asChild?: boolean
	index?: number
	onInvalidChange?: (value: string) => void
}
type HiddenProps = Omit<
	HiddenInputProps,
	'value' | 'defaultValue' | 'onChange' | 'readOnly' | 'disabled' | 'autoComplete' | 'autoFocus'
>

const [OtpContext, useOtp] = createRequiredContext<
	Options & {
		code: string
		slots: HTMLInputElement[]
		tabStop: number
		sanitize: (raw: string) => string
		update: (next: string, focus: number) => void
		fill: (raw: string) => void
	}
>('OtpInput.Root')

const Root = ({
	asChild,
	value,
	defaultValue = '',
	onValueChange,
	autoSubmit,
	onAutoSubmit,
	sanitizeValue,
	type = 'text',
	validationType = 'numeric',
	autoComplete = 'one-time-code',
	autoFocus,
	name,
	form,
	dir = 'ltr',
	orientation = 'horizontal',
	disabled,
	readOnly,
	placeholder,
	onPaste,
	ref,
	...props
}: RootProps): JSX.Element => {
	const Component = asChild ? Child : 'div'
	const root = useRef<HTMLDivElement>(null)
	const slots = useOrderedParts<HTMLInputElement>(root, '[data-radix-otp-input]', '[data-otp-root]')
	const [stored, setCode] = useControllableState(value, defaultValue, onValueChange)
	const sanitize = (raw: string) =>
		validationType === 'none' ? (sanitizeValue?.(raw) ?? raw) : raw.replace(validation[validationType].reject, '')
	const code = sanitize(stored ?? '').slice(0, slots.length || undefined)
	const tabStop = Math.min(code.length, slots.length - 1)
	const pending = useRef<string | null>(null)
	const focused = useRef(false)
	useEffect(() => {
		if (autoFocus && !disabled && !focused.current && slots.length) {
			focused.current = true
			slots[tabStop]?.focus()
		}
	}, [autoFocus, disabled, slots, tabStop])
	useEffect(() => {
		if (!autoSubmit || pending.current !== code || code.length !== slots.length) return
		pending.current = null
		onAutoSubmit?.(code)
		slots[0]?.form?.requestSubmit()
	}, [autoSubmit, code, onAutoSubmit, slots])
	useFormReset(root, form, () => {
		pending.current = null
		if (value === undefined && stored !== defaultValue) setCode(defaultValue)
	})
	const update = (next: string, focus: number) => {
		if (disabled || readOnly) return
		if (code !== next) {
			pending.current = autoSubmit && next.length === slots.length ? next : null
			setCode(next)
		}
		const target = slots[Math.max(0, Math.min(focus, slots.length - 1))]
		target?.focus()
		target?.select()
	}
	const fill = (raw: string) => {
		const next = sanitize(raw).slice(0, slots.length)
		if (next) update(next, next.length - 1)
	}
	return (
		<OtpContext
			value={{
				code,
				slots,
				tabStop,
				sanitize,
				update,
				fill,
				type,
				name,
				form,
				dir,
				orientation,
				disabled,
				readOnly,
				placeholder,
				autoComplete,
				validationType,
			}}
		>
			<Component
				ref={useMergedRef(root, ref)}
				role='group'
				data-slot='otp-input'
				data-otp-root=''
				dir={dir}
				data-orientation={orientation}
				data-disabled={disabled ? '' : undefined}
				data-readonly={readOnly ? '' : undefined}
				onPaste={event => {
					onPaste?.(event)
					if (event.defaultPrevented || disabled || readOnly) return
					event.preventDefault()
					fill(event.clipboardData.getData('text/plain') || event.clipboardData.getData('text'))
				}}
				{...props}
			/>
		</OtpContext>
	)
}

const Slot = ({
	asChild,
	index: supplied,
	onInvalidChange,
	onChange,
	onFocus,
	onKeyDown,
	ref,
	...props
}: SlotProps): JSX.Element => {
	const Component = asChild ? Child : 'input'
	const otp = useOtp()
	const { code, slots, tabStop, disabled, readOnly, validationType = 'numeric' } = otp
	const [node, setNode] = useState<HTMLInputElement | null>(null)
	const index = supplied ?? (node ? slots.indexOf(node) : -1)
	const rule = validationType === 'none' ? undefined : validation[validationType]
	const active = index === tabStop && index >= 0
	const remove = (back: boolean) => {
		const at = back && !code[index] ? index - 1 : index
		if (at < 0 || !code[at]) return
		otp.update(code.slice(0, at) + code.slice(at + 1), back ? index - 1 : index)
	}

	return (
		<Component
			ref={useMergedRef(setNode, ref)}
			type={otp.type}
			form={otp.form}
			disabled={disabled}
			readOnly={readOnly}
			data-slot='otp-input-slot'
			data-radix-otp-input=''
			data-radix-index={index}
			data-disabled={disabled ? '' : undefined}
			aria-label={index >= 0 ? `Character ${index + 1} of ${slots.length}` : undefined}
			tabIndex={active ? 0 : -1}
			autoComplete={active ? otp.autoComplete : 'off'}
			inputMode={rule?.inputMode}
			pattern={rule?.pattern}
			maxLength={active ? slots.length : 1}
			placeholder={!code ? otp.placeholder?.[index] : undefined}
			value={code[index] ?? ''}
			onFocus={event => {
				onFocus?.(event)
				if (!event.defaultPrevented) event.currentTarget.select()
			}}
			onChange={event => {
				onChange?.(event)
				if (event.defaultPrevented || disabled || readOnly) return
				const raw = event.currentTarget.value
				if (!raw) return remove(true)
				if (raw.length > 1) return otp.fill(raw)
				const char = otp.sanitize(raw)
				if (!char) return onInvalidChange?.(raw)
				const at = Math.min(index, code.length)
				otp.update((code.slice(0, at) + char + code.slice(at + 1)).slice(0, slots.length), at + 1)
			}}
			onKeyDown={event => {
				onKeyDown?.(event)
				if (event.defaultPrevented || disabled) return
				if (event.key === 'Backspace' || event.key === 'Delete' || event.key === 'Clear') {
					if (readOnly) return
					event.preventDefault()
					if (event.ctrlKey || event.metaKey || event.key === 'Clear') otp.update('', 0)
					else remove(event.key === 'Backspace')
					return
				}
				const next = moveFocus({
					current: index,
					key: event.key,
					disabled: slots.map((_, i) => i > tabStop),
					dir: otp.dir,
					orientation: otp.orientation,
					loop: false,
				})
				if (next === undefined) return
				event.preventDefault()
				slots[next]?.focus()
			}}
			{...props}
		/>
	)
}

const Hidden = (props: HiddenProps): JSX.Element => {
	const { name, form, code, disabled } = useOtp()
	return <HiddenInput name={name} form={form} value={code} disabled={disabled} autoComplete='off' readOnly {...props} />
}

export { Root, Slot, Hidden }
