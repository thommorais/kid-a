import type { ComponentPropsWithRef } from 'react'
import { part } from './lib/part'

const Root = part('nav', 'pagination', { 'aria-label': 'Pagination' })
const List = part('div', 'pagination-list')
const Previous = part('a', 'pagination-previous', { children: 'Previous' })
const Next = part('a', 'pagination-next', { children: 'Next' })
const Page = part('a', 'pagination-page')

const Gap = (props: ComponentPropsWithRef<'span'>) => (
	<span data-slot='pagination-gap' aria-hidden {...props}>
		&hellip;
	</span>
)

const Pagination = { Root, Previous, List, Page, Gap, Next }

export { Pagination }
