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
			'h-4 w-full appearance-none overflow-hidden bg-current/10 [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:bg-(--bloom-progress-fill) [&::-moz-progress-bar]:bg-(--bloom-progress-fill) data-indeterminate:animate-pulse motion-reduce:animate-none',
			progressTones[props.tone ?? 'neutral'],
			props.class,
		)}
	/>
)

export { Progress }
export type { ProgressProps }
