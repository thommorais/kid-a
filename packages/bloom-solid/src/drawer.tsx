import { Drawer as Nude, useDrawer } from '@journ/nude-solid/drawer'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { button, type ButtonSize, type ButtonTone } from './button.jsx'
import { cn } from './lib/cn.js'
import { createMotion, sheet } from './lib/motion.js'
import { displayTitle, mutedText } from './lib/text-styles.js'
import { dim, faintBorder, nativeDialogBackdrop, surfaceFill } from './lib/theme.js'
import { TouchTarget } from './touch-target.jsx'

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
		class={button({ tone: props.tone, size: props.size, class: cn(props.class) })}
	>
		<TouchTarget>{props.children}</TouchTarget>
	</Nude.Close>
)

const sheetPanel = [
	surfaceFill,
	faintBorder,
	nativeDialogBackdrop,
	'fixed inset-x-0 top-auto bottom-0 mx-auto max-h-[90dvh] w-full max-w-sm rounded-t-xl border-x border-t p-6 outline-none open:flex open:flex-col open:gap-4',
	'transition-[translate] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] data-dragging:transition-none',
].join(' ')

const Content = (props: ComponentProps<typeof Nude.Content>): JSX.Element => {
	const motion = createMotion(sheet)
	return (
		<Nude.Content {...omit(props, 'class', 'children')} ref={[props.ref, motion]} class={cn(sheetPanel, props.class)}>
			<div data-slot='drawer-handle' class={cn(dim, 'mx-auto h-2 w-24 shrink-0 rounded-full')} />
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
	<Nude.Body {...props} class={cn('scrollbar-bloom flex flex-col gap-3 overflow-y-auto', props.class)} />
)
const Actions = (props: ComponentProps<typeof Nude.Actions>): JSX.Element => (
	<Nude.Actions {...props} class={cn('flex items-center justify-end gap-2', props.class)} />
)
const Drawer = { Root: Nude.Root, Provider: Nude.Provider, Trigger, Close, Content, Title, Description, Body, Actions }

export { Drawer, useDrawer }
export type { DrawerContentProps, DrawerContextValue, DrawerProps } from '@journ/nude-solid/drawer'
