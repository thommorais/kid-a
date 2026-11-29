'use client'

import { ChatDemoRail as Nude } from '@journ/nude/chat-demo-rail'
import type { Styled } from '@journ/nude/styled'
import { cn } from './lib/cn'
import { interactive } from './lib/interactive'
import { surface } from './lib/theme'
import { TouchTarget } from './touch-target'

const Root: Styled<typeof Nude.Root> = ({ className, ...props }) => (
	<Nude.Root
		{...props}
		className={cn('grid w-full grid-cols-1 gap-3 data-[orientation=horizontal]:sm:grid-cols-3', className)}
	/>
)

const Item: Styled<typeof Nude.Item> = ({ className, children, ...props }) => (
	<Nude.Item
		{...props}
		className={cn(
			interactive,
			surface,
			'rounded-journ flex min-w-0 flex-col items-start justify-start gap-3 p-5 text-left text-sm/5 transition-colors data-[state=on]:bg-journ-yellow data-[state=on]:text-journ-ink [&>svg]:size-5 [&>svg]:shrink-0',
			className,
		)}
	>
		<TouchTarget>{children}</TouchTarget>
	</Nude.Item>
)

export { Root, Item }
