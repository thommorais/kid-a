import { Spinner as NudeSpinner } from '@journ/nude/spinner'
import { cn } from './lib/cn'
import type { Styled } from '@journ/nude/styled'

const Spinner: Styled<'svg'> = ({ className, ...props }) => (
	<NudeSpinner {...props} className={cn('size-5 animate-spin motion-reduce:animate-none', className)} />
)

export { Spinner }
