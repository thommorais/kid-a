import { Spinner as NudeSpinner } from '@journ/nude/spinner'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'

/** Announces itself as "Loading" unless `aria-hidden` says another element already does. */
const Spinner = ({ className, ...props }: ComponentPropsWithRef<'svg'>) => (
	<NudeSpinner {...props} className={cn('size-5 animate-spin motion-reduce:animate-none', className)} />
)

export { Spinner }
