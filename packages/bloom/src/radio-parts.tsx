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
		classNames={{ indicator: 'bg-current block size-2 rounded-full' }}
		className={cn(
			pressReset,
			'relative grid size-4 shrink-0 cursor-default place-items-center rounded-full border border-current outline-none transition-colors',
			'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bloom-sky',
			'disabled:pointer-events-none disabled:opacity-50',
			className,
		)}
	>
		<TouchTarget />
	</Nude.Item>
)

export { Group, Item }
