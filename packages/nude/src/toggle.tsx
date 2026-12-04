'use client'

import { useControllableState } from '@journ/lift/use-controllable-state'
import type { ComponentPropsWithRef, JSX, MouseEvent } from 'react'

type ToggleProps = ComponentPropsWithRef<'button'> & {
	pressed?: boolean
	defaultPressed?: boolean
	onPressedChange?: (pressed: boolean) => void
}

/** A two-state button. State shows as `aria-pressed` and `data-state` (`on` or `off`). */
const Toggle = ({
	pressed: pressedProp,
	defaultPressed = false,
	onPressedChange,
	onClick,
	disabled,
	...props
}: ToggleProps): JSX.Element => {
	const [stored, setPressed] = useControllableState(pressedProp, defaultPressed, onPressedChange)
	const pressed = stored ?? false

	const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
		onClick?.(event)
		if (!event.defaultPrevented) setPressed(!pressed)
	}

	return (
		<button
			data-slot='toggle'
			type='button'
			aria-pressed={pressed}
			data-state={pressed ? 'on' : 'off'}
			data-disabled={disabled ? '' : undefined}
			disabled={disabled}
			onClick={handleClick}
			{...props}
		/>
	)
}

export { Toggle }
export type { ToggleProps }
