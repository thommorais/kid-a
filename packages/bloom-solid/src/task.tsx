import { Task as Nude, useTask } from '@journ/ok-computer-solid/task'
import { statusStep } from './lib/status-step.jsx'

const Task = statusStep(Nude, useTask)

export { Task, useTask }
export type { TaskContextValue, TaskProps } from '@journ/ok-computer-solid/task'
