import { part } from './part.jsx'

const Root = part('div', 'bulk-bar', { role: 'toolbar' })
const Count = part('p', 'bulk-bar-count', { 'aria-live': 'polite' })
const Actions = part('div', 'bulk-bar-actions')

const BulkBar: {
	Root: typeof Root
	Count: typeof Count
	Actions: typeof Actions
} = { Root, Count, Actions }

export { BulkBar }
