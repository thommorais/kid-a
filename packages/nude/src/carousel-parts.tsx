'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import useEmblaCarousel, { type UseEmblaCarouselType } from 'embla-carousel-react'
import { useEffect, useState, type ComponentPropsWithRef, type KeyboardEvent, type ReactNode, type JSX } from 'react'
import type { IconButtonProps } from './icon-button'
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
	previous: () => void
	next: () => void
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
const Root = ({
	opts,
	plugins,
	orientation = 'horizontal',
	children,
	onKeyDownCapture,
	...props
}: RootProps): JSX.Element => {
	const [viewport, api] = useEmblaCarousel({ ...opts, axis: orientation === 'horizontal' ? 'x' : 'y' }, plugins)
	const [canPrevious, setCanPrevious] = useState(false)
	const [canNext, setCanNext] = useState(false)

	useEffect(() => {
		if (!api) return
		const update = () => {
			setCanPrevious(api.canScrollPrev())
			setCanNext(api.canScrollNext())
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
	const [back, forward] = orientation === 'horizontal' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown']

	return (
		<CarouselContext value={{ viewport, orientation, canPrevious, canNext, previous, next }}>
			<div
				data-slot='carousel'
				data-orientation={orientation}
				role='region'
				aria-roledescription='carousel'
				{...props}
				onKeyDownCapture={(event: KeyboardEvent<HTMLDivElement>) => {
					onKeyDownCapture?.(event)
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

export { Root, Content, Item, Previous, Next, useCarousel }
export type { RootProps }
