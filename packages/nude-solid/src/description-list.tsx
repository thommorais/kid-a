import { part } from './part.jsx'

const Root = part('dl', 'description-list')
const Term = part('dt', 'description-list-term')
const Details = part('dd', 'description-list-details')

const DescriptionList: {
	Root: typeof Root
	Term: typeof Term
	Details: typeof Details
} = { Root, Term, Details }

export { DescriptionList }
