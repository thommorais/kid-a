import { part } from './lib/part'

const Root = part('dl', 'description-list')
const Term = part('dt', 'description-list-term')
const Details = part('dd', 'description-list-details')

const DescriptionList = { Root, Term, Details }

export { DescriptionList }
