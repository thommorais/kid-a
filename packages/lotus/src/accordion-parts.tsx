'use client'

import * as Nude from '@journ/nude/accordion-parts'
import { ChevronDown } from 'lucide-react'
import { cn } from './lib/cn'
import { pressReset } from './lib/interactive'
import { useExpand } from './lib/use-enter'
import { displayHeading } from './lib/text-styles'
import type { Styled } from '@journ/nude/styled'

const Root: typeof Nude.Root = Nude.Root

const Item: Styled<typeof Nude.Item> = ({ className, ...props }) => (
	<Nude.Item {...props} className={cn('border-b border-current/15 last:border-b-0', className)} />
)

const Trigger: Styled<typeof Nude.Trigger> = ({ className, children, ...props }) => (
	<Nude.Trigger
		{...props}
		classNames={{ header: 'flex' }}
		className={cn(
			pressReset,
			displayHeading,
			'group flex flex-1 cursor-default items-center justify-between gap-4 py-3 text-left outline-none',
			'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journ-sky disabled:opacity-50',
			className,
		)}
	>
		{children}
		<ChevronDown aria-hidden className='size-5 shrink-0 transition-transform group-data-[state=open]:rotate-180' />
	</Nude.Trigger>
)

const Content: Styled<typeof Nude.Content> = ({ className, children, ...props }) => {
	const element = useExpand<HTMLDivElement>()

	return (
		<Nude.Content ref={element} {...props} className='overflow-hidden'>
			<div className={cn('pb-3 text-sm/5', className)}>{children}</div>
		</Nude.Content>
	)
}

export { Root, Item, Trigger, Content }
