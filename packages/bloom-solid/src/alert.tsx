import { Alert as Nude } from '@journ/nude-solid/alert'
import { cn } from './lib/cn.js'
import { styledPart } from './lib/styled-part.jsx'
import { displayLabel } from './lib/text-styles.js'
import { surfaceTones, type SurfaceTone } from './lib/tones.js'
import { tv } from './lib/tv.js'

const alert = tv({
	base: 'rounded-bloom flex items-start gap-3 p-4',
	variants: { tone: surfaceTones },
	defaultVariants: { tone: 'surface' },
})
const Root = styledPart<'div', { tone?: SurfaceTone }>(
	Nude.Root,
	props => alert({ tone: props.tone, class: cn(props.class) }),
	['tone'],
)
const Icon = styledPart<'span'>(Nude.Icon, props => cn('mt-0.5 shrink-0 [&>svg]:size-5', props.class))
const Body = styledPart<'div'>(Nude.Body, props => cn('flex min-w-0 flex-1 flex-col gap-1', props.class))
const Title = styledPart<'p'>(Nude.Title, props => cn(displayLabel, props.class))
const Description = styledPart<'p'>(Nude.Description, props => cn('text-sm/5 opacity-80', props.class))
const Actions = styledPart<'div'>(Nude.Actions, props => cn('mt-2 flex items-center gap-2', props.class))
const Alert = { Root, Icon, Body, Title, Description, Actions }

export { Alert }
