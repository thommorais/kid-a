import type { ComponentProps, JSX, ValidComponent } from '@solidjs/web'
import { omit, type Component } from 'solid-js'
import { TouchTarget } from '../touch-target.jsx'
import { cn } from './cn.js'
import { ChevronRight } from './icons.jsx'
import { interactive } from './interactive.js'
import { createMotion, expand } from '@journ/nude-solid/motion'
import { faintBorder } from './theme.js'

const styledTrigger = <T extends ValidComponent>(Trigger: T) => {
	const Primitive = Trigger as unknown as Component<Record<string, unknown>>
	return (props: ComponentProps<T>): JSX.Element => {
		const own = props as { class?: JSX.ClassValue; children?: JSX.Element }
		return (
			<Primitive
				{...omit(props as Record<string, unknown>, 'class', 'children')}
				class={cn(interactive, 'group flex w-full min-w-0 items-center gap-2 rounded-xl text-left', own.class)}
			>
				<TouchTarget>
					<span class='min-w-0 flex-1'>{own.children}</span>
					<ChevronRight class='size-3.5 shrink-0 opacity-60 transition-transform group-aria-expanded:rotate-90 motion-reduce:transition-none' />
				</TouchTarget>
			</Primitive>
		)
	}
}

const styledContent = <T extends ValidComponent>(Content: T) => {
	const Primitive = Content as unknown as Component<Record<string, unknown>>
	return (props: ComponentProps<T>): JSX.Element => {
		const own = props as { class?: JSX.ClassValue; children?: JSX.Element; ref?: unknown }
		const motion = createMotion(expand)
		return (
			<Primitive
				{...omit(props as Record<string, unknown>, 'class', 'children')}
				ref={[own.ref, motion]}
				class='overflow-hidden'
			>
				<div class={cn('ml-2 flex min-w-0 flex-col gap-1 border-l py-1 pl-4', faintBorder, own.class)}>
					{own.children}
				</div>
			</Primitive>
		)
	}
}

export { styledContent, styledTrigger }
