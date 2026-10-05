'use client'

import * as Nude from '@journ/nude/navigation-menu-parts'
import { ChevronDown } from 'lucide-react'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { interactive } from './lib/interactive'
import { floatingSurface } from './lib/overlay'
import { controlSize, selectedWhenCurrent } from './lib/text-styles'
import { useDropEnter } from './lib/use-enter'

/** Includes the viewport, the panel that Content opens into. */
const Root = ({ className, ...props }: Omit<ComponentPropsWithRef<typeof Nude.Root>, 'classNames'>) => (
	<Nude.Root
		{...props}
		className={cn('relative flex max-w-max flex-1 items-center justify-center', className)}
		classNames={{
			viewportPosition: 'absolute top-full left-0 flex w-full justify-center pt-2',
			viewport: cn(
				floatingSurface,
				'relative h-(--radix-navigation-menu-viewport-height) w-full origin-top overflow-hidden p-0 md:w-(--radix-navigation-menu-viewport-width)',
			),
		}}
	/>
)

const List = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.List>) => (
	<Nude.List {...props} className={cn('flex list-none items-center gap-1', className)} />
)

const Item = Nude.Item

const pill = (className?: string) =>
	cn(interactive, controlSize, 'inline-flex items-center gap-1.5 rounded-full px-4 font-medium', className)

const Trigger = ({ className, children, ...props }: ComponentPropsWithRef<typeof Nude.Trigger>) => (
	<Nude.Trigger {...props} className={pill(cn('group', className))}>
		{children}
		<ChevronDown aria-hidden className='size-4 transition-transform group-data-[state=open]:rotate-180' />
	</Nude.Trigger>
)

const Content = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Content>) => {
	const panel = useDropEnter()

	return <Nude.Content ref={panel} {...props} className={cn('w-full p-2 md:w-96', className)} />
}

const Link = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Link>) => (
	<Nude.Link {...props} className={pill(cn(selectedWhenCurrent, className))} />
)

export { Content, Item, Link, List, Root, Trigger }
