'use client'

import * as Nude from '@journ/ok-computer/attachment-parts'
import { cn } from '../lib/cn'
import { interactive } from '../lib/interactive'
import { faintBorder } from '../lib/theme'
import { labelledButton } from './lib/labelled-button'

const Root: typeof Nude.Root = ({ className, ...props }) => (
	<Nude.Root
		{...props}
		className={cn(
			'inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full border py-0.5 pr-0.5 pl-2.5 text-xs/5',
			faintBorder,
			className,
		)}
	/>
)

const Name: typeof Nude.Name = ({ className, ...props }) => (
	<Nude.Name
		{...props}
		className={cn('min-w-0 truncate [&[href]]:underline-offset-2 [&[href]]:hover:underline', className)}
	/>
)

const Size: typeof Nude.Size = ({ className, ...props }) => (
	<Nude.Size {...props} className={cn('shrink-0 font-mono tabular-nums opacity-70', className)} />
)

const Remove: typeof Nude.Remove = labelledButton(Nude.Remove, cn(interactive, 'rounded-xl px-1.5'), '×')

export { Name, Remove, Root, Size }
