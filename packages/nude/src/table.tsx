import { part } from './lib/part'

const Root = part('table', 'table')
const Caption = part('caption', 'table-caption')
const Head = part('thead', 'table-head')
const Body = part('tbody', 'table-body')
const Row = part('tr', 'table-row')
const Header = part('th', 'table-header')
const Cell = part('td', 'table-cell')

const Table = { Root, Caption, Head, Body, Row, Header, Cell }

export { Table }
