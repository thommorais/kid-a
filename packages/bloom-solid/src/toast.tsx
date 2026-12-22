import {
	Toast as Nude,
	type ToasterProps as NudeToasterProps,
	type ToastClasses,
	type ToastIcons,
} from '@journ/nude-solid/toast'
import type { ComponentProps, JSX } from '@solidjs/web'
import { merge, omit } from 'solid-js'
import { cn } from './lib/cn.js'
import { CircleAlert, CircleCheck, Close, Info, TriangleAlert } from './lib/icons.jsx'
import { interactive } from './lib/interactive.js'
import { displayLabel } from './lib/text-styles.js'
import { line, raised } from './lib/theme.js'
import { Spinner } from './spinner.jsx'

type ToasterProps = Omit<NudeToasterProps, 'theme'> & { theme?: 'light' | 'dark' }

const surface = `${raised} rounded-bloom flex items-center gap-3 p-4 shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bloom-focus`

const stacked =
	'*:transition-opacity *:duration-400 data-[front=false]:data-[expanded=false]:*:opacity-0 motion-reduce:*:transition-none'

const outlinedAction = `${interactive} border ${line} h-8 shrink-0 rounded-bloom bg-transparent px-3 text-sm font-medium whitespace-nowrap`

const classes: ToastClasses = {
	toast: `${surface} ${stacked}`,
	content: 'flex min-w-0 flex-1 flex-col gap-0.5',
	title: `${displayLabel} wrap-anywhere`,
	description: 'text-xs/5 opacity-60',
	icon: 'relative flex size-5 shrink-0 items-center justify-center [&_svg]:size-5',
	loader: 'absolute inset-0 flex items-center justify-center data-[visible=false]:hidden',
	actionButton: `${outlinedAction} ms-auto`,
	cancelButton: `${outlinedAction} opacity-70`,
	closeButton: `${raised} absolute start-0 top-0 grid size-5 -translate-1/3 place-items-center rounded-full rtl:translate-x-1/3 [&_svg]:size-3`,
	success:
		'[&_[data-slot=toast-icon]]:text-bloom-mint data-[rich-colors=true]:border-bloom-mint/40 data-[rich-colors=true]:bg-linear-to-b data-[rich-colors=true]:from-bloom-mint/10 data-[rich-colors=true]:to-bloom-mint/10',
	error:
		'[&_[data-slot=toast-icon]]:text-bloom-coral data-[rich-colors=true]:border-bloom-coral/40 data-[rich-colors=true]:bg-linear-to-b data-[rich-colors=true]:from-bloom-coral/10 data-[rich-colors=true]:to-bloom-coral/10',
	warning:
		'[&_[data-slot=toast-icon]]:text-bloom-yellow data-[rich-colors=true]:border-bloom-yellow/40 data-[rich-colors=true]:bg-linear-to-b data-[rich-colors=true]:from-bloom-yellow/10 data-[rich-colors=true]:to-bloom-yellow/10',
	info: '[&_[data-slot=toast-icon]]:text-bloom-sky data-[rich-colors=true]:border-bloom-sky/40 data-[rich-colors=true]:bg-linear-to-b data-[rich-colors=true]:from-bloom-sky/10 data-[rich-colors=true]:to-bloom-sky/10',
}

const icons: ToastIcons = {
	success: () => <CircleCheck />,
	error: () => <CircleAlert />,
	warning: () => <TriangleAlert />,
	info: () => <Info />,
	loading: () => <Spinner />,
	close: () => <Close />,
}

const mergeClasses = (own: ToastClasses | undefined): ToastClasses =>
	Object.fromEntries(
		[...new Set([...Object.keys(classes), ...Object.keys(own ?? {})])].map(key => [
			key,
			cn(classes[key as keyof ToastClasses], own?.[key as keyof ToastClasses]),
		]),
	)

const Provider = (props: ToasterProps): JSX.Element => (
	<Nude.Provider
		position='top-center'
		{...omit(props, 'theme', 'class', 'icons', 'toastOptions')}
		class={cn(props.theme, props.class)}
		icons={merge(icons, props.icons ?? {})}
		toastOptions={{
			...props.toastOptions,
			classes: mergeClasses(props.toastOptions?.classes),
		}}
	/>
)

const show = Nude.show

const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root {...props} class={cn(surface, 'w-full', props.class)} />
)

const Title = (props: ComponentProps<typeof Nude.Title>): JSX.Element => (
	<Nude.Title {...props} class={cn(displayLabel, props.class)} />
)

const Description = (props: ComponentProps<typeof Nude.Description>): JSX.Element => (
	<Nude.Description {...props} class={cn('text-xs/5 opacity-60', props.class)} />
)

const Action = (props: ComponentProps<typeof Nude.Action>): JSX.Element => (
	<Nude.Action {...props} class={cn(outlinedAction, 'ms-auto', props.class)} />
)

const Toast = { Provider, Toaster: Provider, show, Root, Title, Description, Action }

export { Toast, show as toast }
export type { ToasterProps }
export type {
	PromiseHandle,
	PromiseOptions,
	ToastAction,
	ToastClasses,
	ToastContent,
	ToastData,
	ToastIcons,
	ToastId,
	ToastOptions,
	ToastPosition,
	ToastType,
} from '@journ/nude-solid/toast'
