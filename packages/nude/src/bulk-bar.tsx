import { part } from './lib/part'
import type { Styled } from './styled'

/** Render it while something is selected. */
const Root: Styled<'div'> = part('div', 'bulk-bar', { role: 'toolbar' })
const Count: Styled<'p'> = part('p', 'bulk-bar-count', { 'aria-live': 'polite' })
const Actions: Styled<'div'> = part('div', 'bulk-bar-actions')

const BulkBar: {
	Root: typeof Root
	Count: typeof Count
	Actions: typeof Actions
} = { Root, Count, Actions }

export { BulkBar }
