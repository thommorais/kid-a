import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<'div'> = part('div', 'alert', { role: 'alert' })
const Icon: Styled<'span'> = part('span', 'alert-icon', { 'aria-hidden': true })
const Body: Styled<'div'> = part('div', 'alert-body')
const Title: Styled<'p'> = part('p', 'alert-title')
const Description: Styled<'p'> = part('p', 'alert-description')
const Actions: Styled<'div'> = part('div', 'alert-actions')

const Alert: {
	Root: typeof Root
	Icon: typeof Icon
	Body: typeof Body
	Title: typeof Title
	Description: typeof Description
	Actions: typeof Actions
} = { Root, Icon, Body, Title, Description, Actions }

export { Alert }
