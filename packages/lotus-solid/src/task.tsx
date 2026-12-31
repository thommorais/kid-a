import { Task as Nude, useTask } from '@journ/ok-computer-solid/task'
import { statusTrigger } from './lib/status-step.jsx'
import { styledContent } from './lib/trace-parts.jsx'

const Task = {
	Root: Nude.Root,
	Provider: Nude.Provider,
	Frame: Nude.Frame,
	Trigger: statusTrigger(Nude.Trigger, useTask),
	Content: styledContent(Nude.Content),
}

export { Task, useTask }
export type { TaskContextValue, TaskProps } from '@journ/ok-computer-solid/task'
