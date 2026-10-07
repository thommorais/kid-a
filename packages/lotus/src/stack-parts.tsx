'use client'

import * as Nude from '@journ/nude/stack-parts'
import type { JSX } from 'react'
import { cn } from './lib/cn'
import { pressReset } from './lib/interactive'
import { displayTitle } from './lib/text-styles'
import { surfaceTones, type SurfaceTone } from './lib/tones'
import { tv } from './lib/tv'
import type { Styled } from '@journ/nude/styled'

const Root = ({ className, ...props }: Nude.RootProps): JSX.Element => (
	<Nude.Root {...props} className={cn('flex flex-col pt-6', className)} />
)

const stackItem = tv({
	base: 'rounded-journ relative -mt-6 flex flex-col gap-3 p-5 pb-9 data-[active=true]:pb-5',
	variants: { tone: surfaceTones },
	defaultVariants: { tone: 'surface' },
})

type ItemProps = Nude.ItemProps & { tone?: SurfaceTone }

const Item = ({ tone, className, ...props }: ItemProps): JSX.Element => (
	<Nude.Item {...props} className={stackItem({ tone, class: className })} />
)

const Trigger: Styled<'button'> = ({ className, ...props }) => (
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

const Content: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Content {...props} className={cn('flex flex-col gap-3 data-[active=false]:hidden', className)} />
)

export { Content, Item, Root, Trigger }
