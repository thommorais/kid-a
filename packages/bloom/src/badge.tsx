import { Badge as NudeBadge } from '@journ/nude/badge'
import type { ComponentPropsWithRef } from 'react'
import { tv, type VariantProps } from './lib/tv'
import { inkTone, labelTones } from './lib/tones'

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

type BadgeProps = ComponentPropsWithRef<'span'> & VariantProps<typeof badge>

const Badge = ({ tone, className, ...props }: BadgeProps) => (
	<NudeBadge {...props} className={badge({ tone, class: className })} />
)

export { Badge }
export type { BadgeProps }
