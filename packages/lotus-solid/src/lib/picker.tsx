import type { ButtonProps as NudeButtonProps } from '@journ/nude-solid/button'
import type { JSX } from '@solidjs/web'
import { omit, type Component } from 'solid-js'
import { button, type ButtonTone } from '../button.jsx'
import { TouchTarget } from '../touch-target.jsx'
import { cn } from './cn.js'

type PickerTriggerProps = NudeButtonProps & { tone?: ButtonTone }

const pickerTrigger =
	(Part: Component<NudeButtonProps>) =>
	(props: PickerTriggerProps): JSX.Element => (
		<Part
			{...omit(props, 'tone', 'class', 'children')}
			class={button({ tone: props.tone ?? 'field', class: cn('justify-start', props.class) })}
		>
			<TouchTarget>{props.children}</TouchTarget>
		</Part>
	)

const pickerValue =
	<V extends { class?: JSX.ClassValue }>(Part: Component<V>) =>
	(props: V): JSX.Element => <Part {...props} class={cn('truncate data-[placeholder=true]:opacity-70', props.class)} />

export { pickerTrigger, pickerValue }
export type { PickerTriggerProps }
