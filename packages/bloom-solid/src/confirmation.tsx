import { Confirmation as Nude, useConfirmation } from '@journ/ok-computer-solid/confirmation'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit, Show } from 'solid-js'
import { button } from './button.jsx'
import { cn } from './lib/cn.js'
import { confirmationFrame } from './lib/ai-classes.js'
import { TouchTarget } from './touch-target.jsx'

const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root {...omit(props, 'class')} class={cn(confirmationFrame, props.class)} />
)
const Question = (props: ComponentProps<typeof Nude.Question>): JSX.Element => (
	<Nude.Question {...omit(props, 'class')} class={cn('text-sm/6 font-medium', props.class)} />
)
const Actions = (props: JSX.HTMLAttributes<HTMLDivElement>): JSX.Element => (
	<div {...omit(props, 'class')} class={cn('flex flex-wrap justify-end gap-2', props.class)} />
)
const Approve = (props: ComponentProps<typeof Nude.Approve>): JSX.Element => (
	<Nude.Approve {...omit(props, 'class', 'children')} class={button({ tone: 'neutral', class: cn(props.class) })}>
		<TouchTarget>
			<Show when={props.children} fallback='Approve'>
				{props.children}
			</Show>
		</TouchTarget>
	</Nude.Approve>
)
const Deny = (props: ComponentProps<typeof Nude.Deny>): JSX.Element => (
	<Nude.Deny {...omit(props, 'class', 'children')} class={button({ tone: 'outline', class: cn(props.class) })}>
		<TouchTarget>
			<Show when={props.children} fallback='Deny'>
				{props.children}
			</Show>
		</TouchTarget>
	</Nude.Deny>
)

const Confirmation = { Root, Provider: Nude.Provider, Question, Actions, Approve, Deny }

export { Confirmation, useConfirmation }
export type {
	ApprovalResponse,
	ConfirmationContextValue,
	ConfirmationProps,
} from '@journ/ok-computer-solid/confirmation'
