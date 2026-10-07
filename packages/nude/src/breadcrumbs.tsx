import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<'nav'> = part('nav', 'breadcrumbs', { 'aria-label': 'Breadcrumb' })
const List: Styled<'ol'> = part('ol', 'breadcrumbs-list')
const Item: Styled<'li'> = part('li', 'breadcrumbs-item')
const Link: Styled<'a'> = part('a', 'breadcrumbs-link')
const Page: Styled<'span'> = part('span', 'breadcrumbs-page', { 'aria-current': 'page' })
const Separator: Styled<'li'> = part('li', 'breadcrumbs-separator', { role: 'presentation', 'aria-hidden': true })

const Breadcrumbs: {
	Root: typeof Root
	List: typeof List
	Item: typeof Item
	Link: typeof Link
	Page: typeof Page
	Separator: typeof Separator
} = { Root, List, Item, Link, Page, Separator }

export { Breadcrumbs }
