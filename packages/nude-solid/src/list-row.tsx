import { part } from './part.jsx'

const Root = part('div', 'list-row')
const Button = part('button', 'list-row', { type: 'button' })
const Link = part('a', 'list-row')
const Leading = part('span', 'list-row-leading')
const Content = part('span', 'list-row-content')
const Title = part('span', 'list-row-title')
const Subtitle = part('span', 'list-row-subtitle')
const Trailing = part('span', 'list-row-trailing')

const ListRow: {
	Root: typeof Root
	Button: typeof Button
	Link: typeof Link
	Leading: typeof Leading
	Content: typeof Content
	Title: typeof Title
	Subtitle: typeof Subtitle
	Trailing: typeof Trailing
} = { Root, Button, Link, Leading, Content, Title, Subtitle, Trailing }

export { ListRow }
