'use client'

import * as Nude from '@journ/nude/combobox-parts'
import { Check, Search } from 'lucide-react'
import type { ComponentPropsWithRef, JSX } from 'react'
import { cn } from './lib/cn'
import { stylePicker, type PickerTrigger, type PickerValue } from './lib/picker'
import { controlSize, mutedText } from './lib/text-styles'

const ContextProvider: typeof Nude.ContextProvider = Nude.ContextProvider
const Provider: typeof Nude.Provider = Nude.Provider
const Root: typeof Nude.Root = Nude.Root
const useCombobox: typeof Nude.useCombobox = Nude.useCombobox
const picker = stylePicker(Nude)
const Trigger: PickerTrigger = picker.Trigger
const Value: PickerValue<ComponentPropsWithRef<typeof Nude.Value>> = picker.Value

const Frame: Styled<typeof Nude.Frame> = ({ className, ...props }) => (
	<Nude.Frame {...props} className={cn('flex min-h-0 flex-col gap-3', className)} />
)

const Input: Styled<typeof Nude.Input> = ({ className, ...props }) => (
	<div
		data-slot='combobox-input'
		className='sm:focus-within:outline-journ-sky flex items-center gap-2 rounded-full bg-current/10 px-4 sm:focus-within:outline-2'
	>
		<Search aria-hidden className='size-4 shrink-0 opacity-70' />
		<Nude.Input
			data-slot='combobox-input-field'
			{...props}
			className={cn(controlSize, 'min-w-0 flex-1 bg-transparent outline-none placeholder:text-current/70', className)}
		/>
	</div>
)

const List: Styled<typeof Nude.List> = ({ className, ...props }) => (
	<Nude.List {...props} className={cn('scrollbar-journ max-h-72 overflow-y-auto overscroll-contain', className)} />
)

const Empty: Styled<typeof Nude.Empty> = ({ className, ...props }) => (
	<Nude.Empty {...props} className={cn('py-6 text-center', mutedText, className)} />
)

const Group: Styled<typeof Nude.Group> = ({ className, ...props }) => (
	<Nude.Group
		{...props}
		className={cn(
			'**:[[data-command-heading]]:px-4 **:[[data-command-heading]]:pt-2 **:[[data-command-heading]]:pb-1 **:[[data-command-heading]]:font-mono **:[[data-command-heading]]:text-xs **:[[data-command-heading]]:opacity-70',
			className,
		)}
	/>
)

const option = (className?: string): string =>
	cn(
		controlSize,
		'relative isolate flex items-center gap-3 rounded-full px-4 select-none [&>svg]:size-4 [&>svg]:shrink-0',
		'after:absolute after:inset-0 after:-z-10 after:rounded-[inherit] data-[selected=true]:after:bg-current/10',
		'data-[checked=true]:bg-journ-coral data-[checked=true]:font-medium data-[checked=true]:text-journ-ink',
		'data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50',
		className,
	)

const Option = ({ className, ...props }: Nude.OptionProps): JSX.Element => (
	<Nude.Option {...props} className={option(className)} />
)

const Item = ({ className, ...props }: Nude.ItemProps): JSX.Element => (
	<Nude.Item {...props} className={option(className)} />
)

const Create = ({ className, ...props }: Nude.CreateProps): JSX.Element => (
	<Nude.Create {...props} className={option(className)} />
)

const ItemIndicator: Styled<'span'> = ({ className, children, ...props }) => (
	<Nude.ItemIndicator {...props} className={cn('ml-auto grid place-items-center [&>svg]:size-4', className)}>
		{children ?? <Check />}
	</Nude.ItemIndicator>
)

export type { ComboboxActions, ComboboxContextValue, ComboboxState, RootProps } from '@journ/nude/combobox-parts'
import type { Styled } from '@journ/nude/styled'
export {
	Create,
	ContextProvider,
	Empty,
	Frame,
	Group,
	Input,
	Item,
	ItemIndicator,
	List,
	Option,
	option,
	Provider,
	Root,
	Trigger,
	useCombobox,
	Value,
}
