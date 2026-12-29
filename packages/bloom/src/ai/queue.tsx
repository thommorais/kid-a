import { Root, Todo } from './queue-parts'

const Queue: {
	Root: typeof Root
	Todo: typeof Todo
} = { Root, Todo }

export { Queue }
export { useQueue } from '@journ/ok-computer/queue'
export type { QueueContextValue, QueueProps, Todo } from '@journ/ok-computer/queue'
