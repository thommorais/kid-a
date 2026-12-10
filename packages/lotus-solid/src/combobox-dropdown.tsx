import { createMotion, pop } from '@journ/nude-solid/motion'
import { ComboboxDropdown as Nude, useCombobox } from '@journ/nude-solid/combobox-dropdown'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { button, type ButtonTone, type ButtonSize } from './button.jsx'
import { field } from './input.jsx'
import { cn } from './lib/cn.js'
import { interactive } from './lib/interactive.js'
import { styledPart } from './lib/styled-part.jsx'
import { controlSize, mutedText } from './lib/text-styles.js'
import { raised } from './lib/theme.js'
import { TouchTarget } from './touch-target.jsx'
type TriggerProps = ComponentProps<typeof Nude.Trigger> & { tone?: ButtonTone; size?: ButtonSize }
const Trigger = (props: TriggerProps): JSX.Element => (
	<Nude.Trigger
		{...omit(props, 'tone', 'size', 'class', 'children')}
		class={button({ tone: props.tone ?? 'field', size: props.size, class: cn('w-full justify-between', props.class) })}
	>
		<TouchTarget>{props.children}</TouchTarget>
	</Nude.Trigger>
)
const Content = (props: ComponentProps<typeof Nude.Content>): JSX.Element => {
	const motion = createMotion(pop)
	return (
		<Nude.Content
			{...props}
			ref={[props.ref, motion]}
			class={cn(
				raised,
				'max-w-[calc(100vw-2rem)] origin-top-left rounded-2xl p-4 text-sm shadow-lg data-[side=top]:origin-bottom-left',
				props.class,
			)}
		/>
	)
}
const Frame = styledPart<'div'>(Nude.Frame, props => cn('flex min-h-0 flex-col gap-3', props.class))
const Input = (props: ComponentProps<typeof Nude.Input>): JSX.Element => (
	<Nude.Input {...props} class={cn(field, 'rounded-full', props.class)} />
)
const List = (props: ComponentProps<typeof Nude.List>): JSX.Element => (
	<Nude.List {...props} class={cn('scrollbar-journ max-h-72 overflow-y-auto overscroll-contain', props.class)} />
)
const option = (value: JSX.ClassValue) =>
	cn(
		interactive,
		controlSize,
		'flex w-full items-center gap-3 rounded-full px-4 text-left data-highlighted:bg-current/10 data-checked:bg-journ-coral data-checked:font-medium data-checked:text-journ-ink',
		value,
	)
const Item = (props: ComponentProps<typeof Nude.Item>): JSX.Element => (
	<Nude.Item {...omit(props, 'children')} class={option(props.class)}>
		<TouchTarget>{props.children}</TouchTarget>
	</Nude.Item>
)
const Create = (props: ComponentProps<typeof Nude.Create>): JSX.Element => (
	<Nude.Create {...omit(props, 'children')} class={option(props.class)}>
		<TouchTarget>{props.children}</TouchTarget>
	</Nude.Create>
)
const Value = (props: ComponentProps<typeof Nude.Value>): JSX.Element => (
	<Nude.Value {...props} class={cn('truncate data-placeholder:opacity-70', props.class)} />
)
const Empty = (props: ComponentProps<typeof Nude.Empty>): JSX.Element => (
	<Nude.Empty {...props} class={cn(mutedText, 'py-6 text-center', props.class)} />
)
const Group = styledPart<'div'>(Nude.Group, props => cn('py-1', props.class))
const ComboboxDropdown = {
	Root: Nude.Root,
	Provider: Nude.Provider,
	Trigger,
	Content,
	Frame,
	Input,
	List,
	Group,
	Item,
	Create,
	Value,
	Empty,
}
export { ComboboxDropdown, useCombobox }
export type {
	ComboboxDropdownProps,
	ComboboxDropdownContextValue,
	ComboboxDropdownItemProps,
} from '@journ/nude-solid/combobox-dropdown'
