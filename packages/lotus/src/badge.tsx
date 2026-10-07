import { Badge as NudeBadge } from '@journ/nude/badge'
import type { ComponentPropsWithRef, JSX } from 'react'
import { tv } from './lib/tv'
import { inkTone, solidTones, type SolidTone } from './lib/tones'

const badge = tv({
	base: 'inline-flex items-center rounded-full px-2 py-0.5 text-xs/5 font-semibold tabular-nums',
	variants: {
		tone: {
			...solidTones,
			ink: inkTone,
		},
	},
	defaultVariants: { tone: 'neutral' },
})

type BadgeTone = SolidTone | 'ink'

type BadgeProps = ComponentPropsWithRef<'span'> & { tone?: BadgeTone }

const Badge = ({ tone, className, ...props }: BadgeProps): JSX.Element => (
	<NudeBadge {...props} className={badge({ tone, class: className })} />
)

export { Badge }
export type { BadgeProps }
