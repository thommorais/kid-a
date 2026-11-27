import { part } from './part.jsx'

const Root = part('div', 'card')
const Icon = part('span', 'card-icon')
const Header = part('div', 'card-header')
const Title = part('h3', 'card-title')
const Description = part('p', 'card-description')
const Content = part('div', 'card-content')
const Footer = part('footer', 'card-footer')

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
