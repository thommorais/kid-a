import { part } from '@journ/nude-solid/part'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit, type ParentProps } from 'solid-js'
import { createPartContext } from './lib/part-context.jsx'
import { statusTrigger, statusContent } from './lib/status-disclosure.jsx'
import { Trace, type TraceStatus } from './trace.jsx'

type PlanStep = { title: string; status: 'pending' | 'running' | 'done' | 'error'; description?: string }
type PlanContextValue = {
	state: {
		readonly steps: readonly PlanStep[]
		readonly done: number
		readonly total: number
		readonly status: TraceStatus
	}
}
type PlanProps = ParentProps<{
	steps: readonly PlanStep[]
	open?: boolean
	defaultOpen?: boolean
	onOpenChange?: (open: boolean) => void
}>

const { Provider, use: usePlan } = createPartContext<PlanContextValue>()

const Root = (props: PlanProps): JSX.Element => {
	const done = () => props.steps.filter(step => step.status === 'done').length
	const complete = () => done() === props.steps.length
	return (
		<Provider
			state={{
				get steps() {
					return props.steps
				},
				get done() {
					return done()
				},
				get total() {
					return props.steps.length
				},
				get status() {
					return complete() ? 'done' : 'running'
				},
			}}
		>
			<Trace.Disclosure
				open={props.open}
				defaultOpen={props.defaultOpen}
				onOpenChange={props.onOpenChange}
				autoOpen={!complete()}
			>
				{props.children}
			</Trace.Disclosure>
		</Provider>
	)
}

const Step = (props: Omit<ComponentProps<typeof Trace.Line>, 'status'> & { step: PlanStep }): JSX.Element => (
	<Trace.Line {...omit(props, 'step')} status={props.step.status} />
)

const Trigger = statusTrigger(usePlan)
const Content = statusContent(usePlan)
const Plan = {
	Root,
	Provider,
	Frame: Trace.Frame,
	Trigger,
	Content,
	Description: part('div', 'plan-description'),
	Step,
}

export { Plan, usePlan }
export type { PlanContextValue, PlanProps, PlanStep }
