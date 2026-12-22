'use client'

import { part } from '@journ/nude/lib/part'
import type { Styled } from '@journ/nude/styled'
import type { ComponentPropsWithRef, JSX } from 'react'

type ModelOption = { value: string; label: string; disabled?: boolean }
type SelectProps = Omit<ComponentPropsWithRef<'select'>, 'value' | 'defaultValue' | 'onChange'> & {
	/** Defaults to the low, medium and high reasoning efforts. */
	options?: readonly ModelOption[]
	value: string
	onValueChange: (value: string) => void
}

const defaultEfforts: readonly ModelOption[] = ['Low', 'Medium', 'High'].map(label => ({
	value: label.toLowerCase(),
	label,
}))

const Root: Styled<'div'> = part('div', 'model-selector')

const Select = ({ options = defaultEfforts, onValueChange, ...props }: SelectProps): JSX.Element => (
	<select data-slot='model-selector-select' {...props} onChange={event => onValueChange(event.currentTarget.value)}>
		{options.map(option => (
			<option key={option.value} value={option.value} disabled={option.disabled}>
				{option.label}
			</option>
		))}
	</select>
)

export { defaultEfforts, Root, Select }
export type { ModelOption, SelectProps }
