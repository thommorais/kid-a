import { part } from './lib/part'
import type { Styled } from './styled'

const Layout: Styled<'div'> = part('div', 'sidebar-layout')
const Content: Styled<'main'> = part('main', 'sidebar-content')
const Root: Styled<'aside'> = part('aside', 'sidebar')
const Header: Styled<'div'> = part('div', 'sidebar-header')
const Body: Styled<'nav'> = part('nav', 'sidebar-body')
const Section: Styled<'div'> = part('div', 'sidebar-section')
const Heading: Styled<'h3'> = part('h3', 'sidebar-heading')
const Item: Styled<'a'> = part('a', 'sidebar-item')
const Footer: Styled<'div'> = part('div', 'sidebar-footer')

const Sidebar: {
	Layout: typeof Layout
	Root: typeof Root
	Header: typeof Header
	Body: typeof Body
	Section: typeof Section
	Heading: typeof Heading
	Item: typeof Item
	Footer: typeof Footer
	Content: typeof Content
} = { Layout, Root, Header, Body, Section, Heading, Item, Footer, Content }

export { Sidebar }
