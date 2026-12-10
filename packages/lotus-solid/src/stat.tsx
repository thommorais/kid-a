import { Stat as Nude } from '@journ/nude-solid/stat'
import { cn } from './lib/cn.js'
import { styledPart } from './lib/styled-part.jsx'
import { displayLabel } from './lib/text-styles.js'

const Root = styledPart<'div'>(Nude.Root, props => cn('flex flex-col gap-1', props.class))
const Label = styledPart<'p'>(Nude.Label, props => cn(displayLabel, props.class))
const Value = styledPart<'p'>(Nude.Value, props =>
	cn('font-journ-display text-5xl/none font-semibold tabular-nums', props.class),
)
const Hint = styledPart<'p'>(Nude.Hint, props => cn('text-xs/4 opacity-70', props.class))
const Stat = { Root, Label, Value, Hint }

export { Stat }
