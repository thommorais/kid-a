import type { TraceStatus } from '@journ/ok-computer/trace'
import type { JSX, ReactNode } from 'react'
import * as Trace from '../trace-parts'
import { styledTrigger, type TriggerPart } from './shell'

const displayTitle = 'font-journ-display text-lg/6 font-semibold tracking-wide uppercase'
const codeTitle = 'font-mono text-sm/6'

type LineFacts = {
	status?: TraceStatus
	title?: ReactNode
	description?: ReactNode
	/** Titles that hold code keep their case and use monospace. */
	code?: boolean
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
					<LineBody
						title={children ?? facts.title}
						description={facts.description}
						titleClass={facts.code ? codeTitle : displayTitle}
					/>
				</Trace.Line>
			</Shell>
		)
	}
	return Trigger
}

export { LineBody, lineTrigger }
export type { LineFacts }
