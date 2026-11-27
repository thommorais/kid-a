import { part } from './part.jsx'

const Root = part('div', 'empty-state')
const Icon = part('span', 'empty-state-icon', { 'aria-hidden': 'true' })
const Title = part('h3', 'empty-state-title')
const Description = part('p', 'empty-state-description')
const Actions = part('div', 'empty-state-actions')

const EmptyState: {
	Root: typeof Root
	Icon: typeof Icon
	Title: typeof Title
	Description: typeof Description
	Actions: typeof Actions
} = { Root, Icon, Title, Description, Actions }

export { EmptyState }
