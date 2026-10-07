'use client'

import * as Nude from '@journ/nude/progress-parts'
import type { ComponentPropsWithRef, JSX } from 'react'
import { cn } from './lib/cn'
import { tv } from './lib/tv'
import { fills, type Fill } from './lib/tones'

type RootProps = Nude.ProgressProps

const Root = ({ className, ...props }: RootProps): JSX.Element => (
	<Nude.Root {...props} className={cn('relative h-4 w-full overflow-hidden bg-current/10', className)} />
)

const indicator = tv({
	base: 'size-full transition-transform duration-300 ease-out',
	variants: {
		tone: fills,
	},
	defaultVariants: { tone: 'neutral' },
})

type IndicatorProps = ComponentPropsWithRef<typeof Nude.Indicator> & { tone?: Fill }

const Indicator = ({ tone, className, ...props }: IndicatorProps): JSX.Element => (
	<Nude.Indicator {...props} className={indicator({ tone, class: className })} />
)

export { Root, Indicator }
export type { RootProps as ProgressProps }
