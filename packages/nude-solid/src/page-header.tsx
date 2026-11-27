import { part } from './part.jsx'

const Root = part('header', 'page-header')
const Title = part('h1', 'page-header-title')
const Actions = part('div', 'page-header-actions')

const PageHeader: {
	Root: typeof Root
	Title: typeof Title
	Actions: typeof Actions
} = { Root, Title, Actions }

export { PageHeader }
