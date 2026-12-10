import { createMotion, expand } from '@journ/nude-solid/motion'
import { Collapsible as Nude, useCollapsible } from '@journ/nude-solid/collapsible'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { button, type ButtonTone, type ButtonSize } from './button.jsx'
import { cn } from './lib/cn.js'
import { TouchTarget } from './touch-target.jsx'

const Root = Nude.Root
const Provider = Nude.Provider
const Frame = Nude.Frame
type TriggerProps = ComponentProps<typeof Nude.Trigger> & { tone?: ButtonTone; size?: ButtonSize }
const Trigger = (props: TriggerProps): JSX.Element => (
	<Nude.Trigger
		{...omit(props, 'tone', 'size', 'children', 'class')}
		class={button({ tone: props.tone ?? 'outline', size: props.size, class: cn(props.class) })}
	>
		<TouchTarget>{props.children}</TouchTarget>
	</Nude.Trigger>
)
const Content = (props: ComponentProps<typeof Nude.Content>): JSX.Element => {
	const motion = createMotion(expand)
	return (
		<Nude.Content {...omit(props, 'class', 'children')} ref={[props.ref, motion]} class='overflow-hidden'>
			<div class={cn('py-2', props.class)}>{props.children}</div>
		</Nude.Content>
	)
}
const Collapsible = { Root, Provider, Frame, Trigger, Content }

export { Collapsible, useCollapsible }
export type { CollapsibleProps, CollapsibleContextValue } from '@journ/nude-solid/collapsible'
