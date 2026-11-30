import type { JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { cn } from './lib/cn.js'

const Spinner = (props: JSX.SvgSVGAttributes<SVGSVGElement>): JSX.Element => (
	<svg
		role='status'
		aria-label='Loading'
		viewBox='0 0 24 24'
		fill='none'
		{...omit(props, 'class', 'children')}
		data-slot='spinner'
		class={cn('size-5 shrink-0 animate-spin motion-reduce:animate-none', props.class)}
	>
		<circle cx='12' cy='12' r='9' stroke='currentColor' stroke-width='2' opacity='.2' />
		<path d='M12 3a9 9 0 0 1 9 9' stroke='currentColor' stroke-width='2' stroke-linecap='round' />
	</svg>
)

export { Spinner }
