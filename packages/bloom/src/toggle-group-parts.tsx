'use client'

import * as Nude from '@journ/nude/toggle-group-parts'
import { cn } from './lib/cn'
import { pressReset } from './lib/interactive'
import { controlSize, neutralWhenOn, selectedWhenOn } from './lib/text-styles'
import { TouchTarget } from './touch-target'
import type { Styled } from '@journ/nude/styled'

const Root: Styled<typeof Nude.Root> = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn('inline-flex items-center bg-current/8 p-1', className)} />
)

const Item: Styled<typeof Nude.Item> = ({ className, ...props }) => (
	<Nude.Item
		{...props}
		className={cn(
			pressReset,
			controlSize,
			'inline-flex cursor-default items-center justify-center gap-1.5 px-3 font-medium outline-none transition-colors data-[state=off]:text-current/60',
			'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bloom-sky [&>svg]:size-4',
			selectedWhenOn,
			'disabled:pointer-events-none disabled:opacity-50',
			className,
		)}
	/>
)

const Chips: Styled<typeof Nude.Root> = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn('flex flex-wrap items-center gap-1.75', className)} />
)

const Chip: Styled<typeof Nude.Item> = ({ className, children, ...props }) => (
	<Nude.Item
		{...props}
		className={cn(
			pressReset,
			'rounded-bloom border border-current/15 relative inline-flex cursor-default items-center gap-1.5 px-3 py-2 font-mono text-[0.625rem]/[0.875rem] tracking-wider uppercase outline-none transition-colors data-[state=off]:text-current/70',
			'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bloom-sky [&>[data-slot=chip-dot]]:size-1.75',
			neutralWhenOn,
			'disabled:pointer-events-none disabled:opacity-50',
			className,
		)}
	>
		<TouchTarget>{children}</TouchTarget>
	</Nude.Item>
)

export { Root, Item, Chips, Chip }
