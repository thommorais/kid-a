import { createMotion } from '@journ/nude-solid/motion'
import { Popover as Nude } from '@journ/nude-solid/popover'
import type { ComponentProps, JSX } from '@solidjs/web'
import { merge, omit } from 'solid-js'
import { cn } from './cn.js'
import { panel } from './motion.js'
import { raised } from './theme.js'

const Content = (props: ComponentProps<typeof Nude.Content>): JSX.Element => {
	const motion = createMotion(panel)
	return (
		<Nude.Content
			{...omit(merge({ sideOffset: 8 }, props), 'class')}
			ref={[props.ref, motion]}
			class={cn('m-0 rounded-2xl p-4', raised, props.class)}
		/>
	)
}

const Popover = { Content }

export { Popover }
