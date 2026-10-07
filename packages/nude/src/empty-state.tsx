import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<'div'> = part('div', 'empty-state')
const Icon: Styled<'span'> = part('span', 'empty-state-icon', { 'aria-hidden': true })
const Title: Styled<'h3'> = part('h3', 'empty-state-title')
const Description: Styled<'p'> = part('p', 'empty-state-description')
const Actions: Styled<'div'> = part('div', 'empty-state-actions')

const EmptyState: {
	Root: typeof Root
	Icon: typeof Icon
	Title: typeof Title
	Description: typeof Description
	Actions: typeof Actions
} = { Root, Icon, Title, Description, Actions }

export { EmptyState }
