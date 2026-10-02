'use client'

import * as Nude from '@journ/nude/combobox-parts'
import { Check, Search } from 'lucide-react'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { stylePicker } from './lib/picker'
import { controlSize, mutedText } from './lib/text-styles'

const { ContextProvider, Provider, Root, useCombobox } = Nude
const { Trigger, Value } = stylePicker(Nude)

const Frame = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Frame>) => (
	<Nude.Frame {...props} className={cn('flex min-h-0 flex-col gap-3', className)} />
)

const Input = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Input>) => (
	<div
		data-slot='combobox-input'
		className='sm:focus-within:outline-journ-sky flex items-center gap-2 rounded-full bg-current/10 px-4 sm:focus-within:outline-2'
	>
		<Search aria-hidden className='size-4 shrink-0 opacity-70' />
		<Nude.Input
			data-slot='combobox-input-field'
			{...props}
			className={cn(controlSize, 'min-w-0 flex-1 bg-transparent outline-none placeholder:text-current/50', className)}
		/>
	</div>
)

const List = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.List>) => (
	<Nude.List {...props} className={cn('scrollbar-journ max-h-72 overflow-y-auto overscroll-contain', className)} />
)

const Empty = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Empty>) => (
	<Nude.Empty {...props} className={cn('py-6 text-center', mutedText, className)} />
)

const Group = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Group>) => (
	<Nude.Group
		{...props}
		className={cn(
			'[&_[cmdk-group-heading]]:px-4 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:opacity-70',
			className,
		)}
	/>
)

/** The look of an option. Shared with the items that MultipleSelector builds. */
const option = (className?: string) =>
	cn(
		controlSize,
		'relative isolate flex items-center gap-3 rounded-full px-4 select-none [&>svg]:size-4 [&>svg]:shrink-0',
		'after:absolute after:inset-0 after:-z-10 after:rounded-[inherit] data-[selected=true]:after:bg-current/10',
		'data-[checked=true]:bg-journ-coral data-[checked=true]:font-medium data-[checked=true]:text-journ-ink',
		'data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50',
		className,
	)

/** An option that knows nothing about the picker around it. Combobox, MultipleSelector and others build their items from it. */
const Option = ({ className, ...props }: Nude.OptionProps) => <Nude.Option {...props} className={option(className)} />

const Item = ({ className, ...props }: Nude.ItemProps) => <Nude.Item {...props} className={option(className)} />

const ItemIndicator = ({ className, children, ...props }: ComponentPropsWithRef<'span'>) => (
	<Nude.ItemIndicator {...props} className={cn('ml-auto grid place-items-center [&>svg]:size-4', className)}>
		{children ?? <Check />}
	</Nude.ItemIndicator>
)

export {
	ContextProvider,
	Provider,
	Root,
	Trigger,
	Value,
	Frame,
	Input,
	List,
	Empty,
	Group,
	Item,
	ItemIndicator,
	Option,
	option,
	useCombobox,
}
export type { ComboboxActions, ComboboxContextValue, ComboboxState, RootProps } from '@journ/nude/combobox-parts'
