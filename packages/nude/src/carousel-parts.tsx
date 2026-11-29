'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import useEmblaCarousel, { type UseEmblaCarouselType } from 'embla-carousel-react'
import { useEffect, useState, type ComponentPropsWithRef, type KeyboardEvent, type ReactNode, type JSX } from 'react'
import type { IconButtonProps } from './icon-button'
import { part } from './lib/part'
import { StepButton } from './step-button'
import type { Styled } from './styled'

type Orientation = 'horizontal' | 'vertical'
type Options = Parameters<typeof useEmblaCarousel>[0]
type Plugins = Parameters<typeof useEmblaCarousel>[1]

type CarouselContextValue = {
	viewport: UseEmblaCarouselType[0]
	orientation: Orientation
	canPrevious: boolean
	canNext: boolean
	selected: number
	count: number
	previous: () => void
	next: () => void
	goTo: (index: number) => void
}

const [CarouselContext, useCarouselContext] = createRequiredContext<CarouselContextValue>('Carousel.Root')
const useCarousel: () => CarouselContextValue = useCarouselContext

type RootProps = Omit<ComponentPropsWithRef<'div'>, 'children'> & {
	/** Embla options such as `loop` and `align`. */
	opts?: Options
	plugins?: Plugins
	orientation?: Orientation
	children?: ReactNode
}

/** Slides with Embla. Arrow keys move between slides. */
const Root = ({ opts, plugins, orientation = 'horizontal', children, onKeyDown, ...props }: RootProps): JSX.Element => {
	const [viewport, api] = useEmblaCarousel({ ...opts, axis: orientation === 'horizontal' ? 'x' : 'y' }, plugins)
	const [canPrevious, setCanPrevious] = useState(false)
	const [canNext, setCanNext] = useState(false)
	const [selected, setSelected] = useState(0)
	const [count, setCount] = useState(0)

	useEffect(() => {
		if (!api) return
		const update = () => {
			setCanPrevious(api.canScrollPrev())
			setCanNext(api.canScrollNext())
			setSelected(api.selectedScrollSnap())
			setCount(api.scrollSnapList().length)
		}
		update()
		api.on('select', update)
		api.on('reInit', update)
		return () => {
			api.off('select', update)
			api.off('reInit', update)
		}
	}, [api])

	const previous = () => api?.scrollPrev()
	const next = () => api?.scrollNext()
	const goTo = (index: number) => api?.scrollTo(index)
	const [back, forward] = orientation === 'horizontal' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown']

	return (
		<CarouselContext value={{ viewport, orientation, canPrevious, canNext, selected, count, previous, next, goTo }}>
			<div
				data-slot='carousel'
				data-orientation={orientation}
				role='region'
				aria-roledescription='carousel'
				{...props}
				onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
					onKeyDown?.(event)
					const target = event.target
					if (
						event.defaultPrevented ||
						(target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select')))
					)
						return
					if (event.key === back) (event.preventDefault(), previous())
					if (event.key === forward) (event.preventDefault(), next())
				}}
			>
				{children}
			</div>
		</CarouselContext>
	)
}

type ContentProps = ComponentPropsWithRef<'div'> & {
	classNames?: { viewport?: string }
}

/** The track of slides, inside the viewport Embla scrolls. Embla needs the viewport to clip and the track to be a flex row or column. */
const Content = ({ classNames, ...props }: ContentProps): JSX.Element => {
	const { viewport } = useCarousel()

	return (
		<div ref={viewport} data-slot='carousel-viewport' className={classNames?.viewport}>
			<div data-slot='carousel-content' {...props} />
		</div>
	)
}

const Item: Styled<'div'> = props => (
	<div data-slot='carousel-item' role='group' aria-roledescription='slide' {...props} />
)

const Previous = (props: IconButtonProps): JSX.Element => {
	const { canPrevious, previous } = useCarousel()

	return (
		<StepButton
			data-slot='carousel-previous'
			aria-label='Previous slide'
			disabled={!canPrevious}
			{...props}
			onStep={previous}
		/>
	)
}

const Next = (props: IconButtonProps): JSX.Element => {
	const { canNext, next } = useCarousel()

	return <StepButton data-slot='carousel-next' aria-label='Next slide' disabled={!canNext} {...props} onStep={next} />
}

const Dots: Styled<'div'> = part('div', 'carousel-dots', { role: 'group' })

type DotProps = ComponentPropsWithRef<'button'> & { index: number }

const Dot = ({ index, onClick, ...props }: DotProps): JSX.Element => {
	const { selected, goTo } = useCarousel()

	return (
		<button
			data-slot='carousel-dot'
			data-state={index === selected ? 'active' : 'inactive'}
			type='button'
			aria-label={`Go to slide ${index + 1}`}
			aria-current={index === selected ? 'true' : undefined}
			{...props}
			onClick={event => {
				onClick?.(event)
				if (!event.defaultPrevented) goTo(index)
			}}
		/>
	)
}

export { Root, Content, Item, Previous, Next, Dots, Dot, useCarousel }
export type { RootProps }
