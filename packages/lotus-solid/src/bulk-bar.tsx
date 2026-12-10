import { BulkBar as Nude } from '@journ/nude-solid/bulk-bar'
import { cn } from './lib/cn.js'
import { styledPart } from './lib/styled-part.jsx'
import { raised } from './lib/theme.js'

const Root = styledPart<'div'>(Nude.Root, props =>
	cn(raised, 'sticky bottom-4 flex items-center gap-3 rounded-full p-2 pl-5 shadow-lg', props.class),
)
const Count = styledPart<'p'>(Nude.Count, props => cn('text-sm/6 font-medium tabular-nums', props.class))
const Actions = styledPart<'div'>(Nude.Actions, props => cn('ml-auto flex items-center gap-1', props.class))
const BulkBar = { Root, Count, Actions }

export { BulkBar }
