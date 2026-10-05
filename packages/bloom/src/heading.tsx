import { Heading as NudeHeading } from '@journ/nude/heading'
import type { ComponentPropsWithRef } from 'react'
import { tv, type VariantProps } from './lib/tv'

const heading = tv({
	base: 'font-medium tracking-tight',
	variants: {
		size: {
			sm: 'text-lg/7',
			md: 'text-2xl/8',
			lg: 'text-3xl/9',
			xl: 'text-5xl/none',
		},
	},
	defaultVariants: { size: 'lg' },
})

type HeadingProps = ComponentPropsWithRef<'h1'> & VariantProps<typeof heading> & { level?: 1 | 2 | 3 | 4 | 5 | 6 }

const Heading = ({ level = 1, size, className, ...props }: HeadingProps) => {
	return <NudeHeading level={level} {...props} className={heading({ size, class: className })} />
}

export { Heading }
export type { HeadingProps }
