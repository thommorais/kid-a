import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<'header'> = part('header', 'page-header')
const Title: Styled<'h1'> = part('h1', 'page-header-title')
const Actions: Styled<'div'> = part('div', 'page-header-actions')

const PageHeader: {
	Root: typeof Root
	Title: typeof Title
	Actions: typeof Actions
} = { Root, Title, Actions }

export { PageHeader }
