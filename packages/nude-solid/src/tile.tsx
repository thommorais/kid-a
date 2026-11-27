import { part } from './part.jsx'

const Root = part('div', 'tile')
const Button = part('button', 'tile', { type: 'button' })
const Link = part('a', 'tile')
const Icon = part('span', 'tile-icon', { 'aria-hidden': 'true' })
const Title = part('span', 'tile-title')
const Description = part('span', 'tile-description')

const Tile: {
	Root: typeof Root
	Button: typeof Button
	Link: typeof Link
	Icon: typeof Icon
	Title: typeof Title
	Description: typeof Description
} = { Root, Button, Link, Icon, Title, Description }

export { Tile }
