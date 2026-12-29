import { Content, Root, Trigger } from './task-parts'

const Task: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
} = { Root, Trigger, Content }

export { Task }
export { useTask } from '@journ/ok-computer/task'
export type { TaskContextValue, TaskProps } from '@journ/ok-computer/task'
