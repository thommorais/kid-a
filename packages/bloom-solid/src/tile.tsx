import { Tile as Nude } from '@journ/nude-solid/tile'
import { cn } from './lib/cn.js'
import { interactive } from './lib/interactive.js'
import { styledPart, type StyledPartProps } from './lib/styled-part.jsx'
import { displayLabel, mutedText } from './lib/text-styles.js'
import { surfaceTones, type SurfaceTone } from './lib/tones.js'
import { tv } from './lib/tv.js'

const tile = tv({
	base: 'rounded-bloom flex min-h-28 flex-col items-start justify-between gap-3 p-4 text-left',
	variants: { tone: surfaceTones },
	defaultVariants: { tone: 'surface' },
})
type TileVariants = { tone?: SurfaceTone }
const Root = styledPart<'div', TileVariants>(Nude.Root, props => tile({ tone: props.tone, class: cn(props.class) }), [
	'tone',
])
const Button = styledPart<'button', TileVariants>(
	Nude.Button,
	props => tile({ tone: props.tone, class: cn(interactive, props.class) }),
	['tone'],
)
const Link = styledPart<'a', TileVariants>(
	Nude.Link,
	props => tile({ tone: props.tone, class: cn(interactive, props.class) }),
	['tone'],
)
const Icon = styledPart<'span'>(Nude.Icon, props => cn('[&>svg]:size-5', props.class))
const Title = styledPart<'span'>(Nude.Title, props => cn(displayLabel, props.class))
const Description = styledPart<'span'>(Nude.Description, props => cn(mutedText, props.class))
const Tile = { Root, Button, Link, Icon, Title, Description }

type TileProps = StyledPartProps<'div', TileVariants>

export { Tile }
export type { TileProps }
