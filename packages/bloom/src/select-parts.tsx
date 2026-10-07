'use client'

import * as Nude from '@journ/nude/select-parts'
import { Check, ChevronDown } from 'lucide-react'
import type { ComponentPropsWithRef, JSX } from 'react'
import { cn } from './lib/cn'
import { pressReset } from './lib/interactive'
import { floatingItem, floatingLabel, floatingSeparator, floatingSurface } from './lib/overlay'
import { control } from './lib/theme'
import { usePopEnter } from './lib/use-enter'
import type { Styled } from '@journ/nude/styled'

const Root: typeof Nude.Root = Nude.Root
const Group: typeof Nude.Group = Nude.Group
const Value: typeof Nude.Value = Nude.Value

const Trigger = ({ className, ...props }: Omit<ComponentPropsWithRef<typeof Nude.Trigger>, 'icon'>): JSX.Element => (
	<Nude.Trigger
		{...props}
		icon={<ChevronDown aria-hidden className='size-4' />}
		className={cn(
			pressReset,
			control,
			'inline-flex items-center justify-between gap-3 rounded-bloom py-2.5 pr-3 pl-3 text-base/6 outline-none sm:py-1.5 sm:text-sm/6',
			'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bloom-sky data-disabled:opacity-50 data-placeholder:opacity-60',
			className,
		)}
	/>
)

const Content = ({
	className,
	...props
}: Omit<ComponentPropsWithRef<typeof Nude.Content>, 'classNames'>): JSX.Element => {
	const panel = usePopEnter()

	return (
		<Nude.Content
			ref={panel}
			sideOffset={6}
			{...props}
			classNames={{ viewport: 'scrollbar-bloom max-h-(--radix-select-content-available-height)' }}
			className={cn(floatingSurface, 'min-w-(--radix-select-trigger-width)', className)}
		/>
	)
}

const Item = ({ className, ...props }: Omit<ComponentPropsWithRef<typeof Nude.Item>, 'indicator'>): JSX.Element => (
	<Nude.Item {...props} indicator={<Check />} className={cn(floatingItem, 'justify-between', className)} />
)

const Label: Styled<typeof Nude.Label> = ({ className, ...props }) => (
	<Nude.Label {...props} className={cn(floatingLabel, className)} />
)

const Separator: Styled<typeof Nude.Separator> = ({ className, ...props }) => (
	<Nude.Separator {...props} className={cn(floatingSeparator, className)} />
)

export { Content, Group, Item, Label, Root, Separator, Trigger, Value }
