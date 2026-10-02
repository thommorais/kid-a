import { Stat as Nude } from '@journ/nude/stat'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { displayLabel } from './lib/text-styles'

const Root = ({ className, ...props }: ComponentPropsWithRef<'div'>) => (
	<Nude.Root {...props} className={cn('flex flex-col gap-1', className)} />
)

const Label = ({ className, ...props }: ComponentPropsWithRef<'p'>) => (
	<Nude.Label {...props} className={cn(displayLabel, className)} />
)

const Value = ({ className, ...props }: ComponentPropsWithRef<'p'>) => (
	<Nude.Value {...props} className={cn('font-journ-display text-5xl/none font-semibold tabular-nums', className)} />
)

const Hint = ({ className, ...props }: ComponentPropsWithRef<'p'>) => (
	<Nude.Hint {...props} className={cn('text-xs/4 opacity-70', className)} />
)

const Stat = { Root, Label, Value, Hint }

export { Stat }
