import { Sources as Nude, sourceName, useSources } from '@journ/ok-computer-solid/sources'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { cn } from './lib/cn.js'
import { lineTrigger } from './lib/line-parts.jsx'
import { styledContent } from './lib/trace-parts.jsx'

const Source = (props: ComponentProps<typeof Nude.Source>): JSX.Element => (
	<span class='flex min-w-0 items-baseline gap-2 text-sm/6'>
		<Nude.Source
			{...omit(props, 'class')}
			class={cn('min-w-0 truncate underline-offset-2 hover:underline', props.class)}
		/>
		<span class='shrink-0 font-mono text-xs/6 opacity-70'>{sourceName(props.source.url)}</span>
	</span>
)

const Sources = {
	Root: Nude.Root,
	Provider: Nude.Provider,
	Frame: Nude.Frame,
	Trigger: lineTrigger(Nude.Trigger, () => {
		const context = useSources()
		return {
			status: () => undefined,
			title: () => `Used ${context.state.sources.length} ${context.state.sources.length === 1 ? 'source' : 'sources'}`,
		}
	}),
	Content: styledContent(Nude.Content),
	Source,
}

export { sourceName, Sources, useSources }
export type { Source, SourcesContextValue, SourcesProps } from '@journ/ok-computer-solid/sources'
