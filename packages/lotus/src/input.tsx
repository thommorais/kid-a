import { Input as NudeInput } from '@journ/nude/input'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { controlSize, fieldRing, fieldText } from './lib/text-styles'

const field = `block w-full bg-current/10 px-4 ${controlSize} ${fieldText} ${fieldRing}`

/** The look of a text input. Shared with the fields that bind a nude input to their own state. */
const input = (className?: string) => cn(field, 'rounded-full', className)

const Input = ({ className, ...props }: ComponentPropsWithRef<'input'>) => (
	<NudeInput {...props} className={input(className)} />
)

export { Input, field, input }
