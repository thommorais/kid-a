import { Content, Item, Next, Previous, Root, useCarousel } from './carousel-parts'

const Carousel: {
	Root: typeof Root
	Content: typeof Content
	Item: typeof Item
	Previous: typeof Previous
	Next: typeof Next
} = { Root, Content, Item, Previous, Next }

export { Carousel, useCarousel }
export type { RootProps as CarouselProps } from './carousel-parts'
