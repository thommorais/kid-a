import { Popover as Nude, usePopover, usePopoverTrigger } from '@journ/nude-solid/popover'
import type { ComponentProps, JSX } from '@solidjs/web'
import { merge } from 'solid-js'
import { cn } from './lib/cn.js'
import { createMotion, pop } from './lib/motion.js'
import { floatingCard } from './lib/overlay.js'

const Content = (props: ComponentProps<typeof Nude.Content>): JSX.Element => {
	const motion = createMotion(pop)
	return (
		<Nude.Content
			{...merge({ sideOffset: 8 }, props)}
			ref={[props.ref, motion]}
			class={cn(floatingCard, props.class)}
		/>
	)
}

const Popover = { Root: Nude.Root, Provider: Nude.Provider, Trigger: Nude.Trigger, Close: Nude.Close, Content }

export { Popover, usePopover, usePopoverTrigger }
export type { PopoverContentProps, PopoverContextValue, PopoverProps } from '@journ/nude-solid/popover'
