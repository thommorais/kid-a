import { Card as Nude } from '@journ/nude-solid/card'
import { cn } from './lib/cn.js'
import { iconTile, type IconTileTone } from './lib/icon-tile.js'
import { styledPart, type StyledPartProps } from './lib/styled-part.jsx'
import { displayTitle, mutedText } from './lib/text-styles.js'
import { surfaceTones, type SurfaceTone } from './lib/tones.js'
import { tv } from './lib/tv.js'

const cardRoot = tv({
	base: 'rounded-bloom flex flex-col gap-3 p-6',
	variants: { tone: surfaceTones },
	defaultVariants: { tone: 'surface' },
})
type CardVariants = { tone?: SurfaceTone }
type CardIconTone = Exclude<IconTileTone, 'soft'>
const Root = styledPart<'div', CardVariants>(
	Nude.Root,
	props => cardRoot({ tone: props.tone, class: cn(props.class) }),
	['tone'],
)
const Header = styledPart<'div'>(Nude.Header, props => cn('flex items-start justify-between gap-4', props.class))
const Title = styledPart<'h3'>(Nude.Title, props => cn(displayTitle, props.class))
const Description = styledPart<'p'>(Nude.Description, props => cn(mutedText, props.class))
const Content = styledPart<'div'>(Nude.Content, props => cn('flex flex-col gap-2', props.class))
const Footer = styledPart<'footer'>(Nude.Footer, props => cn('flex flex-wrap items-center gap-2', props.class))
const Icon = styledPart<'span', { tone?: CardIconTone }>(
	Nude.Icon,
	props => iconTile({ size: 'md', tone: props.tone ?? 'outline', class: cn(props.class) }),
	['tone'],
)
const Card = { Root, Header, Title, Description, Content, Footer, Icon }

type CardProps = StyledPartProps<'div', CardVariants>

export { Card }
export type { CardVariants, CardIconTone, CardProps }
