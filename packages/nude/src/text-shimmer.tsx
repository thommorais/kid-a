import type { ComponentPropsWithRef, ElementType } from 'react'

type TextShimmerProps = ComponentPropsWithRef<'span'> & {
	/** The element to render, `span` by default. */
	as?: ElementType
}

const TextShimmer = ({ as: Component = 'span', ...props }: TextShimmerProps) => (
	<Component data-slot='text-shimmer' {...props} />
)

export { TextShimmer }
export type { TextShimmerProps }
