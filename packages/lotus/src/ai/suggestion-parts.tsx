'use client'

import * as Nude from '@journ/ok-computer/suggestion-parts'
import { button } from '../button'
import { cn } from '../lib/cn'
import { TouchTarget } from '../touch-target'

const Root: typeof Nude.Root = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn('flex flex-wrap gap-2', className)} />
)

const Item: typeof Nude.Item = ({ className, children, ...props }) => (
	<Nude.Item {...props} className={button({ tone: 'outline', class: cn('font-normal', className) })}>
		<TouchTarget>{children ?? props.prompt}</TouchTarget>
	</Nude.Item>
)

export { Item, Root }
