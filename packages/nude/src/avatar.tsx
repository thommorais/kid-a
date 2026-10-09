import { Fallback, Group, Image, Root } from './avatar-parts'

const Avatar: {
	Root: typeof Root
	Image: typeof Image
	Fallback: typeof Fallback
	Group: typeof Group
} = { Root, Image, Fallback, Group }

export { Avatar }
