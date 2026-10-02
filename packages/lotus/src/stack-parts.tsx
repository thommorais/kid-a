'use client'

import * as Nude from '@journ/nude/stack-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { pressReset } from './lib/interactive'
import { surfaceTones } from './lib/tones'
import { tv, type VariantProps } from './lib/tv'
import { displayTitle } from './lib/text-styles'

/**
 * Activating an item moves it to the end of the stack (the front) and the
 * remaining items keep their relative order. Positions are animated with a FLIP
 * transition so every item glides to its new place.
 */
const Root = ({ className, ...props }: Nude.RootProps) => (
	<Nude.Root {...props} className={cn('flex flex-col pt-6', className)} />
)

const stackItem = tv({
	base: 'rounded-journ relative -mt-6 flex flex-col gap-3 p-5 pb-9 data-[active=true]:pb-5',
	variants: { tone: surfaceTones },
	defaultVariants: { tone: 'surface' },
})

type ItemProps = Nude.ItemProps & VariantProps<typeof stackItem>

const Item = ({ tone, className, ...props }: ItemProps) => (
	<Nude.Item {...props} className={stackItem({ tone, class: className })} />
)

const Trigger = ({ className, ...props }: ComponentPropsWithRef<'button'>) => (
	<Nude.Trigger
		{...props}
		className={cn(
			pressReset,
			displayTitle,
			'flex w-full cursor-pointer items-start justify-between gap-4 rounded-journ text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-journ-sky',
			className,
		)}
	/>
)

const Content = ({ className, ...props }: ComponentPropsWithRef<'div'>) => (
	<Nude.Content {...props} className={cn('flex flex-col gap-3 data-[active=false]:hidden', className)} />
)

export { Root, Item, Trigger, Content }
