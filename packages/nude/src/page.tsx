import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<'div'> = part('div', 'page')
const Content: Styled<'main'> = part('main', 'page-content')
const Footer: Styled<'div'> = part('div', 'page-footer')

const Page: {
	Root: typeof Root
	Content: typeof Content
	Footer: typeof Footer
} = { Root, Content, Footer }

export { Page }
