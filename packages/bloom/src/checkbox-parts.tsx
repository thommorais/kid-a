'use client'

import * as Nude from '@journ/nude/checkbox-parts'
import { Check, Minus } from 'lucide-react'
import { cn } from './lib/cn'
import { pressReset } from './lib/interactive'
import { TouchTarget } from './touch-target'
import type { Styled } from '@journ/nude/styled'

const Root: Styled<typeof Nude.Root> = ({ className, children, ...props }) => (
	<Nude.Root
		{...props}
		className={cn(
			pressReset,
			'group relative grid size-4 shrink-0 cursor-default place-items-center border border-current/30 outline-none transition-colors',
			'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bloom-sky',
			'data-[state=checked]:bg-current/10',
			'data-[state=indeterminate]:bg-current/10',
			'disabled:pointer-events-none disabled:opacity-50',
			className,
		)}
	>
		<TouchTarget />
		{children}
	</Nude.Root>
)

/** Shows a check, or a minus when the root is indeterminate. Pass children to use your own icon. */
const Indicator: Styled<typeof Nude.Indicator> = ({ className, children, ...props }) => (
	<Nude.Indicator {...props} className={cn('grid place-items-center [&>svg]:size-3', className)}>
		{children ?? (
			<>
				<Check className='group-data-[state=indeterminate]:hidden' />
				<Minus className='hidden group-data-[state=indeterminate]:block' />
			</>
		)}
	</Nude.Indicator>
)

export { Root, Indicator }
