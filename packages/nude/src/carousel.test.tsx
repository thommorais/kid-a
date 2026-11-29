import { act, fireEvent, render, screen } from '@testing-library/react'
import useEmblaCarousel from 'embla-carousel-react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Carousel, useCarousel } from './carousel'

const embla = vi.hoisted(() => {
	const handlers: Record<string, () => void> = {}
	const api = {
		scrollPrev: vi.fn(),
		scrollNext: vi.fn(),
		canScrollPrev: vi.fn(() => false),
		canScrollNext: vi.fn(() => true),
		scrollTo: vi.fn(),
		scrollSnapList: vi.fn(() => [0, 0.5, 1]),
		selectedScrollSnap: vi.fn(() => 0),
		on: vi.fn((event: string, handler: () => void) => {
			handlers[event] = handler
		}),
		off: vi.fn(),
	}
	return { api, handlers }
})

vi.mock('embla-carousel-react', () => ({ default: vi.fn(() => [vi.fn(), embla.api]) }))

const renderCarousel = (props: React.ComponentProps<typeof Carousel.Root> = {}) =>
	render(
		<Carousel.Root aria-label='Reports' {...props}>
			<Carousel.Content>
				<Carousel.Item>One</Carousel.Item>
				<Carousel.Item>Two</Carousel.Item>
			</Carousel.Content>
			<Carousel.Previous />
			<Carousel.Next />
		</Carousel.Root>,
	)

const previous = () => screen.getByRole('button', { name: 'Previous slide' })
const next = () => screen.getByRole('button', { name: 'Next slide' })

describe('Carousel', () => {
	beforeEach(() => {
		vi.clearAllMocks()
		embla.api.canScrollPrev.mockReturnValue(false)
		embla.api.canScrollNext.mockReturnValue(true)
		embla.api.scrollSnapList.mockReturnValue([0, 0.5, 1])
		embla.api.selectedScrollSnap.mockReturnValue(0)
	})

	it('renders an accessible region of slides', () => {
		renderCarousel()

		expect(screen.getByRole('region', { name: 'Reports' }).getAttribute('aria-roledescription')).toBe('carousel')
		expect(screen.getAllByRole('group').map(slide => slide.getAttribute('aria-roledescription'))).toEqual([
			'slide',
			'slide',
		])
	})

	it('disables the buttons at the ends', () => {
		renderCarousel()

		expect(previous().hasAttribute('disabled')).toBe(true)
		expect(next().hasAttribute('disabled')).toBe(false)
	})

	it('scrolls from the buttons', () => {
		renderCarousel()

		fireEvent.click(next())

		expect(embla.api.scrollNext).toHaveBeenCalledTimes(1)
	})

	it('updates the buttons when the selected slide changes', () => {
		renderCarousel()
		embla.api.canScrollPrev.mockReturnValue(true)
		embla.api.canScrollNext.mockReturnValue(false)

		act(() => embla.handlers.select?.())

		expect(previous().hasAttribute('disabled')).toBe(false)
		expect(next().hasAttribute('disabled')).toBe(true)
	})

	it('moves with the arrow keys', () => {
		renderCarousel()
		const region = screen.getByRole('region')

		fireEvent.keyDown(region, { key: 'ArrowRight' })
		fireEvent.keyDown(region, { key: 'ArrowLeft' })

		expect(embla.api.scrollNext).toHaveBeenCalledTimes(1)
		expect(embla.api.scrollPrev).toHaveBeenCalledTimes(1)
	})

	it('leaves caret navigation to a text field in a slide', () => {
		render(
			<Carousel.Root>
				<Carousel.Item>
					<input />
				</Carousel.Item>
			</Carousel.Root>,
		)
		expect(fireEvent.keyDown(screen.getByRole('textbox'), { key: 'ArrowLeft' })).toBe(true)
		expect(embla.api.scrollPrev).not.toHaveBeenCalled()
	})

	it('uses the vertical axis and the up and down keys when vertical', () => {
		renderCarousel({ orientation: 'vertical' })
		const region = screen.getByRole('region')

		fireEvent.keyDown(region, { key: 'ArrowDown' })
		fireEvent.keyDown(region, { key: 'ArrowRight' })

		expect(embla.api.scrollNext).toHaveBeenCalledTimes(1)
		expect(vi.mocked(useEmblaCarousel).mock.calls[0]?.[0]).toMatchObject({ axis: 'y' })
	})

	it('stops listening when it unmounts', () => {
		const { unmount } = renderCarousel()

		unmount()

		expect(embla.api.off).toHaveBeenCalledWith('select', expect.any(Function))
	})

	const renderDots = () =>
		render(
			<Carousel.Root aria-label='Steps'>
				<Carousel.Content>
					<Carousel.Item>One</Carousel.Item>
				</Carousel.Content>
				<Carousel.Dots aria-label='Choose a step'>
					<Carousel.Dot index={0} className='dot' />
					<Carousel.Dot index={1} className='dot' />
					<Carousel.Dot index={2} className='dot' />
				</Carousel.Dots>
			</Carousel.Root>,
		)

	const dots = () => screen.getAllByRole('button', { name: /^Go to slide/ })

	it('has a dot part for each stop and marks the selected one', () => {
		renderDots()

		expect(screen.getByRole('group', { name: 'Choose a step' }).dataset.slot).toBe('carousel-dots')
		expect(dots().map(dot => dot.getAttribute('aria-label'))).toEqual([
			'Go to slide 1',
			'Go to slide 2',
			'Go to slide 3',
		])
		expect(dots().map(dot => dot.getAttribute('aria-current'))).toEqual(['true', null, null])
		expect(dots().map(dot => dot.dataset.state)).toEqual(['active', 'inactive', 'inactive'])
		expect(dots().every(dot => dot.className === 'dot' && dot.dataset.slot === 'carousel-dot')).toBe(true)
	})

	it('scrolls to the stop of the pressed dot', () => {
		renderDots()

		fireEvent.click(dots()[2] as HTMLElement)

		expect(embla.api.scrollTo).toHaveBeenCalledWith(2)
	})

	it('moves the mark when the selected slide changes', () => {
		renderDots()
		embla.api.selectedScrollSnap.mockReturnValue(1)

		act(() => embla.handlers.select?.())

		expect(dots().map(dot => dot.getAttribute('aria-current'))).toEqual([null, 'true', null])
	})

	it('exposes the selected stop and the count through the hook', () => {
		const Position = () => {
			const { selected, count } = useCarousel()
			return (
				<output>
					{selected + 1} of {count}
				</output>
			)
		}
		render(
			<Carousel.Root aria-label='Steps'>
				<Position />
			</Carousel.Root>,
		)

		expect(screen.getByRole('status').textContent).toBe('1 of 3')
	})

	it('lets a dot hold its own content and keeps its onClick', () => {
		const onClick = vi.fn()
		render(
			<Carousel.Root aria-label='Steps'>
				<Carousel.Dots>
					<Carousel.Dot index={1} aria-label='Second step' onClick={onClick}>
						2
					</Carousel.Dot>
				</Carousel.Dots>
			</Carousel.Root>,
		)
		const dot = screen.getByRole('button', { name: 'Second step' })

		fireEvent.click(dot)

		expect(dot.textContent).toBe('2')
		expect(onClick).toHaveBeenCalledTimes(1)
		expect(embla.api.scrollTo).toHaveBeenCalledWith(1)
	})
})
