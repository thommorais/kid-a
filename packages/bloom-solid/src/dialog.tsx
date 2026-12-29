import { Dialog as Nude, useDialog } from '@journ/nude-solid/dialog'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { button, type ButtonTone, type ButtonSize } from './button.jsx'
import { cn } from './lib/cn.js'
import { attachRef } from './lib/refs.js'
import { createMotion, panel } from './lib/motion.js'
import { nativeDialogBackdrop } from './lib/theme.js'
import { displayTitle, mutedText } from './lib/text-styles.js'
import { surfaceTones, type SurfaceTone } from './lib/tones.js'
import { tv } from './lib/tv.js'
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
const dialog = tv({
	base: `scrollbar-bloom rounded-bloom fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto p-6 outline-none open:flex open:flex-col open:gap-4 ${nativeDialogBackdrop}`,
	variants: { tone: surfaceTones },
	defaultVariants: { tone: 'surface' },
})
type DialogContentProps = ComponentProps<typeof Nude.Content> & { tone?: SurfaceTone }
const Content = (props: DialogContentProps): JSX.Element => {
	const motion = createMotion(panel)
	return (
		<Nude.Content
			{...omit(props, 'tone', 'class')}
			ref={element => {
				motion(element)
				attachRef(props.ref, element)
			}}
			class={dialog({ tone: props.tone, class: cn(props.class) })}
		/>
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
const Dialog = { Root, Provider, Trigger, Close, Content, Title, Description, Body, Actions }

export { Dialog, useDialog }
export type { DialogContentProps }
export type { DialogProps, DialogContextValue } from '@journ/nude-solid/dialog'
