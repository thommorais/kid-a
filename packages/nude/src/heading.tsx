import type { ComponentPropsWithRef, JSX } from 'react'

type HeadingProps = ComponentPropsWithRef<'h1'> & { level?: 1 | 2 | 3 | 4 | 5 | 6 }

/** `level` sets the document outline. */
const Heading = ({ level = 1, ...props }: HeadingProps): JSX.Element => {
	const Element = `h${level}` as const

	return <Element data-slot='heading' {...props} />
}

export { Heading }
export type { HeadingProps }
