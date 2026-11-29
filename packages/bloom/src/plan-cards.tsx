import { PlanCards as Nude } from '@journ/nude/plan-cards'
import type { ComponentPropsWithRef, JSX } from 'react'
import { cardRoot, type CardProps } from './card'
import { cn } from './lib/cn'
import { displayTitle, mutedText } from './lib/text-styles'
import { line } from './lib/theme'
import { ToggleGroup } from './toggle-group'

const Root = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Root>): JSX.Element => (
	<Nude.Root {...props} className={cn('grid w-full grid-cols-1 gap-4 md:grid-cols-2', className)} />
)

const Plan = ({ tone, className, ...props }: CardProps): JSX.Element => (
	<Nude.Plan {...props} className={cardRoot({ tone, class: cn('h-full gap-6 md:p-8', className) })} />
)

const Header = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Header>): JSX.Element => (
	<Nude.Header {...props} className={cn('flex flex-col items-start gap-2', className)} />
)

const Title = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Title>): JSX.Element => (
	<Nude.Title {...props} className={cn(displayTitle, className)} />
)

const Description = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Description>): JSX.Element => (
	<Nude.Description {...props} className={cn(mutedText, className)} />
)

const Price = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Price>): JSX.Element => (
	<Nude.Price
		{...props}
		className={cn('flex flex-wrap items-baseline gap-2 font-mono text-4xl/10 tracking-tight tabular-nums', className)}
	/>
)

const Features = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Features>): JSX.Element => (
	<Nude.Features {...props} className={cn(line, 'flex flex-1 flex-col gap-3 border-t pt-6', className)} />
)

const Feature = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Feature>): JSX.Element => (
	<Nude.Feature
		{...props}
		className={cn('flex items-start gap-3 text-sm/5 [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0', className)}
	/>
)

const Footer = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Footer>): JSX.Element => (
	<Nude.Footer {...props} className={cn('mt-auto flex flex-col gap-3 [&>button]:w-full [&>a]:w-full', className)} />
)

const PlanCards: {
	Root: typeof Root
	Plan: typeof Plan
	Header: typeof Header
	Title: typeof Title
	Description: typeof Description
	Price: typeof Price
	Features: typeof Features
	Feature: typeof Feature
	Footer: typeof Footer
	Billing: typeof ToggleGroup.Root
	BillingOption: typeof ToggleGroup.Item
} = {
	Root,
	Plan,
	Header,
	Title,
	Description,
	Price,
	Features,
	Feature,
	Footer,
	Billing: ToggleGroup.Root,
	BillingOption: ToggleGroup.Item,
}

export { PlanCards }
