'use client'

import * as Nude from '@journ/nude/radio-parts'
import type { ComponentPropsWithRef, JSX } from 'react'
import { cn } from './lib/cn'
import { interactive, pressReset } from './lib/interactive'
import { line } from './lib/theme'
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

type RadioCardShape = 'row' | 'tile'

const radioCard: Recipe<{ shape?: RadioCardShape }> = tv({
	base: `${interactive} ${line} rounded-bloom flex border text-left data-[state=checked]:border-current data-[state=checked]:bg-current/10`,
	variants: {
		shape: {
			row: 'w-full items-center gap-3 px-4 py-3',
			tile: 'min-h-18 flex-col items-start justify-between gap-3 p-3 font-mono text-xs uppercase [&>svg]:size-4',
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
			'ml-auto grid size-4 shrink-0 place-items-center rounded-full border border-current [&>svg]:size-3',
			'data-[state=unchecked]:opacity-40 data-[state=unchecked]:[&>svg]:hidden',
			className,
		)}
	/>
)

export { Card, CardIndicator, Group, Item }
export type { CardProps, RadioCardShape }
