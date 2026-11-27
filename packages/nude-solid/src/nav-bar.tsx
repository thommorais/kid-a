import { part } from './part.jsx'

const Root = part('nav', 'nav-bar')
const Item = part('a', 'nav-bar-item')

const NavBar: {
	Root: typeof Root
	Item: typeof Item
} = { Root, Item }

export { NavBar }
