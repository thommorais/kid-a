import { createMotion, expand } from '@journ/nude-solid/motion'
import { Accordion as Nude, useAccordion } from '@journ/nude-solid/accordion'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { cn } from './lib/cn.js'
import { ChevronDown } from './lib/icons.jsx'
import { pressReset } from './lib/interactive.js'
import { displayHeading } from './lib/text-styles.js'

const Root = Nude.Root
const Provider = Nude.Provider
const Frame = (props: ComponentProps<typeof Nude.Frame>): JSX.Element => (
	<Nude.Frame {...props} class={cn('w-full', props.class)} />
)
const Item = (props: ComponentProps<typeof Nude.Item>): JSX.Element => (
	<Nude.Item {...props} class={cn('border-b border-current/15 last:border-b-0', props.class)} />
)
const Header = (props: ComponentProps<typeof Nude.Header>): JSX.Element => (
	<Nude.Header {...props} class={cn('flex', props.class)} />
)
const Trigger = (props: ComponentProps<typeof Nude.Trigger>): JSX.Element => (
	<Nude.Trigger
		{...omit(props, 'children', 'class')}
		class={cn(
			pressReset,
			displayHeading,
			'group flex flex-1 cursor-default items-center justify-between gap-4 py-3 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-journ-focus disabled:opacity-50',
			props.class,
		)}
	>
		{props.children}
		<ChevronDown class='size-5 shrink-0 transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none' />
	</Nude.Trigger>
)
const Content = (props: ComponentProps<typeof Nude.Content>): JSX.Element => {
	const motion = createMotion(expand)
	return (
		<Nude.Content {...omit(props, 'class', 'children')} ref={[props.ref, motion]} class='overflow-hidden'>
			<div class={cn('pb-3 text-sm/5', props.class)}>{props.children}</div>
		</Nude.Content>
	)
}
const Accordion = { Root, Provider, Frame, Item, Header, Trigger, Content }

export { Accordion, useAccordion }
export type { AccordionProps, AccordionContextValue } from '@journ/nude-solid/accordion'
