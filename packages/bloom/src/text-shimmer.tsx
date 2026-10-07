import { TextShimmer as NudeTextShimmer } from '@journ/nude/text-shimmer'
import type { ComponentPropsWithRef, ElementType, JSX } from 'react'
import { cn } from './lib/cn'
import { shimmer } from './lib/theme'

type TextShimmerProps = ComponentPropsWithRef<'span'> & {
	/** The element to render, `span` by default. */
	as?: ElementType
}

const TextShimmer = ({ as: Component = 'span', className, ...props }: TextShimmerProps): JSX.Element => (
	<NudeTextShimmer
		as={Component}
		{...props}
		className={cn(
			shimmer,
			'animate-bloom-shimmer bg-size-[200%_100%] bg-clip-text text-transparent motion-reduce:animate-none',
			className,
		)}
	/>
)

export { TextShimmer }
export type { TextShimmerProps }
