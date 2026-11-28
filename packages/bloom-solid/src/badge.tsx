import { Badge as NudeBadge } from '@journ/nude-solid/badge'
import { cn } from './lib/cn.js'
import { styledPart, type StyledPartProps } from './lib/styled-part.jsx'
import { inkTone, labelTones, type LabelTone } from './lib/tones.js'
import { tv } from './lib/tv.js'

type BadgeTone = LabelTone | 'ink'
const badge = tv({
	base: 'inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-xs/5 tabular-nums',
	variants: { tone: { ...labelTones, ink: inkTone } },
	defaultVariants: { tone: 'neutral' },
})
const Badge = styledPart<'span', { tone?: BadgeTone }>(
	NudeBadge,
	props => badge({ tone: props.tone, class: cn(props.class) }),
	['tone'],
)

type BadgeProps = StyledPartProps<'span', { tone?: BadgeTone }>

export { Badge }
export type { BadgeTone, BadgeProps }
