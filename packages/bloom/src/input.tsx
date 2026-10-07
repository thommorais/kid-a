import { Input as NudeInput } from '@journ/nude/input'
import { cn } from './lib/cn'
import { controlSize, fieldRing, fieldText } from './lib/text-styles'
import { control } from './lib/theme'
import type { Styled } from '@journ/nude/styled'

const field: string = `block w-full rounded-bloom px-3 ${control} ${controlSize} ${fieldText} ${fieldRing}`

const input = (className?: string): string => cn(field, className)

const Input: Styled<'input'> = ({ className, ...props }) => <NudeInput {...props} className={input(className)} />

export { field, Input, input }
