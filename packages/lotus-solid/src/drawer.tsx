import { Drawer as Nude, useDrawer } from '@journ/nude-solid/drawer'
import { createMotion } from '@journ/nude-solid/motion'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { button, type ButtonSize, type ButtonTone } from './button.jsx'
import { cn } from './lib/cn.js'
import { sheet } from './lib/motion.js'
import { displayTitle, mutedText } from './lib/text-styles.js'
import { mutedFill, nativeDialogBackdrop, surfaceFill } from './lib/theme.js'
import { TouchTarget } from './touch-target.jsx'

const Root = Nude.Root
const Provider = Nude.Provider
type TriggerProps = ComponentProps<typeof Nude.Trigger> & { tone?: ButtonTone; size?: ButtonSize }
const Trigger = (props: TriggerProps): JSX.Element => (
	<Nude.Trigger
		{...omit(props, 'tone', 'size', 'class', 'children')}
		class={button({ tone: props.tone, size: props.size, class: cn(props.class) })}
	>
		<TouchTarget>{props.children}</TouchTarget>
	</Nude.Trigger>
)
const Close = (props: TriggerProps): JSX.Element => (
	<Nude.Close
		{...omit(props, 'tone', 'size', 'class', 'children')}
		class={button({ tone: props.tone ?? 'ghost', size: props.size, class: cn(props.class) })}
	>
		<TouchTarget>{props.children}</TouchTarget>
	</Nude.Close>
)
const content = `${surfaceFill} ${nativeDialogBackdrop} fixed inset-x-0 top-auto bottom-0 mx-auto mb-0 max-h-[90dvh] w-full max-w-sm gap-4 rounded-t-journ p-5 outline-none open:flex open:flex-col transition-[translate] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] data-dragging:transition-none motion-reduce:transition-none`
const Content = (props: ComponentProps<typeof Nude.Content>): JSX.Element => {
	const motion = createMotion(sheet)
	return (
		<Nude.Content {...omit(props, 'class', 'children')} ref={[props.ref, motion]} class={cn(content, props.class)}>
			<div data-slot='drawer-handle' class={cn(mutedFill, 'mx-auto h-1.5 w-12 shrink-0 rounded-full')} />
			{props.children}
		</Nude.Content>
	)
}
const Title = (props: ComponentProps<typeof Nude.Title>): JSX.Element => (
	<Nude.Title {...props} class={cn(displayTitle, props.class)} />
)
const Description = (props: ComponentProps<typeof Nude.Description>): JSX.Element => (
	<Nude.Description {...props} class={cn(mutedText, props.class)} />
)
const Body = (props: ComponentProps<typeof Nude.Body>): JSX.Element => (
	<Nude.Body {...props} class={cn('scrollbar-journ flex flex-col gap-3 overflow-y-auto', props.class)} />
)
const Actions = (props: ComponentProps<typeof Nude.Actions>): JSX.Element => (
	<Nude.Actions {...props} class={cn('flex items-center justify-end gap-2', props.class)} />
)
const Drawer = { Root, Provider, Trigger, Close, Content, Title, Description, Body, Actions }

export { Drawer, useDrawer }
export type { DrawerContentProps, DrawerContextValue, DrawerProps } from '@journ/nude-solid/drawer'
