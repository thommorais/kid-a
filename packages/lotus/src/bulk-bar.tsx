import { BulkBar as Nude } from '@journ/nude/bulk-bar'
import { cn } from './lib/cn'
import { raised } from './lib/theme'
import type { Styled } from '@journ/nude/styled'

/** Render it while something is selected; it floats at the bottom of the page. */
const Root: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Root
		role='toolbar'
		{...props}
		className={cn(raised, 'sticky bottom-4 flex items-center gap-3 rounded-full p-2 pl-5 shadow-lg', className)}
	/>
)

const Count: Styled<'p'> = ({ className, ...props }) => (
	<Nude.Count aria-live='polite' {...props} className={cn('text-sm/6 font-medium tabular-nums', className)} />
)

const Actions: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Actions {...props} className={cn('ml-auto flex items-center gap-1', className)} />
)

const BulkBar: {
	Root: typeof Root
	Count: typeof Count
	Actions: typeof Actions
} = { Root, Count, Actions }

export { BulkBar }
