import { Queue as Nude, useQueue } from '@journ/ok-computer-solid/queue'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { cn } from './lib/cn.js'
import { lineItem } from './lib/line-parts.jsx'

const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root {...omit(props, 'class')} class={cn('flex min-w-0 flex-col gap-1', props.class)} />
)

const Queue = { Root, Provider: Nude.Provider, Todo: lineItem(Nude.Todo, props => props.todo.title) }

export { Queue, useQueue }
export type { QueueContextValue, QueueProps, Todo } from '@journ/ok-computer-solid/queue'
