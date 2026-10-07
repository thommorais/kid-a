import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<'nav'> = part('nav', 'nav-bar')
const Item: Styled<'a'> = part('a', 'nav-bar-item')

const NavBar: {
	Root: typeof Root
	Item: typeof Item
} = { Root, Item }

export { NavBar }
