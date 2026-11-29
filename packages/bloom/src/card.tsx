import { Card as Nude } from '@journ/nude/card'
import type { ComponentPropsWithRef, JSX } from 'react'
import { surfaceTones, type SurfaceTone } from './lib/tones'
import { tv, type Recipe } from './lib/tv'
import { displayTitle, mutedText } from './lib/text-styles'
import { iconTile, type IconTileTone } from './lib/icon-tile'
import type { Styled } from '@journ/nude/styled'

const cardRoot: Recipe<{ tone?: SurfaceTone }> = tv({
	base: 'rounded-bloom flex flex-col gap-3 p-6',
	variants: {
		tone: surfaceTones,
	},
	defaultVariants: { tone: 'surface' },
})

const cardHeader = tv({ base: 'flex items-start justify-between gap-4' })
const cardTitle = tv({ base: displayTitle })
const cardDescription = tv({ base: mutedText })
const cardContent = tv({ base: 'flex flex-col gap-2' })
const cardFooter = tv({ base: 'flex flex-wrap items-center gap-2' })

type RootProps = ComponentPropsWithRef<'div'> & { tone?: SurfaceTone }

const Root = ({ tone, className, ...props }: RootProps): JSX.Element => (
	<Nude.Root {...props} className={cardRoot({ tone, class: className })} />
)

const Header: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Header {...props} className={cardHeader({ class: className })} />
)

const Title: Styled<'h3'> = ({ className, ...props }) => (
	<Nude.Title {...props} className={cardTitle({ class: className })} />
)

const Description: Styled<'p'> = ({ className, ...props }) => (
	<Nude.Description {...props} className={cardDescription({ class: className })} />
)

const Content: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Content {...props} className={cardContent({ class: className })} />
)

const Footer: Styled<'footer'> = ({ className, ...props }) => (
	<Nude.Footer {...props} className={cardFooter({ class: className })} />
)

type CardIconTone = Exclude<IconTileTone, 'soft'>
type IconProps = ComponentPropsWithRef<'span'> & { tone?: CardIconTone }

const Icon = ({ tone = 'outline', className, ...props }: IconProps): JSX.Element => (
	<Nude.Icon {...props} className={iconTile({ size: 'md', tone, class: className })} />
)

const Card: {
	Root: typeof Root
	Icon: typeof Icon
	Header: typeof Header
	Title: typeof Title
	Description: typeof Description
	Content: typeof Content
	Footer: typeof Footer
} = { Root, Icon, Header, Title, Description, Content, Footer }
type CardProps = RootProps

export { Card, cardRoot }
export type { CardIconTone, CardProps }
