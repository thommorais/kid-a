import { Root, Todo, useQueue } from './queue-parts'

const Queue: {
	Root: typeof Root
	Todo: typeof Todo
} = { Root, Todo }

export { Queue, useQueue }
export type { QueueContextValue, RootProps as QueueProps, TodoItem as Todo } from './queue-parts'
