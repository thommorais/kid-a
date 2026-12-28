'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { useControllableState } from '@journ/lift/use-controllable-state'
import {
	cloneElement,
	isValidElement,
	useLayoutEffect,
	useRef,
	useState,
	type ComponentPropsWithRef,
	type JSX,
	type ReactNode,
} from 'react'
import { useMergedRef } from './lib/merge-refs'
import { usePresence } from './lib/presence'
import { RovingGroup, type GroupProps } from './lib/roving-group'
import { Slot } from './lib/slot'
import { visuallyHidden } from './lib/visually-hidden'

type RadioProps = GroupProps & {
	value?: string | null
	defaultValue?: string
	onValueChange?: (value: string) => void
	name?: string
	form?: string
	disabled?: boolean
	required?: boolean
}
type CardProps = ComponentPropsWithRef<'button'> & { value: string; required?: boolean; asChild?: boolean }
type ItemProps = CardProps & { classNames?: { indicator?: string } }
type IndicatorProps = ComponentPropsWithRef<'span'> & { forceMount?: boolean; asChild?: boolean }

const [RadioContext, useRadio] = createRequiredContext<{
	value: string | null
	select: (value: string) => void
	name?: string
	form?: string
	disabled: boolean
	required: boolean
	orientation: GroupProps['orientation']
}>('Radio.Group')
const [ItemContext, useItem] = createRequiredContext<{ checked: boolean; disabled: boolean }>(
	'Radio.Item or Radio.Card',
)

const Group = ({
	value,
	defaultValue,
	onValueChange,
	name,
	form,
	disabled = false,
	required = false,
	orientation,
	ref,
	...props
}: RadioProps): JSX.Element => {
	const [selected, select] = useControllableState<string | null>(value, defaultValue ?? null, next => {
		if (next !== null) onValueChange?.(next)
	})
	const element = useRef<HTMLDivElement>(null)
	useLayoutEffect(() => {
		const root = element.current
		if (!root || value !== undefined) return
		const owner = form ? root.ownerDocument.getElementById(form) : root.closest('form')
		if (!owner) return
		const reset = (event: Event) => {
			if (!event.defaultPrevented && selected !== (defaultValue ?? null)) select(defaultValue ?? null)
		}
		owner.addEventListener('reset', reset)
		return () => owner.removeEventListener('reset', reset)
	}, [form, value, defaultValue, selected, select])

	return (
		<RadioContext value={{ value: selected, select, name, form, disabled, required, orientation }}>
			<RovingGroup
				mode='radio'
				ref={useMergedRef(element, ref)}
				data-slot='radio-group'
				role='radiogroup'
				aria-required={required}
				aria-orientation={orientation}
				orientation={orientation}
				data-disabled={disabled ? '' : undefined}
				{...props}
			/>
		</RadioContext>
	)
}

const Card = ({
	asChild,
	value,
	disabled = false,
	form,
	required,
	ref,
	onClick,
	onKeyDown,
	...props
}: CardProps): JSX.Element => {
	const Component = asChild ? Slot : 'button'
	const group = useRadio()
	const inactive = disabled || group.disabled
	const checked = group.value === value
	const owner = form ?? group.form
	const [button, setButton] = useState<HTMLButtonElement | null>(null)
	const input = useRef<HTMLInputElement>(null)
	const stopBubble = useRef(false)
	const inForm = !!owner || !button || !!button.closest('form')

	return (
		<ItemContext value={{ checked, disabled: inactive }}>
			<Component
				ref={useMergedRef(setButton, ref)}
				type='button'
				role='radio'
				value={value}
				form={owner}
				data-slot='radio-card'
				data-roving-item=''
				data-orientation={group.orientation}
				aria-checked={checked}
				data-state={checked ? 'checked' : 'unchecked'}
				disabled={inactive}
				data-disabled={inactive ? '' : undefined}
				tabIndex={checked && !inactive ? 0 : -1}
				onKeyDown={event => {
					onKeyDown?.(event)
					if (event.key === 'Enter') event.preventDefault()
				}}
				onClick={event => {
					onClick?.(event)
					if (event.defaultPrevented || inactive || checked) return
					if (!input.current?.form) {
						group.select(value)
						return
					}
					stopBubble.current = event.isPropagationStopped()
					event.stopPropagation()
					input.current.click()
				}}
				{...props}
			/>
			{inForm && (
				<input
					ref={input}
					type='radio'
					aria-hidden
					tabIndex={-1}
					style={{ ...visuallyHidden, pointerEvents: 'none' }}
					name={group.name}
					form={owner}
					value={value}
					checked={checked}
					disabled={inactive}
					required={required ?? group.required}
					onInvalid={() => button?.focus()}
					onClick={event => {
						if (stopBubble.current) event.stopPropagation()
					}}
					onChange={event => {
						if (event.currentTarget.checked) group.select(value)
					}}
				/>
			)}
		</ItemContext>
	)
}

const CardIndicator = ({ asChild, forceMount, ref, ...props }: IndicatorProps): ReactNode => {
	const Component = asChild ? Slot : 'span'
	const { checked, disabled } = useItem()
	const node = useRef<HTMLSpanElement>(null)
	const mergedRef = useMergedRef(node, ref)
	const { present } = usePresence(checked, node)
	if (!present && !forceMount) return null
	return (
		<Component
			ref={mergedRef}
			data-slot='radio-card-indicator'
			aria-hidden
			data-state={checked ? 'checked' : 'unchecked'}
			data-disabled={disabled ? '' : undefined}
			{...props}
		/>
	)
}

const Item = ({ classNames, children, ...props }: ItemProps): JSX.Element => {
	const indicator = <CardIndicator data-slot='radio-indicator' className={classNames?.indicator} />
	const content =
		props.asChild && isValidElement<{ children?: ReactNode }>(children) ? (
			cloneElement(children, {}, children.props.children, indicator)
		) : (
			<>
				{children}
				{indicator}
			</>
		)
	return (
		<Card data-slot='radio' {...props}>
			{content}
		</Card>
	)
}

export { Card, CardIndicator, Group, Item }
