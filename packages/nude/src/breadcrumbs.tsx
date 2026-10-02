import { part } from './lib/part'

const Root = part('nav', 'breadcrumbs', { 'aria-label': 'Breadcrumb' })
const List = part('ol', 'breadcrumbs-list')
const Item = part('li', 'breadcrumbs-item')
const Link = part('a', 'breadcrumbs-link')
const Page = part('span', 'breadcrumbs-page', { 'aria-current': 'page' })
const Separator = part('li', 'breadcrumbs-separator', { role: 'presentation', 'aria-hidden': true })

const Breadcrumbs = { Root, List, Item, Link, Page, Separator }

export { Breadcrumbs }
