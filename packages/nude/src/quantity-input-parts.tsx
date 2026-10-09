'use client'

import { clamp } from '@journ/fitter-happier/clamp'
import { parseNumber } from '@journ/fitter-happier/number'
import { createRequiredContext } from '@journ/lift/required-context'
import { useControllableState } from '@journ/lift/use-controllable-state'
import { useDraft } from '@journ/lift/use-draft'
import type { ComponentPropsWithRef, JSX, ReactNode } from 'react'
import { Composer } from './composer'
import type { IconButtonProps } from './icon-button'
import { commitOn } from './lib/commit-on'
import { part } from './lib/part'
import { StepButton } from './step-button'
import type { Styled } from './styled'

type QuantityContextValue = {
	value: number
	min: number
	max: number
	disabled: boolean
	text: string
	edit: (text: string) => void
	step: (direction: -1 | 1) => void
	commit: () => void
}

const [QuantityContext, useQuantity] = createRequiredContext<QuantityContextValue>('QuantityInput.Root')

type RootProps = Omit<ComponentPropsWithRef<'div'>, 'defaultValue' | 'onChange'> & {
	value?: number
	defaultValue?: number
	onValueChange?: (value: number) => void
	min?: number
	max?: number
	step?: number
	disabled?: boolean
	children?: ReactNode
}

/** A number with minus and plus. Typing is free until blur or Enter, then it snaps to the bounds. */
const Root = ({
	value,
	defaultValue = 0,
	onValueChange,
	min = -Infinity,
	max = Infinity,
	step = 1,
	disabled = false,
	children,
	...props
}: RootProps): JSX.Element => {
	const [stored, setStored] = useControllableState(value, defaultValue, onValueChange)
	const current = clamp(stored ?? 0, min, max)
	const { text, edit, discard, commit } = useDraft({
		value: current,
		format: String,
		parse: typed => parseNumber(typed) ?? undefined,
		onCommit: typed => setStored(clamp(typed, min, max)),
	})

	return (
		<QuantityContext
			value={{
				value: current,
				min,
				max,
				disabled,
				text,
				edit,
				commit,
				step: direction => {
					discard()
					setStored(clamp(current + direction * step, min, max))
				},
			}}
		>
			<Composer.Root data-slot='quantity-input' aria-disabled={disabled || undefined} {...props}>
				{children}
			</Composer.Root>
		</QuantityContext>
	)
}

const Decrement = (props: IconButtonProps): JSX.Element => {
	const { value, min, disabled, step } = useQuantity()
	return (
		<StepButton
			data-slot='quantity-input-decrement'
			aria-label='Decrease'
			disabled={disabled || value <= min}
			{...props}
			onStep={() => step(-1)}
		/>
	)
}

const Increment = (props: IconButtonProps): JSX.Element => {
	const { value, max, disabled, step } = useQuantity()
	return (
		<StepButton
			data-slot='quantity-input-increment'
			aria-label='Increase'
			disabled={disabled || value >= max}
			{...props}
			onStep={() => step(1)}
		/>
	)
}

const Field: Styled<typeof Composer.Input> = ({ onBlur, onKeyDown, ...props }) => {
	const { value, min, max, disabled, text, edit, step, commit } = useQuantity()

	return (
		<Composer.Input
			data-slot='quantity-input-field'
			inputMode='decimal'
			role='spinbutton'
			aria-valuenow={value}
			aria-valuemin={Number.isFinite(min) ? min : undefined}
			aria-valuemax={Number.isFinite(max) ? max : undefined}
			disabled={disabled}
			{...props}
			value={text}
			onChange={event => edit(event.target.value)}
			{...commitOn(commit, {
				onBlur,
				onKeyDown: event => {
					onKeyDown?.(event)
					if (event.key === 'ArrowUp') (event.preventDefault(), step(1))
					if (event.key === 'ArrowDown') (event.preventDefault(), step(-1))
				},
			})}
		/>
	)
}

const Unit: Styled<'span'> = part('span', 'quantity-input-unit')

export { Root, Decrement, Field, Increment, Unit }
export type { RootProps }
