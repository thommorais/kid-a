import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<'div'> = part('div', 'tile')
const Button: Styled<'button'> = part('button', 'tile', { type: 'button' })
const Link: Styled<'a'> = part('a', 'tile')
const Icon: Styled<'span'> = part('span', 'tile-icon', { 'aria-hidden': true })
const Title: Styled<'span'> = part('span', 'tile-title')
const Description: Styled<'span'> = part('span', 'tile-description')

const Tile: {
	Root: typeof Root
	Button: typeof Button
	Link: typeof Link
	Icon: typeof Icon
	Title: typeof Title
	Description: typeof Description
} = { Root, Button, Link, Icon, Title, Description }

export { Tile }
