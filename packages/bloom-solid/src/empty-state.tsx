import { EmptyState as Nude } from '@journ/nude-solid/empty-state'
import { cn } from './lib/cn.js'
import { styledPart } from './lib/styled-part.jsx'
import { displayTitle, mutedText } from './lib/text-styles.js'
import { iconTile } from './lib/icon-tile.js'

const Root = styledPart<'div'>(Nude.Root, props =>
	cn('flex flex-col items-center gap-3 px-6 py-10 text-center', props.class),
)
const Icon = styledPart<'span'>(Nude.Icon, props => iconTile({ size: 'lg', tone: 'outline', class: cn(props.class) }))
const Title = styledPart<'h3'>(Nude.Title, props => cn(displayTitle, props.class))
const Description = styledPart<'p'>(Nude.Description, props => cn('max-w-xs', mutedText, props.class))
const Actions = styledPart<'div'>(Nude.Actions, props => cn('mt-2 flex items-center gap-2', props.class))
const EmptyState = { Root, Icon, Title, Description, Actions }

export { EmptyState }
