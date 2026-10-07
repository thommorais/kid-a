import { DescriptionList as Nude } from '@journ/nude/description-list'
import { cn } from './lib/cn'
import type { Styled } from '@journ/nude/styled'

const Root: Styled<'dl'> = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn('grid grid-cols-1 text-sm/6 sm:grid-cols-[minmax(8rem,1fr)_3fr]', className)} />
)

const Term: Styled<'dt'> = ({ className, ...props }) => (
	<Nude.Term
		{...props}
		className={cn('border-t border-current/10 pt-3 font-mono text-xs uppercase opacity-60 sm:py-3', className)}
	/>
)

const Details: Styled<'dd'> = ({ className, ...props }) => (
	<Nude.Details {...props} className={cn('pb-3 sm:border-t sm:border-current/10 sm:py-3', className)} />
)

const DescriptionList: {
	Root: typeof Root
	Term: typeof Term
	Details: typeof Details
} = { Root, Term, Details }

export { DescriptionList }
