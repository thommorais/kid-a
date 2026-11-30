import { Text as NudeText } from '@journ/nude-solid/text'
import { cn } from './lib/cn.js'
import { styledPart, type StyledPartProps } from './lib/styled-part.jsx'
import { tv } from './lib/tv.js'

type TextVariants = { size?: 'sm' | 'md' | 'lg'; tone?: 'default' | 'muted' }
const text = tv({
	base: 'text-pretty',
	variants: {
		size: { sm: 'text-xs/5', md: 'text-sm/6', lg: 'text-base/7' },
		tone: { default: '', muted: 'opacity-70' },
	},
	defaultVariants: { size: 'md', tone: 'default' },
})
const Text = styledPart<'p', TextVariants>(
	NudeText,
	props => text({ size: props.size, tone: props.tone, class: cn(props.class) }),
	['size', 'tone'],
)

type TextProps = StyledPartProps<'p', TextVariants>

export { Text }
export type { TextVariants, TextProps }
