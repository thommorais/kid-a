import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Avatar } from './avatar'

describe('Avatar', () => {
	it('has a named group that holds several avatars', () => {
		render(
			<Avatar.Group aria-label='Guardians'>
				<Avatar.Root>
					<Avatar.Fallback>M</Avatar.Fallback>
				</Avatar.Root>
				<Avatar.Root>
					<Avatar.Fallback>R</Avatar.Fallback>
				</Avatar.Root>
			</Avatar.Group>,
		)
		const group = screen.getByRole('group', { name: 'Guardians' })

		expect(group.dataset.slot).toBe('avatar-group')
		expect(group.querySelectorAll('[data-slot="avatar"]')).toHaveLength(2)
	})
})
