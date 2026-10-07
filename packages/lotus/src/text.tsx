import { Text as NudeText } from '@journ/nude/text'
import type { ComponentPropsWithRef, JSX } from 'react'
import { tv } from './lib/tv'

const text = tv({
	base: 'text-pretty',
	variants: {
		size: { sm: 'text-xs/5', md: 'text-sm/6', lg: 'text-base/7' },
		tone: { default: '', muted: 'opacity-70' },
	},
	defaultVariants: { size: 'md', tone: 'default' },
})

type TextSize = 'sm' | 'md' | 'lg'
type TextTone = 'default' | 'muted'

type TextProps = ComponentPropsWithRef<'p'> & { size?: TextSize; tone?: TextTone }

const Text = ({ size, tone, className, ...props }: TextProps): JSX.Element => (
	<NudeText {...props} className={text({ size, tone, class: className })} />
)

export { Text }
export type { TextProps }
