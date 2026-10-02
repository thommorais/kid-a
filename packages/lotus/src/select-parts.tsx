'use client'

import * as Nude from '@journ/nude/select-parts'
import { Check, ChevronDown } from 'lucide-react'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { pressReset } from './lib/interactive'
import { floatingItem, floatingLabel, floatingSeparator, floatingSurface } from './lib/overlay'
import { usePopEnter } from './lib/use-enter'
import { control } from './lib/theme'

const Root = Nude.Root
const Group = Nude.Group
const Value = Nude.Value

const Trigger = ({ className, ...props }: Omit<ComponentPropsWithRef<typeof Nude.Trigger>, 'icon'>) => (
	<Nude.Trigger
		{...props}
		icon={<ChevronDown aria-hidden className='size-4' />}
		className={cn(
			pressReset,
			control,
			'inline-flex items-center justify-between gap-3 rounded-full py-2.5 pr-3 pl-4 text-base/6 outline-none sm:py-1.5 sm:text-sm/6',
			'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journ-sky data-[disabled]:opacity-50 data-[placeholder]:opacity-60',
			className,
		)}
	/>
)

const Content = ({ className, ...props }: Omit<ComponentPropsWithRef<typeof Nude.Content>, 'classNames'>) => {
	const panel = usePopEnter()

	return (
		<Nude.Content
			ref={panel}
			sideOffset={6}
			{...props}
			classNames={{ viewport: 'scrollbar-journ max-h-(--radix-select-content-available-height)' }}
			className={cn(floatingSurface, 'min-w-(--radix-select-trigger-width)', className)}
		/>
	)
}

const Item = ({ className, ...props }: Omit<ComponentPropsWithRef<typeof Nude.Item>, 'indicator'>) => (
	<Nude.Item {...props} indicator={<Check />} className={cn(floatingItem, 'justify-between', className)} />
)

const Label = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Label>) => (
	<Nude.Label {...props} className={cn(floatingLabel, className)} />
)

const Separator = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Separator>) => (
	<Nude.Separator {...props} className={cn(floatingSeparator, className)} />
)

export { Root, Group, Value, Trigger, Content, Item, Label, Separator }
