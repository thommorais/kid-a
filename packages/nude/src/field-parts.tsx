'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import * as RadixLabel from '@radix-ui/react-label'
import { Slot } from '@radix-ui/react-slot'
import { useId, type ComponentPropsWithRef, type JSX, type ReactNode } from 'react'
import { part } from './lib/part'
import type { Styled } from './styled'

type FieldContextValue = {
	id: string
	descriptionId: string
	errorId: string
	invalid: boolean
}

const [FieldContext, useField] = createRequiredContext<FieldContextValue>('Field.Root')

type RootProps = ComponentPropsWithRef<'div'> & { invalid?: boolean }

const Root = ({ invalid = false, ...props }: RootProps): JSX.Element => {
	const id = useId()

	return (
		<FieldContext value={{ id, descriptionId: `${id}-description`, errorId: `${id}-error`, invalid }}>
			<div data-slot='field' data-invalid={invalid || undefined} {...props} />
		</FieldContext>
	)
}

const Label: Styled<typeof RadixLabel.Root> = props => {
	const { id } = useField()

	return <RadixLabel.Root data-slot='field-label' htmlFor={id} {...props} />
}

const Description: Styled<'p'> = props => {
	const { descriptionId } = useField()

	return <p data-slot='field-description' id={descriptionId} {...props} />
}

const FieldError = (props: ComponentPropsWithRef<'p'>): ReactNode => {
	const { errorId, invalid } = useField()
	if (!invalid) return null

	return <p data-slot='field-error' id={errorId} role='alert' {...props} />
}

/** Passes the id and aria wiring to its single child, which is usually the input. */
const Control: Styled<typeof Slot> = props => {
	const { id, descriptionId, errorId, invalid } = useField()

	return (
		<Slot
			data-slot='field-control'
			id={id}
			aria-describedby={invalid ? `${descriptionId} ${errorId}` : descriptionId}
			aria-invalid={invalid || undefined}
			{...props}
		/>
	)
}

const Frame: Styled<'div'> = props => (
	<div data-slot='field-frame' data-invalid={useField().invalid || undefined} {...props} />
)

const Action: Styled<'div'> = part('div', 'field-action')

export { Root, Label, Description, FieldError as Error, Control, Frame, Action }
export type { RootProps as FieldProps }
