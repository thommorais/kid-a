'use client'

import * as Nude from '@journ/ok-computer/sources-parts'
import { cn } from '../lib/cn'
import { lineTrigger } from './lib/line-parts'
import { styledContent, styledRoot, type ContentPart, type TriggerPart } from './lib/shell'

const Root: typeof Nude.Root = styledRoot(Nude.Root)
const Trigger: TriggerPart = lineTrigger(Nude.Trigger, () => {
	const { length } = Nude.useSources().state.sources
	return { title: `Used ${length} ${length === 1 ? 'source' : 'sources'}` }
})
const Content: ContentPart = styledContent(Nude.Content)

const Source: typeof Nude.Source = ({ className, ...props }) => (
	<span className='flex min-w-0 items-baseline gap-2 text-sm/6'>
		<Nude.Source {...props} className={cn('min-w-0 truncate underline-offset-2 hover:underline', className)} />
		<span className='shrink-0 font-mono text-xs/6 opacity-60'>{Nude.sourceName(props.source.url)}</span>
	</span>
)

export { Content, Root, Source, Trigger }
