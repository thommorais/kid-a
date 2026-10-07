import { Textarea as NudeTextarea } from '@journ/nude/textarea'
import { cn } from './lib/cn'
import { field } from './input'
import type { Styled } from '@journ/nude/styled'

const Textarea: Styled<'textarea'> = ({ className, rows = 4, ...props }) => (
	<NudeTextarea rows={rows} {...props} className={cn(field, 'resize-y rounded-3xl py-3 sm:py-2.5', className)} />
)

export { Textarea }
