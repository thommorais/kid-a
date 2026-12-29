import { Content, Root, Trigger, useTask } from './task-parts'

const Task: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
} = { Root, Trigger, Content }

export { Task, useTask }
export type { ContextValue as TaskContextValue, RootProps as TaskProps } from './task-parts'
