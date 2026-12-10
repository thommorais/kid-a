import { Form as Nude, createForm, useForm, useFormField } from '@journ/nude-solid/form'
import type { ComponentProps, JSX } from '@solidjs/web'
import { field } from './input.jsx'
import { cn } from './lib/cn.js'
import { styledPart } from './lib/styled-part.jsx'
import { mutedText } from './lib/text-styles.js'
const Frame = (props: ComponentProps<typeof Nude.Frame>): JSX.Element => (
	<Nude.Frame {...props} class={cn('flex flex-col gap-4', props.class)} />
)
const Item = styledPart<'div'>(Nude.Item, props => cn('flex flex-col gap-2', props.class))
const Label = (props: ComponentProps<typeof Nude.Label>): JSX.Element => (
	<Nude.Label {...props} class={cn('text-base/6 font-medium sm:text-sm/6', props.class)} />
)
const Control = (props: ComponentProps<typeof Nude.Control>): JSX.Element => (
	<Nude.Control {...props} class={cn(field, 'rounded-full', props.class)} />
)
const Description = (props: ComponentProps<typeof Nude.Description>): JSX.Element => (
	<Nude.Description {...props} class={cn(mutedText, props.class)} />
)
const FieldError = (props: ComponentProps<typeof Nude.Error>): JSX.Element => (
	<Nude.Error {...props} class={cn('text-sm/5 font-medium text-journ-coral', props.class)} />
)
const Form = {
	Root: Nude.Root,
	Provider: Nude.Provider,
	Frame,
	Field: Nude.Field,
	FieldProvider: Nude.FieldProvider,
	Item,
	Label,
	Control,
	Description,
	Error: FieldError,
}
export { Form, createForm, useForm, useFormField }
export type {
	FormContextValue,
	FormFieldContextValue,
	FormValues,
	FormErrors,
	FormOptions,
	FormFrameProps,
} from '@journ/nude-solid/form'
