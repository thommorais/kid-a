'use client'

import * as Nude from '@journ/nude/toggle-group-parts'
import { cn } from './lib/cn'
import { pressReset } from './lib/interactive'
import { controlSize, selectedWhenOn } from './lib/text-styles'
import type { Styled } from '@journ/nude/styled'

const Root: Styled<typeof Nude.Root> = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn('inline-flex items-center gap-1 rounded-full bg-current/10 p-1.5', className)} />
)

const Item: Styled<typeof Nude.Item> = ({ className, ...props }) => (
	<Nude.Item
		{...props}
		className={cn(
			pressReset,
			controlSize,
			'inline-flex cursor-default items-center justify-center gap-1.5 rounded-full px-4 font-medium outline-none transition-colors',
			'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journ-sky [&>svg]:size-4',
			selectedWhenOn,
			'disabled:pointer-events-none disabled:opacity-50',
			className,
		)}
	/>
)

export { Root, Item }
