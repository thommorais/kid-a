import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ListRow } from './list-row'

describe('ListRow', () => {
	it('has a button root that does not submit forms and runs onClick', () => {
		const onClick = vi.fn()
		render(
			<ListRow.Button onClick={onClick}>
				<ListRow.Title>Printed album</ListRow.Title>
			</ListRow.Button>,
		)
		const row = screen.getByRole('button', { name: 'Printed album' })

		fireEvent.click(row)

		expect(row.getAttribute('type')).toBe('button')
		expect(row.dataset.slot).toBe('list-row')
		expect(onClick).toHaveBeenCalledTimes(1)
	})

	it('has a link root', () => {
		render(
			<ListRow.Link href='/album'>
				<ListRow.Title>Printed album</ListRow.Title>
			</ListRow.Link>,
		)
		const row = screen.getByRole('link', { name: 'Printed album' })

		expect(row.getAttribute('href')).toBe('/album')
		expect(row.dataset.slot).toBe('list-row')
	})

	it('has a static root that is not pressable, for rows that hold their own control', () => {
		render(
			<ListRow.Root data-testid='row'>
				<ListRow.Trailing>
					<button type='button'>Remove</button>
				</ListRow.Trailing>
			</ListRow.Root>,
		)
		const row = screen.getByTestId('row')

		expect(row.tagName).toBe('DIV')
		expect(row.dataset.slot).toBe('list-row')
		expect(screen.getAllByRole('button')).toHaveLength(1)
	})

	it('builds its parts from phrasing elements so they are valid inside a button', () => {
		render(
			<ListRow.Button>
				<ListRow.Leading data-testid='leading' />
				<ListRow.Content data-testid='content'>
					<ListRow.Title data-testid='title'>Printed album</ListRow.Title>
					<ListRow.Subtitle data-testid='subtitle'>Hard cover</ListRow.Subtitle>
				</ListRow.Content>
				<ListRow.Trailing data-testid='trailing' />
			</ListRow.Button>,
		)

		const slots = ['leading', 'content', 'title', 'subtitle', 'trailing'].map(id => {
			const element = screen.getByTestId(id)
			return [element.tagName, element.dataset.slot]
		})

		expect(slots).toEqual([
			['SPAN', 'list-row-leading'],
			['SPAN', 'list-row-content'],
			['SPAN', 'list-row-title'],
			['SPAN', 'list-row-subtitle'],
			['SPAN', 'list-row-trailing'],
		])
	})
})
