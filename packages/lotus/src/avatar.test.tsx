import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Avatar } from './avatar'

const renderGroup = () =>
	render(
		<Avatar.Group aria-label='Guardians' className='custom'>
			<Avatar.Root>
				<Avatar.Fallback>M</Avatar.Fallback>
			</Avatar.Root>
			<Avatar.Root>
				<Avatar.Fallback>R</Avatar.Fallback>
			</Avatar.Root>
			<Avatar.Root>
				<Avatar.Fallback>+2</Avatar.Fallback>
			</Avatar.Root>
		</Avatar.Group>,
	)

describe('Avatar.Group', () => {
	it('is a named group', () => {
		renderGroup()

		expect(screen.getByRole('group', { name: 'Guardians' })).toBeTruthy()
	})

	it('holds every avatar it is given, in order', () => {
		renderGroup()

		const avatars = screen.getByRole('group', { name: 'Guardians' }).querySelectorAll('[data-slot="avatar"]')

		expect(Array.from(avatars, avatar => avatar.textContent)).toEqual(['M', 'R', '+2'])
	})

	it('keeps the caller class', () => {
		renderGroup()

		expect(screen.getByRole('group', { name: 'Guardians' }).classList.contains('custom')).toBe(true)
	})
})
