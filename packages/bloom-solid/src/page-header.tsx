import { PageHeader as Nude } from '@journ/nude-solid/page-header'
import { cn } from './lib/cn.js'
import { styledPart } from './lib/styled-part.jsx'

const Root = styledPart<'header'>(Nude.Root, props => cn('flex items-center gap-3', props.class))
const Title = styledPart<'h1'>(Nude.Title, props => cn('flex-1 text-2xl/8 font-medium tracking-tight', props.class))
const Actions = styledPart<'div'>(Nude.Actions, props => cn('ml-auto flex items-center gap-2', props.class))
const PageHeader = { Root, Title, Actions }

export { PageHeader }
