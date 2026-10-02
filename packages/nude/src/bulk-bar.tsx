import { part } from './lib/part'

/** Render it while something is selected. */
const Root = part('div', 'bulk-bar', { role: 'toolbar' })
const Count = part('p', 'bulk-bar-count', { 'aria-live': 'polite' })
const Actions = part('div', 'bulk-bar-actions')

const BulkBar = { Root, Count, Actions }

export { BulkBar }
