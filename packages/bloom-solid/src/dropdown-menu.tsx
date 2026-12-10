import { DropdownMenu as Nude, useDropdownMenu, useDropdownMenuTrigger } from '@journ/nude-solid/dropdown-menu'
import type { ComponentProps, JSX } from '@solidjs/web'
import { merge, omit } from 'solid-js'
import { cn } from './lib/cn.js'
import { Check } from './lib/icons.jsx'
import { createMotion, pop } from './lib/motion.js'
import { floatingItem, floatingLabel, floatingSeparator, floatingSurface } from './lib/overlay.js'

const Content = (props: ComponentProps<typeof Nude.Content>): JSX.Element => {
	const motion = createMotion(pop)
	return (
		<Nude.Content
			{...merge({ sideOffset: 6 }, props)}
			ref={[props.ref, motion]}
			class={cn(floatingSurface, props.class)}
		/>
	)
}

const Item = (props: ComponentProps<typeof Nude.Item>): JSX.Element => (
	<Nude.Item {...props} class={cn(floatingItem, props.class)} />
)

const RadioItem = (props: ComponentProps<typeof Nude.RadioItem>): JSX.Element => (
	<Nude.RadioItem {...props} class={cn(floatingItem, props.class)} />
)

const Label = (props: ComponentProps<typeof Nude.Label>): JSX.Element => (
	<Nude.Label {...props} class={cn(floatingLabel, props.class)} />
)

const Separator = (props: ComponentProps<typeof Nude.Separator>): JSX.Element => (
	<Nude.Separator {...props} class={cn(floatingSeparator, props.class)} />
)

const ItemIndicator = (props: ComponentProps<typeof Nude.ItemIndicator>): JSX.Element => (
	<Nude.ItemIndicator
		{...omit(props, 'class', 'children')}
		class={cn('ms-auto grid place-items-center [&>svg]:size-4', props.class)}
	>
		{props.children ?? <Check />}
	</Nude.ItemIndicator>
)

const DropdownMenu = {
	Root: Nude.Root,
	Provider: Nude.Provider,
	Trigger: Nude.Trigger,
	Group: Nude.Group,
	RadioGroup: Nude.RadioGroup,
	Content,
	Item,
	Label,
	Separator,
	RadioItem,
	ItemIndicator,
}

export { DropdownMenu, useDropdownMenu, useDropdownMenuTrigger }
export type {
	DropdownMenuContentProps,
	DropdownMenuContextValue,
	DropdownMenuItemProps,
	DropdownMenuProps,
	DropdownMenuRadioGroupProps,
	DropdownMenuRadioItemProps,
} from '@journ/nude-solid/dropdown-menu'
