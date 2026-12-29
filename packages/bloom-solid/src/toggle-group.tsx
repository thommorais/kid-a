import { ToggleGroup as Nude, useToggleGroup } from '@journ/nude-solid/toggle-group'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { cn } from './lib/cn.js'
import { pressReset } from './lib/interactive.js'
import { controlSize, neutralWhenOn, selectedWhenOn } from './lib/text-styles.js'
import { TouchTarget } from './touch-target.jsx'

const focusRing =
	'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-bloom-focus'

const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root {...props} class={cn('inline-flex items-center bg-current/8 p-1', props.class)} />
)

const Item = (props: ComponentProps<typeof Nude.Item>): JSX.Element => (
	<Nude.Item
		{...props}
		class={cn(
			pressReset,
			controlSize,
			'inline-flex cursor-default items-center justify-center gap-1.5 px-3 font-medium outline-none transition-colors data-[state=off]:text-current/60',
			focusRing,
			'[&>svg]:size-4',
			selectedWhenOn,
			'disabled:pointer-events-none disabled:opacity-50',
			props.class,
		)}
	/>
)

const Chips = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root {...props} class={cn('flex flex-wrap items-center gap-1.75', props.class)} />
)

const Chip = (props: ComponentProps<typeof Nude.Item>): JSX.Element => (
	<Nude.Item
		{...omit(props, 'class', 'children')}
		class={cn(
			pressReset,
			'rounded-bloom relative inline-flex cursor-default items-center gap-1.5 border border-current/15 px-3 py-2 font-mono text-[0.625rem]/[0.875rem] tracking-wider uppercase outline-none transition-colors data-[state=off]:text-current/70',
			focusRing,
			'[&>[data-slot=chip-dot]]:size-1.75',
			neutralWhenOn,
			'disabled:pointer-events-none disabled:opacity-50',
			props.class,
		)}
	>
		<TouchTarget>{props.children}</TouchTarget>
	</Nude.Item>
)

const ToggleGroup = { Root, Item, Chips, Chip }

export { ToggleGroup, useToggleGroup }
export type { ToggleGroupItemProps, ToggleGroupProps } from '@journ/nude-solid/toggle-group'
