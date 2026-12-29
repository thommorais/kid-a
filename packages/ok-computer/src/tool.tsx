import { Approval, Content, Error, Input, Output, Root, Trigger, useTool } from './tool-parts'

const Tool: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
	Approval: typeof Approval
	Input: typeof Input
	Output: typeof Output
	Error: typeof Error
} = { Root, Trigger, Content, Approval, Input, Output, Error }

export { Tool, useTool }
export type { RootProps as ToolProps, ToolApproval, ToolContextValue, ToolState } from './tool-parts'
