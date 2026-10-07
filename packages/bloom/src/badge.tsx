import { Badge as NudeBadge } from '@journ/nude/badge'
import type { ComponentPropsWithRef, JSX } from 'react'
import { tv } from './lib/tv'
import { inkTone, labelTones, type LabelTone } from './lib/tones'

const badge = tv({
	base: 'inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-xs/5 tabular-nums',
	variants: {
		tone: {
			...labelTones,
			ink: inkTone,
		},
	},
	defaultVariants: { tone: 'neutral' },
})

type BadgeTone = LabelTone | 'ink'

type BadgeProps = ComponentPropsWithRef<'span'> & { tone?: BadgeTone }

const Badge = ({ tone, className, ...props }: BadgeProps): JSX.Element => (
	<NudeBadge {...props} className={badge({ tone, class: className })} />
)

export { Badge }
export type { BadgeProps }
