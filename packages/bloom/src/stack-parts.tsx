'use client'

import * as Nude from '@journ/nude/stack-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { pressReset } from './lib/interactive'
import { displayTitle } from './lib/text-styles'
import { surfaceTones } from './lib/tones'
import { tv, type VariantProps } from './lib/tv'

const Root = ({ className, ...props }: Nude.RootProps) => (
	<Nude.Root {...props} className={cn('flex flex-col pt-6', className)} />
)

const stackItem = tv({
	base: 'rounded-bloom relative -mt-6 flex flex-col gap-3 p-5 pb-9 data-[active=true]:pb-5',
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
			'flex w-full cursor-pointer items-start justify-between gap-4 rounded-bloom text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bloom-sky',
			className,
		)}
	/>
)

const Content = ({ className, ...props }: ComponentPropsWithRef<'div'>) => (
	<Nude.Content {...props} className={cn('flex flex-col gap-3 data-[active=false]:hidden', className)} />
)

export { Content, Item, Root, Trigger }
