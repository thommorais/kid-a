import { part } from './part.jsx'

const Root = part('table', 'table')
const Caption = part('caption', 'table-caption')
const Head = part('thead', 'table-head')
const Body = part('tbody', 'table-body')
const Row = part('tr', 'table-row')
const Header = part('th', 'table-header')
const Cell = part('td', 'table-cell')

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
