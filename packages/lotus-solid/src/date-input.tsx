import { DateInput as Nude, useDateInput } from '@journ/nude-solid/date-input'
import type { ComponentProps, JSX } from '@solidjs/web'
import { field } from './input.jsx'
import { cn } from './lib/cn.js'

const Field = (props: ComponentProps<typeof Nude.Field>): JSX.Element => (
	<Nude.Field {...props} class={cn(field, 'rounded-full', props.class)} />
)
const DateInput = { Root: Nude.Root, Field }

export { DateInput, useDateInput }
export type { DateInputContextValue, DateInputFieldProps, DateInputProps } from '@journ/nude-solid/date-input'
