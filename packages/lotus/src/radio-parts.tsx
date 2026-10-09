'use client'

import * as Nude from '@journ/nude/radio-parts'
import type { ComponentPropsWithRef, JSX } from 'react'
import { cn } from './lib/cn'
import { interactive, pressReset } from './lib/interactive'
import { tv, type Recipe } from './lib/tv'
import { TouchTarget } from './touch-target'
import type { Styled } from '@journ/nude/styled'

const Group: Styled<typeof Nude.Group> = ({ className, ...props }) => (
	<Nude.Group {...props} className={cn('flex flex-col gap-3', className)} />
)

const Item = ({
	className,
	...props
}: Omit<ComponentPropsWithRef<typeof Nude.Item>, 'classNames' | 'children'>): JSX.Element => (
	<Nude.Item
		{...props}
		classNames={{ indicator: 'bg-journ-coral block size-3 rounded-full' }}
		className={cn(
			pressReset,
			'relative grid size-6 shrink-0 cursor-default place-items-center rounded-full border-2 border-current/30 outline-none transition-colors',
			'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journ-sky',
			'data-[state=checked]:border-journ-coral disabled:pointer-events-none disabled:opacity-50',
			className,
		)}
	>
		<TouchTarget />
	</Nude.Item>
)

type RadioCardShape = 'row' | 'tile'

const radioCard: Recipe<{ shape?: RadioCardShape }> = tv({
	base: `${interactive} flex text-left`,
	variants: {
		shape: {
			row: 'data-[state=checked]:border-journ-sky w-full items-center gap-3 rounded-3xl border-2 border-transparent px-4 py-3 data-[state=checked]:bg-current/10',
			tile: 'data-[state=checked]:bg-journ-coral data-[state=checked]:text-journ-ink min-h-18 flex-col items-start justify-between gap-3 rounded-2xl bg-current/10 p-3 font-mono text-xs uppercase [&>svg]:size-5',
		},
	},
	defaultVariants: { shape: 'row' },
})

type CardProps = { shape?: RadioCardShape } & ComponentPropsWithRef<typeof Nude.Card>

const Card = ({ shape, className, children, ...props }: CardProps): JSX.Element => (
	<Nude.Card {...props} className={radioCard({ shape, class: className })}>
		<TouchTarget>{children}</TouchTarget>
	</Nude.Card>
)

const CardIndicator = ({
	className,
	...props
}: Omit<ComponentPropsWithRef<typeof Nude.CardIndicator>, 'forceMount'>): JSX.Element => (
	<Nude.CardIndicator
		{...props}
		forceMount
		className={cn(
			'ml-auto grid size-6 shrink-0 place-items-center rounded-full border-2 border-current/30 transition-colors [&>svg]:size-3.5',
			'data-[state=unchecked]:[&>svg]:hidden',
			'data-[state=checked]:border-journ-sky data-[state=checked]:bg-journ-sky data-[state=checked]:text-journ-ink',
			className,
		)}
	/>
)

export { Card, CardIndicator, Group, Item }
export type { CardProps, RadioCardShape }
