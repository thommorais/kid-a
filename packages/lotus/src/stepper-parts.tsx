'use client'

import * as Nude from '@journ/nude/stepper-parts'
import { Check } from 'lucide-react'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { mutedText } from './lib/text-styles'

const Root = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Root>) => (
	<Nude.Root {...props} className={cn('flex flex-col gap-4 sm:flex-row sm:gap-6', className)} />
)

const Item = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Item>) => (
	<Nude.Item
		{...props}
		className={cn('group flex flex-1 items-start gap-3 data-[status=upcoming]:opacity-60', className)}
	/>
)

/** Shows a check for completed steps and the step number otherwise. */
const Indicator = ({ className, children, ...props }: ComponentPropsWithRef<'span'>) => {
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

const Label = ({ className, ...props }: ComponentPropsWithRef<'span'>) => (
	<Nude.Label {...props} className={cn('block text-sm/6 font-medium', className)} />
)

const Description = ({ className, ...props }: ComponentPropsWithRef<'span'>) => (
	<Nude.Description {...props} className={cn('block', mutedText, className)} />
)

export { Root, Item, Indicator, Label, Description }
