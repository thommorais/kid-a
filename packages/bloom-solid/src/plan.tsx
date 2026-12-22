import { Plan as Nude, usePlan } from '@journ/ok-computer-solid/plan'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { cn } from './lib/cn.js'
import { lineItem, lineTrigger } from './lib/line-parts.jsx'
import { styledContent } from './lib/trace-parts.jsx'

const Description = (props: ComponentProps<typeof Nude.Description>): JSX.Element => (
	<Nude.Description {...omit(props, 'class')} class={cn('text-sm/6 opacity-60', props.class)} />
)

const Plan = {
	Root: Nude.Root,
	Provider: Nude.Provider,
	Frame: Nude.Frame,
	Trigger: lineTrigger(Nude.Trigger, () => {
		const context = usePlan()
		return {
			status: () => context.state.status,
			description: () => `${context.state.done} of ${context.state.total}`,
		}
	}),
	Content: styledContent(Nude.Content),
	Description,
	Step: lineItem(Nude.Step, props => props.step.title),
}

export { Plan, usePlan }
export type { PlanContextValue, PlanProps, PlanStep } from '@journ/ok-computer-solid/plan'
