'use client'

import { createRequiredContext } from '@journ/lift'
import * as RadixProgress from '@radix-ui/react-progress'
import type { ComponentPropsWithRef } from 'react'

const [PercentageContext, usePercentage] = createRequiredContext<number>('Progress.Root')

type RootProps = Omit<ComponentPropsWithRef<typeof RadixProgress.Root>, 'value'> & { value: number }

const Root = ({ value, max = 100, ...props }: RootProps) => {
	const percentage = Math.min(100, Math.max(0, (value / max) * 100))

	return (
		<PercentageContext value={percentage}>
			<RadixProgress.Root data-slot='progress' value={value} max={max} {...props} />
		</PercentageContext>
	)
}

/** Slides in from the left as the value grows. */
const Indicator = ({ style, ...props }: ComponentPropsWithRef<typeof RadixProgress.Indicator>) => {
	const percentage = usePercentage()

	return (
		<RadixProgress.Indicator
			data-slot='progress-indicator'
			{...props}
			style={{ ...style, transform: `translateX(-${100 - percentage}%)` }}
		/>
	)
}

export { Root, Indicator }
export type { RootProps as ProgressProps }
