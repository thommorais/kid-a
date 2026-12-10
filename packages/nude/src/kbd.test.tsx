import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Kbd } from './kbd'

const onApple = (apple: boolean) => vi.spyOn(navigator, 'platform', 'get').mockReturnValue(apple ? 'MacIntel' : 'Win32')

beforeEach(() => {
	onApple(true)
})

afterEach(() => {
	vi.restoreAllMocks()
})

describe('Kbd', () => {
	it('renders its children as they are', () => {
		render(<Kbd.Root>Esc</Kbd.Root>)
		const key = screen.getByText('Esc')

		expect(key.tagName).toBe('KBD')
		expect(key.dataset.slot).toBe('kbd')
	})

	it('writes a chord with symbols and gives screen readers the spoken names', () => {
		const { container } = render(<Kbd.Root keys='mod+shift+k' />)
		const key = container.querySelector('kbd') as HTMLElement

		expect(screen.getByText('⇧⌘K').getAttribute('aria-hidden')).toBe('true')
		expect(screen.getByText('Shift Command K').style.position).toBe('absolute')
		expect(key.textContent).toBe('⇧⌘KShift Command K')
	})

	it('writes a chord with names joined by plus signs off Apple platforms', () => {
		onApple(false)
		render(<Kbd.Root keys='mod+k' />)

		expect(screen.getByText('Ctrl+K')).toBeTruthy()
		expect(screen.getByText('Control K')).toBeTruthy()
	})

	it('skips the spoken copy when it says the same as the label', () => {
		const { container } = render(<Kbd.Root keys='k' />)

		expect(container.querySelector('kbd')?.textContent).toBe('K')
		expect(container.querySelector('[aria-hidden]')).toBeNull()
	})

	it('marks itself pressed while its keys are held, when it listens', () => {
		render(<Kbd.Root keys='mod+k' listen data-testid='key' />)
		const key = screen.getByTestId('key')

		act(() => {
			fireEvent.keyDown(window, { key: 'Meta', code: 'MetaLeft' })
			fireEvent.keyDown(window, { key: 'k', code: 'KeyK' })
		})
		expect(key.dataset.pressed).toBe('')

		act(() => {
			fireEvent.keyUp(window, { key: 'k', code: 'KeyK' })
		})
		expect(key.dataset.pressed).toBeUndefined()
	})

	it('ignores held keys when it does not listen', () => {
		render(<Kbd.Root keys='k' data-testid='key' />)

		act(() => {
			fireEvent.keyDown(window, { key: 'k', code: 'KeyK' })
		})

		expect(screen.getByTestId('key').dataset.pressed).toBeUndefined()
		act(() => {
			fireEvent.keyUp(window, { key: 'k', code: 'KeyK' })
		})
	})

	it('releases every key when the window loses focus', () => {
		render(<Kbd.Root keys='k' listen data-testid='key' />)

		act(() => {
			fireEvent.keyDown(window, { key: 'k', code: 'KeyK' })
		})
		act(() => {
			fireEvent.blur(window)
		})

		expect(screen.getByTestId('key').dataset.pressed).toBeUndefined()
	})
})

describe('Kbd.Group', () => {
	it('renders one key per part of a sequence, with a separator between chords', () => {
		const { container } = render(<Kbd.Group keys='mod+k g' separator='then' />)
		const group = container.querySelector('[data-slot="kbd-group"]') as HTMLElement
		const keys = group.querySelectorAll('[data-slot="kbd"]')

		expect(keys).toHaveLength(3)
		expect(screen.getByText('then').dataset.slot).toBe('kbd-separator')
	})

	it('passes listen down to the keys inside it', () => {
		render(
			<Kbd.Group listen>
				<Kbd.Root keys='k' data-testid='key' />
			</Kbd.Group>,
		)

		act(() => {
			fireEvent.keyDown(window, { key: 'k', code: 'KeyK' })
		})
		expect(screen.getByTestId('key').dataset.pressed).toBe('')
		act(() => {
			fireEvent.keyUp(window, { key: 'k', code: 'KeyK' })
		})
	})
})
