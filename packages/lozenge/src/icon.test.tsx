import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Icon } from './icon'

const renderIcon = (ui: Parameters<typeof render>[0]) => {
	const svg = render(ui).container.querySelector('svg')
	if (!svg) throw new Error('Icon rendered no svg')
	return svg
}

describe('Icon', () => {
	it('references the sprite symbol of the given name', () => {
		const svg = renderIcon(<Icon name='trash' />)
		expect(svg.querySelector('use')).toHaveAttribute('href', '#trash')
	})

	it('is 16 by 16 by default', () => {
		const svg = renderIcon(<Icon name='trash' />)
		expect(svg).toHaveAttribute('width', '16')
		expect(svg).toHaveAttribute('height', '16')
	})

	it('applies the size to both dimensions', () => {
		const svg = renderIcon(<Icon name='trash' size='2em' />)
		expect(svg).toHaveAttribute('width', '2em')
		expect(svg).toHaveAttribute('height', '2em')
	})

	it('forwards svg props', () => {
		const svg = renderIcon(<Icon name='trash' className='text-red-500' data-testid='icon' />)
		expect(svg).toHaveClass('text-red-500')
		expect(svg).toHaveAttribute('data-testid', 'icon')
	})

	it('stays hidden from assistive tech even when asked otherwise', () => {
		const svg = renderIcon(<Icon name='trash' aria-hidden={false} />)
		expect(svg).toHaveAttribute('aria-hidden', 'true')
		expect(svg).toHaveAttribute('data-slot', 'icon')
	})
})
