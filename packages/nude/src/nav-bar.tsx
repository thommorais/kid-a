import { part } from './lib/part'

const Root = part('nav', 'nav-bar')
const Item = part('a', 'nav-bar-item')

const NavBar = { Root, Item }

export { NavBar }
