import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<'div'> = part('div', 'list-row')
const Button: Styled<'button'> = part('button', 'list-row', { type: 'button' })
const Link: Styled<'a'> = part('a', 'list-row')
const Leading: Styled<'span'> = part('span', 'list-row-leading')
const Content: Styled<'span'> = part('span', 'list-row-content')
const Title: Styled<'span'> = part('span', 'list-row-title')
const Subtitle: Styled<'span'> = part('span', 'list-row-subtitle')
const Trailing: Styled<'span'> = part('span', 'list-row-trailing')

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
