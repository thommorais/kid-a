'use client'

import * as Nude from '@journ/nude/quantity-input-parts'
import { Minus, Plus } from 'lucide-react'
import type { JSX } from 'react'
import { composerInput, composerRoot } from './composer'
import type { IconButtonProps } from './icon-button'
import { cn } from './lib/cn'
import { tv, type Recipe } from './lib/tv'
import { stepButton } from './step-button'
import type { Styled } from '@journ/nude/styled'

type QuantityInputSize = 'md' | 'lg'

const quantityRoot: Recipe<{ size?: QuantityInputSize }> = tv({
	base: 'group/quantity',
	variants: {
		size: {
			md: composerRoot(),
			lg: 'flex items-center gap-3.5 has-disabled:opacity-50',
		},
	},
	defaultVariants: { size: 'md' },
})

type RootProps = Nude.RootProps & { size?: QuantityInputSize }

const Root = ({ size = 'md', className, ...props }: RootProps): JSX.Element => (
	<Nude.Root {...props} data-size={size} className={quantityRoot({ size, class: className })} />
)

const Decrement = ({ tone, size, className, children, ...props }: IconButtonProps): JSX.Element => (
	<Nude.Decrement {...props} {...stepButton(Minus, { tone, size, className, children })} />
)

const Increment = ({ tone, size, className, children, ...props }: IconButtonProps): JSX.Element => (
	<Nude.Increment {...props} {...stepButton(Plus, { tone, size, className, children })} />
)

const Field: Styled<typeof Nude.Field> = ({ className, ...props }) => (
	<Nude.Field
		{...props}
		className={composerInput(
			cn(
				'text-center font-mono tabular-nums group-data-[size=lg]/quantity:mx-auto group-data-[size=lg]/quantity:flex-none group-data-[size=lg]/quantity:field-sizing-content group-data-[size=lg]/quantity:p-0 group-data-[size=lg]/quantity:text-[3.5rem]/[0.95] group-data-[size=lg]/quantity:font-medium group-data-[size=lg]/quantity:tracking-tight group-data-[size=lg]/quantity:group-has-data-[slot=quantity-input-unit]/quantity:mr-0',
				className,
			),
		)}
	/>
)

const Unit: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Unit
		{...props}
		className={cn(
			'pr-1 font-mono text-[0.625rem]/[0.875rem] tracking-wider uppercase opacity-60 group-data-[size=lg]/quantity:mr-auto group-data-[size=lg]/quantity:-ml-2 group-data-[size=lg]/quantity:self-end group-data-[size=lg]/quantity:pr-0 group-data-[size=lg]/quantity:pb-1.5',
			className,
		)}
	/>
)

export { Decrement, Field, Increment, Root, Unit }
export type { QuantityInputSize, RootProps }
