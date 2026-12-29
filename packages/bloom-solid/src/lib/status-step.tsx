import type { Task as NudeTask, TaskContextValue } from '@journ/ok-computer-solid/task'
import { lineTrigger } from './line-parts.jsx'
import { styledContent } from './trace-parts.jsx'

type NudeStep = typeof NudeTask

const statusStep = (nude: NudeStep, use: () => TaskContextValue) => ({
	Root: nude.Root,
	Provider: nude.Provider,
	Frame: nude.Frame,
	Trigger: lineTrigger(nude.Trigger, () => {
		const context = use()
		return { status: () => context.state.status }
	}),
	Content: styledContent(nude.Content),
})

export { statusStep }
