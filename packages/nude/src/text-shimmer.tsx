import type { ComponentPropsWithRef, ElementType, JSX } from 'react'

type TextShimmerProps = ComponentPropsWithRef<'span'> & {
	/** The element to render, `span` by default. */
	as?: ElementType
}

const TextShimmer = ({ as: Component = 'span', ...props }: TextShimmerProps): JSX.Element => (
	<Component data-slot='text-shimmer' {...props} />
)

export { TextShimmer }
export type { TextShimmerProps }
