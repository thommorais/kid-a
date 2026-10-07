import { Heading as NudeHeading } from '@journ/nude/heading'
import type { ComponentPropsWithRef, JSX } from 'react'
import { tv } from './lib/tv'

const heading = tv({
	base: 'font-journ-display font-semibold uppercase',
	variants: {
		size: {
			sm: 'text-xl/none',
			md: 'text-3xl/[0.95]',
			lg: 'text-4xl/[0.95]',
			xl: 'text-6xl/[0.9]',
		},
	},
	defaultVariants: { size: 'lg' },
})

type HeadingSize = 'sm' | 'md' | 'lg' | 'xl'

type HeadingProps = ComponentPropsWithRef<'h1'> & { size?: HeadingSize; level?: 1 | 2 | 3 | 4 | 5 | 6 }

const Heading = ({ level = 1, size, className, ...props }: HeadingProps): JSX.Element => {
	return <NudeHeading level={level} {...props} className={heading({ size, class: className })} />
}

export { Heading }
export type { HeadingProps }
