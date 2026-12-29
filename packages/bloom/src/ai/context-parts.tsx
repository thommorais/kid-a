'use client'

import type { Styled } from '@journ/nude/styled'
import * as Nude from '@journ/ok-computer/context-parts'
import type { JSX } from 'react'
import { cn } from '../lib/cn'
import { trackFill } from '../lib/theme'
import * as Popover from '../popover-parts'
import { TouchTarget } from '../touch-target'
import { smallAction } from './lib/classes'

const Root: typeof Nude.Root = Nude.Root

const Trigger: typeof Nude.Trigger = ({ className, children, ...props }) => {
	const { percent } = Nude.useContextUsage().state
	return (
		<Nude.Trigger
			{...(!children && { 'aria-label': `${percent}% context used` })}
			{...props}
			className={cn(smallAction, 'tabular-nums', className)}
		>
			<TouchTarget>{children ?? `${percent}%`}</TouchTarget>
		</Nude.Trigger>
	)
}

const Content: Styled<typeof Popover.Content> = ({ className, ...props }) => (
	<Popover.Content {...props} className={cn('flex w-56 flex-col gap-2 text-sm/6', className)} />
)

const Meter: typeof Nude.Meter = ({ className, ...props }) => (
	<Nude.Meter
		{...props}
		className={cn(
			'h-1.5 w-full appearance-none overflow-hidden rounded-full [&::-moz-progress-bar]:bg-current [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:bg-current',
			trackFill,
			className,
		)}
	/>
)

const Summary = (): JSX.Element => {
	const { used, limit } = Nude.useContextUsage().state
	return (
		<span className='flex items-baseline justify-between gap-2'>
			<span className='font-medium'>Context</span>
			<span className='font-mono text-xs/6 tabular-nums opacity-60'>
				{used} / {limit}
			</span>
		</span>
	)
}

export { Content, Meter, Root, Summary, Trigger }
