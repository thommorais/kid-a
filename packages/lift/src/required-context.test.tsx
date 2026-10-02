import { render, renderHook, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { createRequiredContext } from './required-context'

const [NameContext, useName] = createRequiredContext<string>('Name.Root')

describe('createRequiredContext', () => {
	it('reads the value inside its provider', () => {
		const Reader = () => <p>{useName()}</p>
		render(
			<NameContext value='kid-a'>
				<Reader />
			</NameContext>,
		)

		expect(screen.getByText('kid-a')).toBeTruthy()
	})

	it('throws an error naming the owner outside its provider', () => {
		vi.spyOn(console, 'error').mockImplementation(() => undefined)

		expect(() => renderHook(() => useName())).toThrow('Must be rendered inside Name.Root')
	})
})
