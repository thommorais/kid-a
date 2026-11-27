import { part } from './part.jsx'

const Root = part('div', 'alert', { role: 'alert' })
const Icon = part('span', 'alert-icon', { 'aria-hidden': 'true' })
const Body = part('div', 'alert-body')
const Title = part('p', 'alert-title')
const Description = part('p', 'alert-description')
const Actions = part('div', 'alert-actions')

const Alert: {
	Root: typeof Root
	Icon: typeof Icon
	Body: typeof Body
	Title: typeof Title
	Description: typeof Description
	Actions: typeof Actions
} = { Root, Icon, Body, Title, Description, Actions }

export { Alert }
