'use client'

import { isValidElement, type ReactNode } from 'react'
import type { Styled } from './styled'
import { createRequiredContext } from '@journ/lift/required-context'
import { Slot } from '@radix-ui/react-slot'
import type { ComponentPropsWithRef } from 'react'
import {
	FormProvider,
	useController,
	type FieldValues,
	type UseControllerProps,
	type UseControllerReturn,
} from 'react-hook-form'
import { Field } from './field'
import { part } from './lib/part'
type Controller = UseControllerReturn<FieldValues>
type FormFieldContextValue = {
	state: Controller['fieldState'] & { value: unknown }
	actions: Pick<Controller['field'], 'onChange' | 'onBlur'>
	meta: Pick<Controller['field'], 'name' | 'ref' | 'disabled'>
}
const [Context, useRequired] = createRequiredContext<FormFieldContextValue>('Form.Field')
const useFormField: () => FormFieldContextValue = useRequired
const FieldProvider = ({ children, ...value }: FormFieldContextValue & { children?: ReactNode }): ReactNode => (
	<Context value={value}>{children}</Context>
)
const Provider: typeof FormProvider = FormProvider
const Frame: Styled<'form'> = part('form', 'form')
const FormField = <T extends FieldValues>({
	children,
	...props
}: UseControllerProps<T> & { children?: ReactNode }): ReactNode => {
	const controller = useController(props)
	const { field, fieldState } = controller
	return (
		<FieldProvider
			state={{ ...fieldState, value: field.value }}
			actions={{ onChange: field.onChange, onBlur: field.onBlur }}
			meta={{ name: field.name, ref: field.ref, disabled: field.disabled }}
		>
			{children}
		</FieldProvider>
	)
}
const Item = (props: ComponentPropsWithRef<typeof Field.Root>): ReactNode => (
	<Field.Root {...props} invalid={useFormField().state.invalid} />
)
const Control = (props: ComponentPropsWithRef<typeof Slot>): ReactNode => {
	const { state, actions, meta } = useFormField()
	const checkbox = isValidElement<{ type?: string }>(props.children) && props.children.props.type === 'checkbox'
	const binding = checkbox ? { checked: Boolean(state.value) } : { value: state.value }
	return (
		<Field.Control>
			<Slot {...meta} {...actions} {...binding} {...props} />
		</Field.Control>
	)
}
const Error = ({ children, ...props }: ComponentPropsWithRef<typeof Field.Error>): ReactNode => {
	const { state } = useFormField()
	return <Field.Error {...props}>{children ?? state.error?.message}</Field.Error>
}
const Label: typeof Field.Label = Field.Label
const Description: typeof Field.Description = Field.Description
export { FieldProvider, Provider, Frame, FormField as Field, Item, Control, Error, Label, Description, useFormField }
export { useForm } from 'react-hook-form'
export type { FormFieldContextValue }
