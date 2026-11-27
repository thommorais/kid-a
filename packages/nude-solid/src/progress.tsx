import type { JSX } from '@solidjs/web'
import { omit } from 'solid-js'

type ProgressProps = Omit<JSX.ProgressHTMLAttributes<HTMLProgressElement>, 'value' | 'max'> & {
	value?: number | null
	max?: number
}

const Progress = (props: ProgressProps): JSX.Element => (
	<progress
		{...omit(props, 'value', 'max')}
		data-slot='progress'
		max={Math.max(1, props.max ?? 100)}
		value={props.value == null ? undefined : Math.min(Math.max(0, props.value), Math.max(1, props.max ?? 100))}
	/>
)

export { Progress }
export type { ProgressProps }
