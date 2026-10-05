'use client'

import * as Nude from '@journ/nude/progress-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { tv, type VariantProps } from './lib/tv'
import { fills } from './lib/tones'

type RootProps = Nude.ProgressProps

const Root = ({ className, ...props }: RootProps) => (
	<Nude.Root {...props} className={cn('relative h-3 w-full overflow-hidden rounded-full bg-current/15', className)} />
)

const indicator = tv({
	base: 'size-full rounded-full transition-transform duration-300 ease-out',
	variants: {
		tone: fills,
	},
	defaultVariants: { tone: 'coral' },
})

type IndicatorProps = ComponentPropsWithRef<typeof Nude.Indicator> & VariantProps<typeof indicator>

const Indicator = ({ tone, className, ...props }: IndicatorProps) => (
	<Nude.Indicator {...props} className={indicator({ tone, class: className })} />
)

export { Root, Indicator }
export type { RootProps as ProgressProps }
