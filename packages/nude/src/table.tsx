import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<'table'> = part('table', 'table')
const Caption: Styled<'caption'> = part('caption', 'table-caption')
const Head: Styled<'thead'> = part('thead', 'table-head')
const Body: Styled<'tbody'> = part('tbody', 'table-body')
const Row: Styled<'tr'> = part('tr', 'table-row')
const Header: Styled<'th'> = part('th', 'table-header')
const Cell: Styled<'td'> = part('td', 'table-cell')

const Table: {
	Root: typeof Root
	Caption: typeof Caption
	Head: typeof Head
	Body: typeof Body
	Row: typeof Row
	Header: typeof Header
	Cell: typeof Cell
} = { Root, Caption, Head, Body, Row, Header, Cell }

export { Table }
