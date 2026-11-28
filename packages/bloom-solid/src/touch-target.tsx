import type { JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { cn } from './lib/cn.js'

const TouchTarget = (props: JSX.HTMLAttributes<HTMLSpanElement>): JSX.Element => (
	<>
		<span
			{...omit(props, 'children', 'class')}
			aria-hidden='true'
			data-slot='touch-target'
			class={cn(
				'absolute top-1/2 left-1/2 size-[max(100%,2.75rem)] -translate-x-1/2 -translate-y-1/2 pointer-fine:hidden',
				props.class,
			)}
		/>
		{props.children}
	</>
)

export { TouchTarget }
