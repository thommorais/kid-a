import { InlineCitation as Nude, useInlineCitation } from '@journ/ok-computer-solid/inline-citation'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { cn } from './lib/cn.js'
import { interactive } from './lib/interactive.js'
import { labelTones } from './lib/tones.js'
import { Popover } from './popover.jsx'
import { TouchTarget } from './touch-target.jsx'

const Trigger = (props: ComponentProps<typeof Nude.Trigger>): JSX.Element => {
	const context = useInlineCitation()
	return (
		<Nude.Trigger
			{...omit(props, 'class', 'children')}
			class={cn(
				interactive,
				'inline-flex items-center rounded-full px-2 align-baseline font-mono text-xs/5',
				labelTones.neutral,
				props.class,
			)}
		>
			<TouchTarget>{props.children ?? context.state.name}</TouchTarget>
		</Nude.Trigger>
	)
}
const Content = (props: ComponentProps<typeof Popover.Content>): JSX.Element => (
	<Popover.Content
		{...omit(props, 'class')}
		class={cn('w-64 text-sm/6 open:flex open:flex-col open:gap-1', props.class)}
	/>
)
const Link = (props: ComponentProps<typeof Nude.Link>): JSX.Element => (
	<Nude.Link {...omit(props, 'class')} class={cn('font-medium underline-offset-2 hover:underline', props.class)} />
)
const Description = (props: ComponentProps<typeof Nude.Description>): JSX.Element => (
	<Nude.Description {...omit(props, 'class')} class={cn('opacity-60', props.class)} />
)

const InlineCitation = { Root: Nude.Root, Provider: Nude.Provider, Trigger, Content, Link, Description }

export { InlineCitation, useInlineCitation }
export type { InlineCitationContextValue, InlineCitationProps } from '@journ/ok-computer-solid/inline-citation'
