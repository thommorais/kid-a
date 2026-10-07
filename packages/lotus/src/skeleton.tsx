import { Skeleton as NudeSkeleton } from '@journ/nude/skeleton'
import { cn } from './lib/cn'
import type { Styled } from '@journ/nude/styled'

const Skeleton: Styled<'div'> = ({ className, ...props }) => (
	<NudeSkeleton
		aria-hidden
		{...props}
		className={cn('h-4 animate-pulse rounded-xl bg-current/10 motion-reduce:animate-none', className)}
	/>
)

export { Skeleton }
