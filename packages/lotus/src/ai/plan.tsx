import { Content, Description, Root, Step, Trigger } from './plan-parts'

const Plan: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
	Description: typeof Description
	Step: typeof Step
} = { Root, Trigger, Content, Description, Step }

export { Plan }
export { usePlan } from '@journ/ok-computer/plan'
export type { PlanContextValue, PlanProps, PlanStep } from '@journ/ok-computer/plan'
