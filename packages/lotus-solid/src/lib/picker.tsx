import type { ButtonProps as NudeButtonProps } from '@journ/nude-solid/button'
import type { JSX } from '@solidjs/web'
import { omit, type Component } from 'solid-js'
import { button, type ButtonTone } from '../button.jsx'
import { TouchTarget } from '../touch-target.jsx'
import { cn } from './cn.js'

type PickerTriggerProps = NudeButtonProps & { tone?: ButtonTone }

const stylePicker = <V extends { class?: JSX.ClassValue }>(parts: {
	Trigger: Component<NudeButtonProps>
	Value: Component<V>
}): { Trigger: Component<PickerTriggerProps>; Value: Component<V> } => {
	const Trigger = (props: PickerTriggerProps): JSX.Element => (
		<parts.Trigger
			{...omit(props, 'tone', 'class', 'children')}
			class={button({ tone: props.tone ?? 'field', class: cn('justify-start', props.class) })}
		>
			<TouchTarget>{props.children}</TouchTarget>
		</parts.Trigger>
	)

	const Value = (props: V): JSX.Element => (
		<parts.Value {...props} class={cn('truncate data-[placeholder=true]:opacity-70', props.class)} />
	)

	return { Trigger, Value }
}

export { stylePicker }
export type { PickerTriggerProps }
