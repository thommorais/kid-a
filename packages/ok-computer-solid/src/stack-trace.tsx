import type { JSX } from '@solidjs/web'
import { For, Show } from 'solid-js'
import { safeUrl } from './lib/links.js'
import { TraceCollapsible, type DisclosureProps } from './trace.jsx'
export type StackFrame = { text: string; url?: string; external?: boolean }
export type StackTraceProps = DisclosureProps & { error: string; frames?: readonly StackFrame[] }
export const StackTrace = (props: StackTraceProps): JSX.Element => {
	const frames = () =>
		props.frames ??
		props.error
			.split('\n')
			.slice(1)
			.map((text): StackFrame => ({ text }))
	const group = (external: boolean) =>
		frames().filter(frame => (frame.external ?? frame.text.includes('node_modules')) === external)
	const list = (external: boolean) => (
		<For each={group(external)}>
			{frame => (
				<div class='ok-frame'>
					<Show when={frame.url && safeUrl(frame.url)} fallback={frame.text}>
						{href => <a href={href()}>{frame.text}</a>}
					</Show>
				</div>
			)}
		</For>
	)
	return (
		<TraceCollapsible {...props} title={'Failed: ' + props.error.split('\n')[0]} status='error'>
			<div class='ok-prose'>{props.frames ? props.error : props.error.split('\n')[0]}</div>
			{list(false)}
			<Show when={group(true).length > 0}>
				<TraceCollapsible title='Framework frames' description={group(true).length}>
					{list(true)}
				</TraceCollapsible>
			</Show>
		</TraceCollapsible>
	)
}
