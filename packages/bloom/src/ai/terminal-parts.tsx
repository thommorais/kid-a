'use client'

import * as Nude from '@journ/ok-computer/terminal-parts'
import { lineTrigger } from './lib/line-parts'
import { styledContent, styledRoot, type ContentPart, type TriggerPart } from './lib/shell'
import { valueFrame } from './lib/value-frame'

const Root: typeof Nude.Root = styledRoot(Nude.Root)
const Trigger: TriggerPart = lineTrigger(Nude.Trigger, () => {
	const { state } = Nude.useTerminal()
	return {
		status: state.status,
		title: <span className='font-mono'>{state.command}</span>,
		description: state.status === 'error' ? `exit ${state.exitCode}` : undefined,
	}
})
const Content: ContentPart = styledContent(Nude.Content)
const Output: typeof Nude.Output = valueFrame(Nude.Output, 'Terminal')

export { Content, Output, Root, Trigger }
