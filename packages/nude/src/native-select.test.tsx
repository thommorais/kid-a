import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { NativeSelect } from './native-select'

describe('NativeSelect', () => {
	it('tags each element with its slot', () => {
		render(
			<NativeSelect.Root data-testid='root'>
				<NativeSelect.Control aria-label='Fruit' defaultValue='pear'>
					<NativeSelect.OptGroup label='Fruit' data-testid='group'>
						<NativeSelect.Option value='apple'>Apple</NativeSelect.Option>
						<NativeSelect.Option value='pear'>Pear</NativeSelect.Option>
					</NativeSelect.OptGroup>
				</NativeSelect.Control>
				<NativeSelect.Icon data-testid='icon'>v</NativeSelect.Icon>
			</NativeSelect.Root>,
		)
		const select = screen.getByRole('combobox', { name: 'Fruit' }) as HTMLSelectElement

		expect(screen.getByTestId('root').dataset.slot).toBe('native-select')
		expect(select.dataset.slot).toBe('native-select-control')
		expect(select.value).toBe('pear')
		expect(screen.getByTestId('group').dataset.slot).toBe('native-select-optgroup')
		expect(screen.getByRole('option', { name: 'Apple' }).dataset.slot).toBe('native-select-option')
		expect(screen.getByTestId('icon').getAttribute('aria-hidden')).toBe('true')
	})

	it('reports changes from the native select', () => {
		const onChange = vi.fn()
		render(
			<NativeSelect.Root>
				<NativeSelect.Control aria-label='Fruit' onChange={onChange}>
					<NativeSelect.Option value='apple'>Apple</NativeSelect.Option>
					<NativeSelect.Option value='pear'>Pear</NativeSelect.Option>
				</NativeSelect.Control>
			</NativeSelect.Root>,
		)
		fireEvent.change(screen.getByRole('combobox'), { target: { value: 'pear' } })

		expect(onChange).toHaveBeenCalledOnce()
	})
})
