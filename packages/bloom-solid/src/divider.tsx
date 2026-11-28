import { Divider as Nude } from '@journ/nude-solid/divider'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { cn } from './lib/cn.js'

type DividerProps = ComponentProps<typeof Nude> & {
	orientation?: 'horizontal' | 'vertical'
	decorative?: boolean
}
const Divider = (props: DividerProps): JSX.Element => (
	<Nude
		{...omit(props, 'orientation', 'decorative', 'class')}
		role={(props.decorative ?? true) ? 'none' : 'separator'}
		aria-orientation={(props.decorative ?? true) ? undefined : (props.orientation ?? 'horizontal')}
		data-orientation={props.orientation ?? 'horizontal'}
		class={cn(
			'shrink-0 border-0 bg-current/10 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px',
			props.class,
		)}
	/>
)

export { Divider }
export type { DividerProps }
