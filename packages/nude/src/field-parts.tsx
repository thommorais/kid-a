'use client'

import { createRequiredContext } from '@journ/lift'
import * as RadixLabel from '@radix-ui/react-label'
import { Slot } from '@radix-ui/react-slot'
import { useId, type ComponentPropsWithRef } from 'react'

type FieldContextValue = {
	id: string
	descriptionId: string
	errorId: string
	invalid: boolean
}

const [FieldContext, useField] = createRequiredContext<FieldContextValue>('Field.Root')

type RootProps = ComponentPropsWithRef<'div'> & { invalid?: boolean }

const Root = ({ invalid = false, ...props }: RootProps) => {
	const id = useId()

	return (
		<FieldContext value={{ id, descriptionId: `${id}-description`, errorId: `${id}-error`, invalid }}>
			<div data-slot='field' data-invalid={invalid || undefined} {...props} />
		</FieldContext>
	)
}

const Label = (props: ComponentPropsWithRef<typeof RadixLabel.Root>) => {
	const { id } = useField()

	return <RadixLabel.Root data-slot='field-label' htmlFor={id} {...props} />
}

const Description = (props: ComponentPropsWithRef<'p'>) => {
	const { descriptionId } = useField()

	return <p data-slot='field-description' id={descriptionId} {...props} />
}

const FieldError = (props: ComponentPropsWithRef<'p'>) => {
	const { errorId, invalid } = useField()
	if (!invalid) return null

	return <p data-slot='field-error' id={errorId} role='alert' {...props} />
}

/** Passes the id and aria wiring to its single child, which is usually the input. */
const Control = (props: ComponentPropsWithRef<typeof Slot>) => {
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

export { Root, Label, Description, FieldError as Error, Control }
export type { RootProps as FieldProps }
