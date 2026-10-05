'use client'

import * as Nude from '@journ/nude/radio-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { pressReset } from './lib/interactive'
import { TouchTarget } from './touch-target'

const Group = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Group>) => (
	<Nude.Group {...props} className={cn('flex flex-col gap-3', className)} />
)

const Item = ({ className, ...props }: Omit<ComponentPropsWithRef<typeof Nude.Item>, 'classNames' | 'children'>) => (
	<Nude.Item
		{...props}
		classNames={{ indicator: 'bg-bloom-coral block size-3 rounded-full' }}
		className={cn(
			pressReset,
			'relative grid size-6 shrink-0 cursor-default place-items-center rounded-full border-2 border-current/30 outline-none transition-colors',
			'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bloom-sky',
			'data-[state=checked]:border-bloom-coral disabled:pointer-events-none disabled:opacity-50',
			className,
		)}
	>
		<TouchTarget />
	</Nude.Item>
)

export { Group, Item }
