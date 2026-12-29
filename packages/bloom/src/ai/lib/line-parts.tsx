import type { TraceStatus } from '@journ/ok-computer/trace'
import type { JSX, ReactNode } from 'react'
import * as Trace from '../trace-parts'
import { styledTrigger, type TriggerPart } from './shell'

type LineFacts = {
	status?: TraceStatus
	title?: ReactNode
	description?: ReactNode
}

type LineBodyProps = { title: ReactNode; description?: ReactNode; titleClass?: string }

const LineBody = ({ title, description, titleClass }: LineBodyProps): JSX.Element => (
	<>
		<Trace.Mark />
		<Trace.Title className={titleClass}>{title}</Trace.Title>
		{description && <Trace.Description>{description}</Trace.Description>}
	</>
)

/** A trigger that draws a trace line from the facts of its compound. Children replace the title. */
const lineTrigger = (Part: TriggerPart, useFacts: () => LineFacts): TriggerPart => {
	const Shell = styledTrigger(Part)
	const Trigger: TriggerPart = ({ children, ...props }) => {
		const facts = useFacts()
		return (
			<Shell {...props}>
				<Trace.Line status={facts.status}>
					<LineBody title={children ?? facts.title} description={facts.description} />
				</Trace.Line>
			</Shell>
		)
	}
	return Trigger
}

export { LineBody, lineTrigger }
export type { LineFacts }
