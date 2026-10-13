import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { NavBar } from './nav-bar'

const renderNav = () =>
	render(
		<NavBar.Root aria-label='Main'>
			<NavBar.Item href='#home' aria-label='Home' aria-current='page' className='custom' />
			<NavBar.Item href='#chat' aria-label='Chat' />
		</NavBar.Root>,
	)

describe('NavBar', () => {
	it('is a named navigation of links', () => {
		renderNav()

		const links = screen.getByRole('navigation', { name: 'Main' }).querySelectorAll('a')

		expect(Array.from(links, link => link.getAttribute('href'))).toEqual(['#home', '#chat'])
	})

	it('marks the current page and keeps the caller class', () => {
		renderNav()

		expect(screen.getByRole('link', { name: 'Home' }).getAttribute('aria-current')).toBe('page')
		expect(screen.getByRole('link', { name: 'Home' }).classList.contains('custom')).toBe(true)
		expect(screen.getByRole('link', { name: 'Chat' }).getAttribute('aria-current')).toBeNull()
	})
})
