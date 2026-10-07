import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<'div'> = part('div', 'card')
const Icon: Styled<'span'> = part('span', 'card-icon')
const Header: Styled<'div'> = part('div', 'card-header')
const Title: Styled<'h3'> = part('h3', 'card-title')
const Description: Styled<'p'> = part('p', 'card-description')
const Content: Styled<'div'> = part('div', 'card-content')
const Footer: Styled<'footer'> = part('footer', 'card-footer')

const Card: {
	Root: typeof Root
	Icon: typeof Icon
	Header: typeof Header
	Title: typeof Title
	Description: typeof Description
	Content: typeof Content
	Footer: typeof Footer
} = { Root, Icon, Header, Title, Description, Content, Footer }

export { Card }
