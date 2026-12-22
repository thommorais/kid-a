import { Content, Description, Root, Step, Trigger, usePlan } from './plan-parts'

const Plan: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
	Description: typeof Description
	Step: typeof Step
} = { Root, Trigger, Content, Description, Step }

export { Plan, usePlan }
export type { PlanContextValue, PlanStep, RootProps as PlanProps } from './plan-parts'
