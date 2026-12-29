import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { expect, it } from 'vitest'
import { Divider } from './divider'

it('defaults to a decorative horizontal divider', () => {
	render(<Divider data-testid='line' />)
	const line = screen.getByTestId('line')
	expect(line.dataset.orientation).toBe('horizontal')
	expect(line.getAttribute('role')).toBe('none')
	expect(line.hasAttribute('aria-orientation')).toBe(false)
})

it('exposes a semantic vertical separator on the supplied child', () => {
	const ref = createRef<HTMLDivElement>()
	render(
		<Divider ref={ref} asChild decorative={false} orientation='vertical'>
			<hr />
		</Divider>,
	)
	const line = screen.getByRole('separator')
	expect(line.tagName).toBe('HR')
	expect(ref.current).toBe(line)
	expect(line.dataset.slot).toBe('divider')
	expect(line.getAttribute('aria-orientation')).toBe('vertical')
})
