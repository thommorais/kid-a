import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Tile } from './tile'

describe('Tile', () => {
	it('has a button root that does not submit forms and runs onClick', () => {
		const onClick = vi.fn()
		render(
			<Tile.Button onClick={onClick}>
				<Tile.Title>Add</Tile.Title>
			</Tile.Button>,
		)
		const tile = screen.getByRole('button', { name: 'Add' })

		fireEvent.click(tile)

		expect(tile.getAttribute('type')).toBe('button')
		expect(tile.dataset.slot).toBe('tile')
		expect(onClick).toHaveBeenCalledTimes(1)
	})

	it('has a link root', () => {
		render(
			<Tile.Link href='/export'>
				<Tile.Title>Export history</Tile.Title>
			</Tile.Link>,
		)

		expect(screen.getByRole('link', { name: 'Export history' }).getAttribute('href')).toBe('/export')
	})

	it('has a static root that is not pressable', () => {
		render(<Tile.Root data-testid='tile' />)

		expect(screen.getByTestId('tile').tagName).toBe('DIV')
		expect(screen.queryByRole('button')).toBeNull()
	})

	it('hides the icon from assistive tech and keeps every part valid inside a button', () => {
		render(
			<Tile.Button>
				<Tile.Icon data-testid='icon' />
				<Tile.Title data-testid='title'>Record audio</Tile.Title>
				<Tile.Description data-testid='description'>Use the microphone now</Tile.Description>
			</Tile.Button>,
		)

		expect(screen.getByTestId('icon').getAttribute('aria-hidden')).toBe('true')
		expect(
			['icon', 'title', 'description'].map(id => [screen.getByTestId(id).tagName, screen.getByTestId(id).dataset.slot]),
		).toEqual([
			['SPAN', 'tile-icon'],
			['SPAN', 'tile-title'],
			['SPAN', 'tile-description'],
		])
	})
})
