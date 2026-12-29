import type { ComponentProps, JSX, ValidComponent } from '@solidjs/web'
import { omit, Show, type Component } from 'solid-js'
import { TouchTarget } from '../touch-target.jsx'
import { cn } from './cn.js'

const labelledButton = <T extends ValidComponent>(Part: T, classes: string, fallback: JSX.Element, label?: string) => {
	const Primitive = Part as unknown as Component<Record<string, unknown>>
	return (props: ComponentProps<T>): JSX.Element => {
		const own = props as { class?: JSX.ClassValue; children?: JSX.Element; 'aria-label'?: string }
		return (
			<Primitive
				{...omit(props as Record<string, unknown>, 'class', 'children')}
				aria-label={own['aria-label'] ?? (own.children ? undefined : label)}
				class={cn(classes, own.class)}
			>
				<TouchTarget>
					<Show when={own.children} fallback={fallback}>
						{own.children}
					</Show>
				</TouchTarget>
			</Primitive>
		)
	}
}

export { labelledButton }
