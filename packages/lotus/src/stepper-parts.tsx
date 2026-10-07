'use client'

import * as Nude from '@journ/nude/stepper-parts'
import { Check } from 'lucide-react'
import { cn } from './lib/cn'
import { mutedText } from './lib/text-styles'
import type { Styled } from '@journ/nude/styled'

const Root: Styled<typeof Nude.Root> = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn('flex flex-col gap-4 sm:flex-row sm:gap-6', className)} />
)

const Item: Styled<typeof Nude.Item> = ({ className, ...props }) => (
	<Nude.Item
		{...props}
		className={cn('group flex flex-1 items-start gap-3 data-[status=upcoming]:opacity-60', className)}
	/>
)

const Indicator: Styled<'span'> = ({ className, children, ...props }) => {
	const { status } = Nude.useStepperItem()

	return (
		<Nude.Indicator
			{...props}
			className={cn(
				'grid size-8 shrink-0 place-items-center rounded-full bg-current/15 text-sm font-semibold tabular-nums',
				'group-data-[status=current]:bg-journ-sky group-data-[status=current]:text-journ-ink',
				'group-data-[status=complete]:bg-journ-mint group-data-[status=complete]:text-journ-ink [&>svg]:size-4',
				className,
			)}
		>
			{children ?? (status === 'complete' ? <Check /> : undefined)}
		</Nude.Indicator>
	)
}

const Label: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Label {...props} className={cn('block text-sm/6 font-medium', className)} />
)

const Description: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Description {...props} className={cn('block', mutedText, className)} />
)

export { Description, Indicator, Item, Label, Root }
