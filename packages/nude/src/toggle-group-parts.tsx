'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import type { ComponentPropsWithRef, JSX, MouseEvent } from 'react'
import { useGroupSelection, type Selection, type SelectionProps } from './lib/group-selection'
import { RovingGroup, type GroupProps } from './lib/roving-group'
import { Slot } from './lib/slot'

type RootProps = GroupProps & SelectionProps & { disabled?: boolean; rovingFocus?: boolean }
type ItemProps = ComponentPropsWithRef<'button'> & { value: string; asChild?: boolean }

const [ToggleContext, useToggle] = createRequiredContext<
	Selection & {
		single: boolean
		disabled: boolean
		rovingFocus: boolean
		orientation: GroupProps['orientation']
	}
>('ToggleGroup.Root')

const Root = (props: RootProps): JSX.Element => {
	const selection = useGroupSelection(props)
	const {
		type,
		value: _value,
		defaultValue: _defaultValue,
		onValueChange: _onValueChange,
		disabled = false,
		rovingFocus = true,
		...group
	} = props

	return (
		<ToggleContext
			value={{ ...selection, single: type === 'single', disabled, rovingFocus, orientation: group.orientation }}
		>
			<RovingGroup
				mode='toggle'
				role='group'
				data-slot='toggle-group'
				data-disabled={disabled ? '' : undefined}
				rovingFocus={rovingFocus}
				{...group}
			/>
		</ToggleContext>
	)
}

const Item = ({ value, asChild, disabled, onClick, ...props }: ItemProps): JSX.Element => {
	const Component = asChild ? Slot : 'button'
	const group = useToggle()
	const active = group.values.includes(value)
	const inactive = group.disabled || disabled
	const click = (event: MouseEvent<HTMLButtonElement>) => {
		onClick?.(event)
		if (!event.defaultPrevented && !inactive) group.toggle(value)
	}

	return (
		<Component
			type='button'
			data-slot='toggle-group-item'
			data-roving-item=''
			role={group.single ? 'radio' : undefined}
			aria-checked={group.single ? active : undefined}
			aria-pressed={group.single ? undefined : active}
			data-state={active ? 'on' : 'off'}
			data-orientation={group.orientation}
			data-disabled={inactive ? '' : undefined}
			disabled={inactive}
			tabIndex={group.rovingFocus ? -1 : undefined}
			onClick={click}
			{...props}
		/>
	)
}

export { Root, Item }
