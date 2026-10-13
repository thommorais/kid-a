import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Card } from './card'

const renderIcons = () =>
	render(
		<>
			<Card.Icon data-testid='default' className='custom' />
			<Card.Icon data-testid='coral' tone='coral' />
			<Card.Icon data-testid='sky' tone='sky' />
		</>,
	)

const classes = (id: string) => screen.getByTestId(id).className

describe('Card.Icon', () => {
	it('keeps the caller class', () => {
		renderIcons()

		expect(screen.getByTestId('default').classList.contains('custom')).toBe(true)
	})

	it('paints each tone differently', () => {
		renderIcons()

		expect(new Set(['default', 'coral', 'sky'].map(id => classes(id).replace(' custom', ''))).size).toBe(3)
	})
})
