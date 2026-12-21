import type { Task as NudeTask, TaskContextValue } from '@journ/ok-computer-solid/task'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { Trace } from '../trace.jsx'
import { styledContent, styledTrigger } from './trace-parts.jsx'

type NudeStep = typeof NudeTask

const statusStep = (nude: NudeStep, use: () => TaskContextValue) => {
	const Shell = styledTrigger(nude.Trigger)
	const Trigger = (props: ComponentProps<NudeStep['Trigger']>): JSX.Element => {
		const context = use()
		return (
			<Shell {...omit(props, 'children')}>
				<Trace.Line status={context.state.status}>
					<Trace.Mark />
					<Trace.Title>{props.children}</Trace.Title>
				</Trace.Line>
			</Shell>
		)
	}
	return {
		Root: nude.Root,
		Provider: nude.Provider,
		Frame: nude.Frame,
		Trigger,
		Content: styledContent(nude.Content),
	}
}

export { statusStep }
