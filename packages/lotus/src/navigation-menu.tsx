import { Content, Item, Link, List, Root, Trigger } from './navigation-menu-parts'

const NavigationMenu: {
	Root: typeof Root
	List: typeof List
	Item: typeof Item
	Trigger: typeof Trigger
	Content: typeof Content
	Link: typeof Link
} = { Root, List, Item, Trigger, Content, Link }

export { NavigationMenu }
