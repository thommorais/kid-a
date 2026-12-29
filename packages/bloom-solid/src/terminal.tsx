import { Terminal as Nude, useTerminal } from '@journ/ok-computer-solid/terminal'
import { lineTrigger } from './lib/line-parts.jsx'
import { styledContent } from './lib/trace-parts.jsx'
import { valueFrame } from './lib/value-frame.jsx'

const Terminal = {
	Root: Nude.Root,
	Provider: Nude.Provider,
	Frame: Nude.Frame,
	Trigger: lineTrigger(Nude.Trigger, () => {
		const context = useTerminal()
		return {
			status: () => context.state.status,
			title: () => <span class='font-mono'>{context.state.command}</span>,
			description: () => (context.state.status === 'error' ? `exit ${context.state.exitCode}` : undefined),
		}
	}),
	Content: styledContent(Nude.Content),
	Output: valueFrame(Nude.Output, 'Terminal'),
}

export { Terminal, useTerminal }
export type { TerminalContextValue, TerminalProps } from '@journ/ok-computer-solid/terminal'
