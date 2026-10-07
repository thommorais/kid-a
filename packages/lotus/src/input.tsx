import { Input as NudeInput } from '@journ/nude/input'
import { cn } from './lib/cn'
import { controlSize, fieldRing, fieldText } from './lib/text-styles'
import type { Styled } from '@journ/nude/styled'

const field: string = `block w-full bg-current/10 px-4 ${controlSize} ${fieldText} ${fieldRing}`

const input = (className?: string): string => cn(field, 'rounded-full', className)

const Input: Styled<'input'> = ({ className, ...props }) => <NudeInput {...props} className={input(className)} />

export { field, Input, input }
