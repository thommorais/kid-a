import { Progress as NudeProgress, type ProgressProps as NudeProgressProps } from '@journ/nude-solid/progress'
import type { JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { cn } from './lib/cn.js'
import { progressTones } from './lib/theme.js'
import type { Fill } from './lib/tones.js'

type ProgressProps = NudeProgressProps & { tone?: Fill }
const Progress = (props: ProgressProps): JSX.Element => (
	<NudeProgress
		{...omit(props, 'tone', 'class')}
		data-indeterminate={props.value == null || undefined}
		class={cn(
			'h-3 w-full appearance-none overflow-hidden rounded-full bg-current/15 [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-(--journ-progress-fill) [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-(--journ-progress-fill) data-indeterminate:animate-pulse motion-reduce:animate-none',
			progressTones[props.tone ?? 'coral'],
			props.class,
		)}
	/>
)

export { Progress }
export type { ProgressProps }
