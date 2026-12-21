import type { JSX } from '@solidjs/web'
import { Show } from 'solid-js'
import { LegacyCodeBlock as CodeBlock } from './lib/legacy-code.jsx'
import { TraceCollapsible, TraceLine, type DisclosureProps } from './trace.jsx'
export type TerminalProps = DisclosureProps & { command: string; output?: string; exitCode?: number }
export const Terminal = (props: TerminalProps): JSX.Element => {
	const status = () => (props.exitCode === undefined ? 'running' : props.exitCode === 0 ? 'done' : 'error')
	const title = () =>
		status() === 'error'
			? props.command + ' exited with code ' + props.exitCode
			: (status() === 'running' ? 'Running ' : 'Ran ') + props.command
	return (
		<Show when={!!props.output} fallback={<TraceLine title={title()} status={status()} />}>
			<TraceCollapsible {...props} title={title()} status={status()} autoOpen={status() === 'running'}>
				<CodeBlock code={props.output ?? ''} language='Terminal' lineNumbers={false} />
			</TraceCollapsible>
		</Show>
	)
}
