import { Context as Nude, useContextUsage } from '@journ/ok-computer-solid/context'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit, Show } from 'solid-js'
import { cn } from './lib/cn.js'
import { smallAction } from './lib/copy.jsx'
import { trackFill } from './lib/theme.js'
import { Popover } from './popover.jsx'
import { TouchTarget } from './touch-target.jsx'

const Trigger = (props: ComponentProps<typeof Nude.Trigger>): JSX.Element => {
	const context = useContextUsage()
	return (
		<Nude.Trigger
			{...omit(props, 'class', 'children')}
			aria-label={props['aria-label'] ?? (props.children ? undefined : `${context.state.percent}% context used`)}
			class={cn(smallAction, 'tabular-nums', props.class)}
		>
			<TouchTarget>
				<Show when={props.children} fallback={`${context.state.percent}%`}>
					{props.children}
				</Show>
			</TouchTarget>
		</Nude.Trigger>
	)
}
const Content = (props: ComponentProps<typeof Popover.Content>): JSX.Element => (
	<Popover.Content
		{...omit(props, 'class')}
		class={cn('w-56 text-sm/6 open:flex open:flex-col open:gap-2', props.class)}
	/>
)
const Meter = (props: ComponentProps<typeof Nude.Meter>): JSX.Element => (
	<Nude.Meter
		{...omit(props, 'class')}
		class={cn(
			'h-1.5 w-full appearance-none overflow-hidden rounded-full [&::-moz-progress-bar]:bg-current [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:bg-current',
			trackFill,
			props.class,
		)}
	/>
)
const Summary = (): JSX.Element => {
	const context = useContextUsage()
	return (
		<span class='flex items-baseline justify-between gap-2'>
			<span class='font-medium'>Context</span>
			<span class='font-mono text-xs/6 tabular-nums opacity-60'>{`${context.state.used} / ${context.state.limit}`}</span>
		</span>
	)
}

const Context = { Root: Nude.Root, Provider: Nude.Provider, Trigger, Content, Meter, Summary }

export { Context, useContextUsage }
export type { ContextProps, ContextUsageValue } from '@journ/ok-computer-solid/context'
