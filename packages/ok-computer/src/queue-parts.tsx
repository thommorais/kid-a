'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import type { TraceStatus } from '@journ/ok-computer-core/rules'
import type { ComponentPropsWithRef, JSX } from 'react'
import * as Trace from './trace-parts'

type TodoItem = { title: string; status: 'pending' | 'in_progress' | 'completed'; description?: string }
type QueueContextValue = {
	state: {
		todos: readonly TodoItem[]
		pending: readonly TodoItem[]
		completed: readonly TodoItem[]
		streaming: boolean
	}
}
type RootProps = ComponentPropsWithRef<'div'> & {
	todos: readonly TodoItem[]
	/** Marks the in-progress todo as running. */
	streaming?: boolean
}

const [QueueContext, useQueueContext] = createRequiredContext<QueueContextValue>('Queue.Root')
const useQueue: () => QueueContextValue = useQueueContext

const Root = ({ todos, streaming = false, ...props }: RootProps): JSX.Element => (
	<QueueContext
		value={{
			state: {
				todos,
				pending: todos.filter(todo => todo.status !== 'completed'),
				completed: todos.filter(todo => todo.status === 'completed'),
				streaming,
			},
		}}
	>
		<div data-slot='queue' {...props} />
	</QueueContext>
)

const todoStatus = (todo: TodoItem, streaming: boolean): TraceStatus => {
	if (todo.status === 'completed') return 'done'
	return todo.status === 'in_progress' && streaming ? 'running' : 'pending'
}

type TodoProps = Omit<Trace.LineProps, 'status'> & { todo: TodoItem }

const Todo = ({ todo, ...props }: TodoProps): JSX.Element => {
	const { streaming } = useQueue().state
	return <Trace.Line {...props} status={todoStatus(todo, streaming)} />
}

export { Root, Todo, useQueue }
export type { QueueContextValue, RootProps, TodoItem, TodoProps }
