import { Text as NudeText } from '@journ/nude/text'
import type { ComponentPropsWithRef } from 'react'
import { tv, type VariantProps } from './lib/tv'

const text = tv({
	base: 'text-pretty',
	variants: {
		size: { sm: 'text-xs/5', md: 'text-sm/6', lg: 'text-base/7' },
		tone: { default: '', muted: 'opacity-60' },
	},
	defaultVariants: { size: 'md', tone: 'default' },
})

type TextProps = ComponentPropsWithRef<'p'> & VariantProps<typeof text>

const Text = ({ size, tone, className, ...props }: TextProps) => (
	<NudeText {...props} className={text({ size, tone, class: className })} />
)

export { Text }
export type { TextProps }
