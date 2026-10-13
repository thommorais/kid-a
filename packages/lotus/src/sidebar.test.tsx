import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Sidebar } from './sidebar'

const renderRail = () =>
	render(
		<Sidebar.Rail aria-label='App' className='custom'>
			<Sidebar.Body aria-label='Main'>
				<Sidebar.RailItem href='#home' aria-label='Home' aria-current='page' className='custom' />
				<Sidebar.RailItem href='#chat' aria-label='Chat' />
			</Sidebar.Body>
			<Sidebar.Footer>
				<Sidebar.RailItem href='#settings' aria-label='Settings' />
			</Sidebar.Footer>
		</Sidebar.Rail>,
	)

describe('Sidebar.Rail', () => {
	it('is a landmark that keeps the caller class', () => {
		renderRail()

		expect(screen.getByRole('complementary', { name: 'App' }).classList.contains('custom')).toBe(true)
	})

	it('names each icon link and marks the current page', () => {
		renderRail()

		const links = screen.getAllByRole('link')

		expect(links.map(link => [link.getAttribute('aria-label'), link.getAttribute('aria-current')])).toEqual([
			['Home', 'page'],
			['Chat', null],
			['Settings', null],
		])
		expect(links[0]?.classList.contains('custom')).toBe(true)
	})

	it('keeps the main links inside the navigation', () => {
		renderRail()

		expect(screen.getByRole('navigation', { name: 'Main' }).querySelectorAll('a')).toHaveLength(2)
	})
})
