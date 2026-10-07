import { Stat as Nude } from '@journ/nude/stat'
import { cn } from './lib/cn'
import { displayLabel } from './lib/text-styles'
import type { Styled } from '@journ/nude/styled'

const Root: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn('flex flex-col gap-1', className)} />
)

const Label: Styled<'p'> = ({ className, ...props }) => (
	<Nude.Label {...props} className={cn(displayLabel, className)} />
)

const Value: Styled<'p'> = ({ className, ...props }) => (
	<Nude.Value {...props} className={cn('font-journ-display text-5xl/none font-semibold tabular-nums', className)} />
)

const Hint: Styled<'p'> = ({ className, ...props }) => (
	<Nude.Hint {...props} className={cn('text-xs/4 opacity-70', className)} />
)

const Stat: {
	Root: typeof Root
	Label: typeof Label
	Value: typeof Value
	Hint: typeof Hint
} = { Root, Label, Value, Hint }

export { Stat }
