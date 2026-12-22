import { Approval, Content, Error, Input, Output, Root, Trigger } from './tool-parts'

const Tool: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
	Approval: typeof Approval
	Input: typeof Input
	Output: typeof Output
	Error: typeof Error
} = { Root, Trigger, Content, Approval, Input, Output, Error }

export { Tool }
export { useTool } from '@journ/ok-computer/tool'
export type { ToolApproval, ToolContextValue, ToolProps, ToolState } from '@journ/ok-computer/tool'
