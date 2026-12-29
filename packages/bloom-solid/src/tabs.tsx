import { part } from '@journ/nude-solid/part'
import { styledPart } from './lib/styled-part.jsx'
import { Tabs as Nude, useTabs } from '@journ/nude-solid/tabs'
import type { ComponentProps, JSX } from '@solidjs/web'
import { cn } from './lib/cn.js'
import { pressReset } from './lib/interactive.js'
import { controlSize, selectedWhenActive } from './lib/text-styles.js'

const Root = Nude.Root
const Provider = Nude.Provider
const Frame = styledPart<'div'>(part('div', 'tabs'), props => cn('flex flex-col gap-4', props.class))
const List = (props: ComponentProps<typeof Nude.List>): JSX.Element => (
	<Nude.List
		{...props}
		class={cn(
			'flex items-center bg-current/8 p-1 aria-[orientation=vertical]:flex-col aria-[orientation=vertical]:items-stretch',
			props.class,
		)}
	/>
)
const Trigger = (props: ComponentProps<typeof Nude.Trigger>): JSX.Element => (
	<Nude.Trigger
		{...props}
		class={cn(
			pressReset,
			controlSize,
			'flex-1 cursor-default px-3 font-medium outline-none transition-colors data-[state=inactive]:text-current/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-bloom-focus disabled:pointer-events-none disabled:opacity-50',
			selectedWhenActive,
			props.class,
		)}
	/>
)
const Content = (props: ComponentProps<typeof Nude.Content>): JSX.Element => (
	<Nude.Content
		{...props}
		class={cn(
			'motion-safe:animate-bloom-solid-reveal outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-bloom-focus',
			props.class,
		)}
	/>
)
const Tabs = { Root, Provider, Frame, List, Trigger, Content }

export { Tabs, useTabs }
export type { TabsProps, TabsContextValue, TabsTriggerProps, TabsContentProps } from '@journ/nude-solid/tabs'
