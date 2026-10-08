import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CopyField, type ClipboardPort } from './copy-field'
import { fail, ok } from './lib/result'

const field = (clipboard: ClipboardPort, props: { onCopied?: () => void; onCopyFailed?: () => void } = {}) =>
	render(
		<CopyField.Root value='RMP-4K2Q-81' clipboard={clipboard} resetAfter={2000} {...props}>
			<CopyField.Frame data-testid='root'>
				<CopyField.Value data-testid='value' />
				<CopyField.Trigger>Copy</CopyField.Trigger>
				<CopyField.Copied>Copied</CopyField.Copied>
				<CopyField.Failed>Could not copy</CopyField.Failed>
			</CopyField.Frame>
		</CopyField.Root>,
	)

const press = async () => {
	await act(async () => {
		fireEvent.click(screen.getByRole('button', { name: 'Copy' }))
	})
}

afterEach(() => {
	vi.useRealTimers()
})

describe('CopyField', () => {
	it('shows the value and starts idle', () => {
		field(async () => ok(true))

		expect(screen.getByTestId('value').textContent).toBe('RMP-4K2Q-81')
		expect(screen.getByTestId('root').dataset.state).toBe('idle')
		expect(screen.queryByText('Copied')).toBeNull()
	})

	it('writes the value to the clipboard and announces it', async () => {
		const clipboard = vi.fn<ClipboardPort>(async () => ok(true))
		const onCopied = vi.fn()
		field(clipboard, { onCopied })

		await press()

		expect(clipboard).toHaveBeenCalledWith('RMP-4K2Q-81')
		expect(onCopied).toHaveBeenCalledTimes(1)
		expect(screen.getByTestId('root').dataset.state).toBe('copied')
		expect(screen.getByRole('button', { name: 'Copy' }).dataset.state).toBe('copied')
		expect(screen.getByText('Copied').tagName).toBe('OUTPUT')
	})

	it('goes back to idle after the reset delay', async () => {
		vi.useFakeTimers()
		field(async () => ok(true))

		await press()
		act(() => {
			vi.advanceTimersByTime(2000)
		})

		expect(screen.getByTestId('root').dataset.state).toBe('idle')
		expect(screen.queryByText('Copied')).toBeNull()
	})

	it('reports a failed copy instead of claiming success', async () => {
		const onCopied = vi.fn()
		const onCopyFailed = vi.fn()
		field(async () => fail('rejected'), { onCopied, onCopyFailed })

		await press()

		expect(screen.getByTestId('root').dataset.state).toBe('failed')
		expect(screen.getByText('Could not copy').tagName).toBe('OUTPUT')
		expect(onCopyFailed).toHaveBeenCalledWith('rejected')
		expect(onCopied).not.toHaveBeenCalled()
	})

	it('takes its state and actions from any provider', () => {
		const copy = vi.fn(async () => undefined)
		render(
			<CopyField.Provider state={{ value: 'rumpus.app/m/4k2q81', status: 'copied' }} actions={{ copy }}>
				<CopyField.Value data-testid='value' />
				<CopyField.Trigger>Copy</CopyField.Trigger>
				<CopyField.Copied>Copied</CopyField.Copied>
			</CopyField.Provider>,
		)

		fireEvent.click(screen.getByRole('button', { name: 'Copy' }))

		expect(screen.getByTestId('value').textContent).toBe('rumpus.app/m/4k2q81')
		expect(screen.getByText('Copied')).toBeDefined()
		expect(copy).toHaveBeenCalledTimes(1)
	})

	it('rejects a trigger outside a root', () => {
		const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined)

		expect(() => render(<CopyField.Trigger />)).toThrow('CopyField.Root')

		spy.mockRestore()
	})
})
