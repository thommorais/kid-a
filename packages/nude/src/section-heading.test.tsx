import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SectionHeading } from './section-heading'

describe('SectionHeading', () => {
	it('titles the section with a level 2 heading unless told otherwise', () => {
		render(
			<>
				<SectionHeading.Root>
					<SectionHeading.Title>First times</SectionHeading.Title>
				</SectionHeading.Root>
				<SectionHeading.Root>
					<SectionHeading.Title level={3}>Shortcuts</SectionHeading.Title>
				</SectionHeading.Root>
			</>,
		)

		expect(screen.getByRole('heading', { name: 'First times', level: 2 })).toBeDefined()
		expect(screen.getByRole('heading', { name: 'Shortcuts', level: 3 })).toBeDefined()
	})

	it('keeps the rule out of the accessibility tree', () => {
		render(
			<SectionHeading.Root>
				<SectionHeading.Title>First times</SectionHeading.Title>
				<SectionHeading.Rule data-testid='rule' />
			</SectionHeading.Root>,
		)

		expect(screen.getByTestId('rule').getAttribute('role')).toBe('none')
		expect(screen.queryByRole('separator')).toBeNull()
	})

	it('holds an action beside the title', () => {
		render(
			<SectionHeading.Root>
				<SectionHeading.Title>First times</SectionHeading.Title>
				<SectionHeading.Action data-testid='action'>
					<a href='/first-times'>See all</a>
				</SectionHeading.Action>
			</SectionHeading.Root>,
		)

		expect(screen.getByTestId('action').dataset.slot).toBe('section-heading-action')
		expect(screen.getByRole('link', { name: 'See all' })).toBeDefined()
	})
})
