import { part } from './part.jsx'

const Root = part('div', 'page')
const Content = part('main', 'page-content')
const Footer = part('div', 'page-footer')

const Page: {
	Root: typeof Root
	Content: typeof Content
	Footer: typeof Footer
} = { Root, Content, Footer }

export { Page }
