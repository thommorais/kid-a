'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { useControllableState } from '@journ/lift/use-controllable-state'
import {
	useLayoutEffect,
	useRef,
	useState,
	type ComponentPropsWithRef,
	type JSX,
	type KeyboardEvent,
	type MouseEvent,
} from 'react'
import { useMergedRef } from './merge-refs'
import { Slot } from './slot'
import { visuallyHidden } from './visually-hidden'

type CheckedState = boolean | 'indeterminate'
type CheckProps<T extends CheckedState> = Omit<ComponentPropsWithRef<'button'>, 'defaultChecked' | 'checked'> & {
	asChild?: boolean
	checked?: T
	defaultChecked?: T
	onCheckedChange?(checked: T): void
	required?: boolean
}
type CheckContext = {
	'data-state': 'checked' | 'unchecked' | 'indeterminate'
	'data-disabled'?: string
}

const createCheckControl = (
	role: 'switch' | 'checkbox',
): {
	Root: (props: CheckProps<CheckedState>) => JSX.Element
	useCheck: () => CheckContext
} => {
	const [Context, useCheck] = createRequiredContext<CheckContext>(role === 'checkbox' ? 'Checkbox.Root' : 'Switch.Root')

	const Root = ({
		asChild,
		checked,
		defaultChecked = false,
		onCheckedChange,
		disabled,
		required,
		name,
		form,
		value = 'on',
		onClick,
		onKeyDown,
		ref,
		...props
	}: CheckProps<CheckedState>): JSX.Element => {
		const Component = asChild ? Slot : 'button'
		const [stored, setChecked] = useControllableState(checked, defaultChecked, onCheckedChange)
		const mixed = stored === 'indeterminate'
		const state: CheckContext = {
			'data-state': mixed ? 'indeterminate' : stored ? 'checked' : 'unchecked',
			'data-disabled': disabled ? '' : undefined,
		}
		const [button, setButton] = useState<HTMLButtonElement | null>(null)
		const inForm = !!form || !button || !!button.closest('form')
		const input = useRef<HTMLInputElement>(null)
		const stopBubble = useRef(false)

		useLayoutEffect(() => {
			const node = input.current
			if (!node) return
			node.indeterminate = mixed
			const owner = node.form
			if (!owner) return
			const reset = (event: Event) => {
				if (event.defaultPrevented || checked !== undefined || stored === defaultChecked) return
				setChecked(defaultChecked)
			}
			owner.addEventListener('reset', reset)
			return () => owner.removeEventListener('reset', reset)
		}, [form, inForm, checked, stored, defaultChecked, mixed, setChecked])

		const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
			onClick?.(event)
			if (disabled || event.defaultPrevented) return
			if (!input.current?.form) {
				setChecked(stored !== true)
				return
			}
			stopBubble.current = event.isPropagationStopped()
			event.stopPropagation()
			input.current.click()
		}
		const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
			onKeyDown?.(event)
			if (role === 'checkbox' && event.key === 'Enter') event.preventDefault()
		}

		return (
			<Context value={state}>
				<Component
					ref={useMergedRef(setButton, ref)}
					type='button'
					role={role}
					data-slot={role}
					aria-checked={mixed ? 'mixed' : stored === true}
					aria-required={required}
					disabled={disabled}
					form={form}
					value={value}
					onClick={handleClick}
					onKeyDown={handleKeyDown}
					{...state}
					{...props}
				/>
				{inForm && (
					<input
						ref={input}
						type='checkbox'
						aria-hidden
						tabIndex={-1}
						style={{ ...visuallyHidden, pointerEvents: 'none' }}
						name={name}
						value={value}
						form={form}
						required={required}
						disabled={disabled}
						checked={stored === true}
						onInvalid={() => button?.focus()}
						onClick={event => {
							if (stopBubble.current) event.stopPropagation()
						}}
						onChange={event => {
							setChecked(event.currentTarget.checked)
							event.currentTarget.indeterminate = mixed && checked !== undefined
						}}
					/>
				)}
			</Context>
		)
	}
	return { Root, useCheck }
}

export { createCheckControl }
export type { CheckProps, CheckedState }
