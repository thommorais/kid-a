import { part } from './lib/part'

const Root = part('header', 'page-header')
const Title = part('h1', 'page-header-title')
const Actions = part('div', 'page-header-actions')

const PageHeader = { Root, Title, Actions }

export { PageHeader }
