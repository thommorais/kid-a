import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AspectRatio } from './aspect-ratio'

// happy-dom never fetches images and reports each one complete at once. A browser reports it incomplete until it loads.
beforeEach(() => {
	vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(false)
})

afterEach(() => {
	vi.restoreAllMocks()
})

const renderPhoto = () =>
	render(
		<AspectRatio.Root ratio='16/9' data-testid='root'>
			<AspectRatio.Placeholder data-testid='placeholder' />
			<img src='/photo.jpg' alt='Sunset' />
			<AspectRatio.Fallback data-testid='fallback'>No image</AspectRatio.Fallback>
		</AspectRatio.Root>,
	)

describe('AspectRatio', () => {
	it('keeps its box at the ratio it was given', () => {
		render(<AspectRatio.Root ratio={2} data-testid='root' />)
		const root = screen.getByTestId('root')

		expect(root.dataset.slot).toBe('aspect-ratio')
		expect(root.style.aspectRatio).toBe('2 / 1')
	})

	it('has no media state without an image or a video', () => {
		render(<AspectRatio.Root data-testid='root'>Text</AspectRatio.Root>)

		expect(screen.getByTestId('root').dataset.state).toBeUndefined()
	})

	it('shows the placeholder while the image loads', () => {
		renderPhoto()
		const root = screen.getByTestId('root')

		expect(root.dataset.state).toBe('loading')
		expect(root.getAttribute('aria-busy')).toBe('true')
		expect(screen.getByTestId('placeholder').dataset.slot).toBe('aspect-ratio-placeholder')
		expect(screen.queryByTestId('fallback')).toBeNull()
	})

	it('removes the placeholder when the image loads', () => {
		renderPhoto()
		act(() => {
			fireEvent.load(screen.getByRole('img'))
		})

		expect(screen.getByTestId('root').dataset.state).toBe('loaded')
		expect(screen.getByTestId('root').getAttribute('aria-busy')).toBeNull()
		expect(screen.queryByTestId('placeholder')).toBeNull()
	})

	it('shows the placeholder and the fallback when the image fails', () => {
		renderPhoto()
		act(() => {
			fireEvent.error(screen.getByRole('img'))
		})

		expect(screen.getByTestId('root').dataset.state).toBe('error')
		expect(screen.getByTestId('placeholder')).toBeTruthy()
		expect(screen.getByTestId('fallback').getAttribute('aria-hidden')).toBe('true')
	})

	it('throws when a part has no root', () => {
		expect(() => render(<AspectRatio.Fallback />)).toThrow(/AspectRatio.Root/)
	})
})
