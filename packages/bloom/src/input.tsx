import { Input as NudeInput } from '@journ/nude/input'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { controlSize, fieldRing, fieldText } from './lib/text-styles'
import { control } from './lib/theme'

const field = `block w-full rounded-bloom px-3 ${control} ${controlSize} ${fieldText} ${fieldRing}`

const input = (className?: string) => cn(field, className)

const Input = ({ className, ...props }: ComponentPropsWithRef<'input'>) => (
	<NudeInput {...props} className={input(className)} />
)

export { field, Input, input }
