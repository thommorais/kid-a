import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<'dl'> = part('dl', 'description-list')
const Term: Styled<'dt'> = part('dt', 'description-list-term')
const Details: Styled<'dd'> = part('dd', 'description-list-details')

const DescriptionList: {
	Root: typeof Root
	Term: typeof Term
	Details: typeof Details
} = { Root, Term, Details }

export { DescriptionList }
