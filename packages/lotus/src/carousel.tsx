import { Content, Dot, Dots, Item, Next, Previous, Root, useCarousel } from './carousel-parts'

const Carousel: {
	Root: typeof Root
	Content: typeof Content
	Item: typeof Item
	Previous: typeof Previous
	Next: typeof Next
	Dots: typeof Dots
	Dot: typeof Dot
} = { Root, Content, Item, Previous, Next, Dots, Dot }

export { Carousel, useCarousel }
export type { RootProps as CarouselProps } from './carousel-parts'
