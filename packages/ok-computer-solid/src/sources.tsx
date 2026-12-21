import type { JSX } from '@solidjs/web'
import { createMemo, For } from 'solid-js'
import { safeUrl, sourceName } from './lib/links.js'
import { TraceCollapsible, type DisclosureProps } from './trace.jsx'
export type Source = { url: string; title?: string; description?: string }
export type SourcesProps = DisclosureProps & { sources: readonly Source[] }
export const Sources = (props: SourcesProps): JSX.Element => {
	const links = createMemo(() =>
		Array.from(new Map(props.sources.filter(s => safeUrl(s.url)).map(s => [s.url, s])).values()),
	)
	return (
		<TraceCollapsible
			{...props}
			icon='↗'
			title={'Used ' + links().length + (links().length === 1 ? ' source' : ' sources')}
		>
			<ul class='ok-sources'>
				<For each={links()}>
					{source => (
						<li>
							<a href={source.url} target='_blank' rel='noopener noreferrer'>
								{source.title ?? sourceName(source.url)}
							</a>
							<span class='ok-description'>{sourceName(source.url)}</span>
						</li>
					)}
				</For>
			</ul>
		</TraceCollapsible>
	)
}
