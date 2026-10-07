import { Corner, Root, Scrollbar, Viewport } from './scroll-area-parts'

const ScrollArea: {
	Root: typeof Root
	Viewport: typeof Viewport
	Scrollbar: typeof Scrollbar
	Corner: typeof Corner
} = { Root, Viewport, Scrollbar, Corner }

export { ScrollArea }
