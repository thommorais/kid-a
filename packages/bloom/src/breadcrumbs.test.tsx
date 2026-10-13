import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Breadcrumbs } from './breadcrumbs'

const renderDisplay = () =>
	render(
		<Breadcrumbs.Root>
			<Breadcrumbs.Display className='custom'>
				<Breadcrumbs.Item>
					<Breadcrumbs.Link href='#dashboard'>Dashboard</Breadcrumbs.Link>
				</Breadcrumbs.Item>
				<Breadcrumbs.Slash data-testid='slash' />
				<Breadcrumbs.Item>
					<Breadcrumbs.Page>Health</Breadcrumbs.Page>
				</Breadcrumbs.Item>
			</Breadcrumbs.Display>
		</Breadcrumbs.Root>,
	)

describe('Breadcrumbs.Display', () => {
	it('is a breadcrumb list that keeps the caller class', () => {
		renderDisplay()

		const list = screen.getByRole('navigation', { name: 'Breadcrumb' }).querySelector('ol')

		expect(list?.classList.contains('custom')).toBe(true)
	})

	it('marks the current page and links the rest', () => {
		renderDisplay()

		expect(screen.getByText('Health').getAttribute('aria-current')).toBe('page')
		expect(screen.getByRole('link', { name: 'Dashboard' }).getAttribute('href')).toBe('#dashboard')
	})

	it('hides the slash from assistive tech', () => {
		renderDisplay()

		expect(screen.getByTestId('slash').textContent).toBe('/')
		expect(screen.getByTestId('slash').getAttribute('aria-hidden')).toBe('true')
	})
})
