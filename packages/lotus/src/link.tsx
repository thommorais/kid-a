import { Link as NudeLink } from '@journ/nude/link'
import type { ComponentPropsWithRef, JSX } from 'react'
import { cn } from './lib/cn'

type LinkProps = ComponentPropsWithRef<'a'> & { asChild?: boolean }

const Link = ({ asChild, className, ...props }: LinkProps): JSX.Element => {
	return (
		<NudeLink
			asChild={asChild}
			{...props}
			className={cn(
				'underline decoration-current/40 underline-offset-4 outline-none transition-colors hover:decoration-current',
				'rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journ-sky',
				className,
			)}
		/>
	)
}

export { Link }
export type { LinkProps }
