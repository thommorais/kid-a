import { Textarea as NudeTextarea } from '@journ/nude/textarea'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { field } from './input'

const Textarea = ({ className, rows = 4, ...props }: ComponentPropsWithRef<'textarea'>) => (
	<NudeTextarea rows={rows} {...props} className={cn(field, 'resize-y', className)} />
)

export { Textarea }
