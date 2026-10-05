import { DescriptionList as Nude } from '@journ/nude/description-list'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'

const Root = ({ className, ...props }: ComponentPropsWithRef<'dl'>) => (
	<Nude.Root {...props} className={cn('grid grid-cols-1 text-sm/6 sm:grid-cols-[minmax(8rem,1fr)_3fr]', className)} />
)

const Term = ({ className, ...props }: ComponentPropsWithRef<'dt'>) => (
	<Nude.Term
		{...props}
		className={cn('border-t border-current/10 pt-3 font-mono text-xs uppercase opacity-60 sm:py-3', className)}
	/>
)

const Details = ({ className, ...props }: ComponentPropsWithRef<'dd'>) => (
	<Nude.Details {...props} className={cn('pb-3 sm:border-t sm:border-current/10 sm:py-3', className)} />
)

const DescriptionList = { Root, Term, Details }

export { DescriptionList }
