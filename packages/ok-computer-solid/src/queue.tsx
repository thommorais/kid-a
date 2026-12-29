import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { createPartContext } from './lib/part-context.jsx'
import { Trace, type TraceStatus } from './trace.jsx'

type Todo = { title: string; status: 'pending' | 'in_progress' | 'completed'; description?: string }
type QueueContextValue = {
	state: {
		readonly todos: readonly Todo[]
		readonly pending: readonly Todo[]
		readonly completed: readonly Todo[]
		readonly streaming: boolean
	}
}
type QueueProps = JSX.HTMLAttributes<HTMLDivElement> & {
	todos: readonly Todo[]
	/** Marks the in-progress todo as running. */
	streaming?: boolean
}

const { Provider, use: useQueue } = createPartContext<QueueContextValue>()

const Root = (props: QueueProps): JSX.Element => (
	<Provider
		state={{
			get todos() {
				return props.todos
			},
			get pending() {
				return props.todos.filter(todo => todo.status !== 'completed')
			},
			get completed() {
				return props.todos.filter(todo => todo.status === 'completed')
			},
			get streaming() {
				return props.streaming ?? false
			},
		}}
	>
		<div {...omit(props, 'todos', 'streaming')} data-slot='queue' />
	</Provider>
)

const Item = (props: Omit<ComponentProps<typeof Trace.Line>, 'status'> & { todo: Todo }): JSX.Element => {
	const context = useQueue()
	const status = (): TraceStatus =>
		props.todo.status === 'completed'
			? 'done'
			: props.todo.status === 'in_progress' && context.state.streaming
				? 'running'
				: 'pending'
	return <Trace.Line {...omit(props, 'todo')} status={status()} />
}

const Queue = { Root, Provider, Todo: Item }

export { Queue, useQueue }
export type { QueueContextValue, QueueProps, Todo }
