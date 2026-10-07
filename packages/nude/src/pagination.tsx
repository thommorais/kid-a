import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<'nav'> = part('nav', 'pagination', { 'aria-label': 'Pagination' })
const List: Styled<'div'> = part('div', 'pagination-list')
const Previous: Styled<'a'> = part('a', 'pagination-previous', { children: 'Previous' })
const Next: Styled<'a'> = part('a', 'pagination-next', { children: 'Next' })
const Page: Styled<'a'> = part('a', 'pagination-page')

const Gap: Styled<'span'> = props => (
	<span data-slot='pagination-gap' aria-hidden {...props}>
		&hellip;
	</span>
)

const Pagination: {
	Root: typeof Root
	Previous: typeof Previous
	List: typeof List
	Page: typeof Page
	Gap: typeof Gap
	Next: typeof Next
} = { Root, Previous, List, Page, Gap, Next }

export { Pagination }
