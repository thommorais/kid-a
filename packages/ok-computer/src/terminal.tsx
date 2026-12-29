import { Content, Output, Root, Trigger, useTerminal } from './terminal-parts'

const Terminal: {
	Root: typeof Root
	Trigger: typeof Trigger
	Content: typeof Content
	Output: typeof Output
} = { Root, Trigger, Content, Output }

export { Terminal, useTerminal }
export type { RootProps as TerminalProps, TerminalContextValue } from './terminal-parts'
