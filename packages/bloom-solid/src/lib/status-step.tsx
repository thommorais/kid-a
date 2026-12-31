import type { Task as NudeTask, TaskContextValue } from '@journ/ok-computer-solid/task'
import { lineTrigger } from './line-parts.jsx'

const statusTrigger = (Trigger: typeof NudeTask.Trigger, use: () => TaskContextValue) =>
	lineTrigger(Trigger, () => {
		const context = use()
		return { status: () => context.state.status }
	})

export { statusTrigger }
