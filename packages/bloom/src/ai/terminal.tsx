import { Content, Output, Root, Trigger } from './terminal-parts'

const Terminal: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
	Output: typeof Output
} = { Root, Trigger, Content, Output }

export { Terminal }
export { useTerminal } from '@journ/ok-computer/terminal'
export type { TerminalContextValue, TerminalProps } from '@journ/ok-computer/terminal'
