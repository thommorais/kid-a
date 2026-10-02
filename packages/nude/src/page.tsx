import { part } from './lib/part'

const Root = part('div', 'page')
const Content = part('main', 'page-content')
const Footer = part('div', 'page-footer')

const Page = { Root, Content, Footer }

export { Page }
