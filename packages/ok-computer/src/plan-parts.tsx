'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { part } from '@journ/nude/lib/part'
import type { Styled } from '@journ/nude/styled'
import type { TraceStatus } from '@journ/ok-computer-core/rules'
import type { JSX } from 'react'
import { createStatusParts, type StatusParts } from './lib/status-disclosure'
import * as Trace from './trace-parts'

type PlanStep = { title: string; status: 'pending' | 'running' | 'done' | 'error'; description?: string }
type PlanContextValue = { state: { steps: readonly PlanStep[]; done: number; total: number; status: TraceStatus } }
type RootProps = Omit<Trace.DisclosureProps, 'autoOpen'> & { steps: readonly PlanStep[] }

const [PlanContext, usePlanContext] = createRequiredContext<PlanContextValue>('Plan.Root')
const usePlan: () => PlanContextValue = usePlanContext

const Root = ({ steps, ...props }: RootProps): JSX.Element => {
	const done = steps.filter(step => step.status === 'done').length
	const complete = done === steps.length
	return (
		<PlanContext value={{ state: { steps, done, total: steps.length, status: complete ? 'done' : 'running' } }}>
			<Trace.Disclosure data-slot='plan' {...props} autoOpen={!complete} />
		</PlanContext>
	)
}

const parts: StatusParts = createStatusParts(usePlan)
const Trigger: StatusParts['Trigger'] = parts.Trigger
const Content: StatusParts['Content'] = parts.Content
const Description: Styled<'div'> = part('div', 'plan-description')

type StepProps = Omit<Trace.LineProps, 'status'> & { step: PlanStep }

const Step = ({ step, ...props }: StepProps): JSX.Element => <Trace.Line {...props} status={step.status} />

export { Content, Description, Root, Step, Trigger, usePlan }
export type { PlanContextValue, PlanStep, RootProps, StepProps }
