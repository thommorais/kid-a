import { Textarea as NudeTextarea } from '@journ/nude/textarea'
import { cn } from './lib/cn'
import { field } from './input'
import type { Styled } from '@journ/nude/styled'

const Textarea: Styled<'textarea'> = ({ className, rows = 4, ...props }) => (
	<NudeTextarea rows={rows} {...props} className={cn(field, 'resize-y', className)} />
)

export { Textarea }
