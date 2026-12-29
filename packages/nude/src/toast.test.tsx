import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { StrictMode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Toast } from './toast'

const advance = (ms: number) =>
	act(() => {
		vi.advanceTimersByTime(ms)
	})

beforeEach(() => {
	vi.useFakeTimers()
})
afterEach(() => {
	cleanup()
	Toast.show.dismiss()
	vi.useRealTimers()
})

describe('Toast', () => {
	it('replays early messages in a polite live region and composes classes with the action', () => {
		const undo = vi.fn()
		Toast.show.success('Report saved', {
			description: () => 'Added to your list.',
			action: { label: 'Undo', onClick: undo },
			classNames: { toast: 'saved' },
		})
		render(
			<StrictMode>
				<Toast.Provider toastOptions={{ classNames: { toast: 'card', success: 'green', actionButton: 'action' } }} />
			</StrictMode>,
		)
		const region = screen.getByRole('region', { name: 'Notifications alt+T' })
		expect(region.getAttribute('aria-live')).toBe('polite')
		expect(within(region).getByText('Report saved')).toBeTruthy()
		expect(screen.getByText('Added to your list.')).toBeTruthy()
		expect([...screen.getByRole('listitem').classList]).toEqual(expect.arrayContaining(['card', 'green', 'saved']))
		const action = screen.getByRole('button', { name: 'Undo' })
		expect(action.classList.contains('action')).toBe(true)
		fireEvent.click(action)
		expect(undo).toHaveBeenCalledOnce()
		advance(200)
		expect(screen.queryByRole('listitem')).toBeNull()
		expect(Toast.show.getToasts()).toHaveLength(0)
	})
	it('honors preventDefault, cancel, and the dismissal callback', () => {
		const onDismiss = vi.fn()
		const cancel = vi.fn()
		Toast.show('Keep?', {
			onDismiss,
			action: { label: 'Stay', onClick: event => event.preventDefault() },
			cancel: { label: 'Cancel', onClick: cancel },
		})
		render(<Toast.Provider closeButton />)
		fireEvent.click(screen.getByText('Stay'))
		advance(250)
		fireEvent.click(screen.getByText('Cancel'))
		advance(250)
		expect(cancel).toHaveBeenCalledOnce()
		expect(onDismiss).not.toHaveBeenCalled()
		act(() => {
			Toast.show('Again', { onDismiss })
		})
		fireEvent.click(screen.getByRole('button', { name: 'Close toast' }))
		expect(onDismiss).toHaveBeenCalledOnce()
	})
	it('pauses on hover and document hide and expires once after the remaining time', () => {
		const onAutoClose = vi.fn()
		const onDismiss = vi.fn()
		Toast.show('Short', { onAutoClose, onDismiss })
		render(<Toast.Provider duration={1000} />)
		advance(600)
		const list = screen.getByRole('list')
		fireEvent.mouseEnter(list)
		advance(10000)
		const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
		fireEvent(document, new Event('visibilitychange'))
		fireEvent.mouseLeave(list)
		advance(10000)
		hidden.mockReturnValue(false)
		fireEvent(document, new Event('visibilitychange'))
		advance(399)
		expect(onAutoClose).not.toHaveBeenCalled()
		advance(1)
		expect(onAutoClose).toHaveBeenCalledOnce()
		expect(onDismiss).not.toHaveBeenCalled()
		advance(200)
		expect(screen.queryByText('Short')).toBeNull()
	})
	it('updates a loading toast in place and cancels a pending exit when its ID is reused', () => {
		const id = Toast.show.loading('Exporting', { id: 0 })
		render(<Toast.Provider />)
		const item = screen.getByRole('listitem')
		advance(60000)
		act(() => {
			Toast.show.success('Exported', { id })
		})
		expect(screen.getByRole('listitem')).toBe(item)
		expect(item.textContent).toBe('Exported')
		act(() => {
			Toast.show.dismiss(id)
		})
		advance(50)
		act(() => {
			Toast.show.custom(key => <strong>New {key}</strong>, { id })
		})
		advance(300)
		expect(screen.getByText('New 0')).toBeTruthy()
	})
	it('keeps provider IDs and stacks separate and hides excess items', () => {
		Toast.show('First')
		Toast.show.warning('Second')
		Toast.show.info('Corner', { position: 'bottom-right' })
		Toast.show.error('Private', { toasterId: 'other' })
		render(<Toast.Provider visibleToasts={1} icons={{ warning: <span>Warning</span> }} />)
		expect(screen.getByText('Warning')).toBeTruthy()
		expect(screen.queryByText('Private')).toBeNull()
		expect(screen.getByText('First').closest('li')?.hasAttribute('inert')).toBe(true)
		expect(screen.getByText('Second').closest('ol')?.dataset.xPosition).toBe('center')
		expect(screen.getByText('Corner').closest('ol')?.dataset.yPosition).toBe('bottom')
	})
	it('focuses the stack with Alt+T, pauses expiry, and restores focus on Escape', () => {
		Toast.show('Saved')
		render(
			<>
				<button type='button'>Launch</button>
				<Toast.Provider />
			</>,
		)
		const launch = screen.getByRole('button')
		launch.focus()
		fireEvent.keyDown(document, { code: 'KeyT', altKey: true })
		expect(document.activeElement).toBe(screen.getByRole('list'))
		advance(9000)
		expect(screen.getByText('Saved')).toBeTruthy()
		fireEvent.keyDown(document, { key: 'Escape', code: 'Escape' })
		expect(document.activeElement).toBe(launch)
		advance(4200)
		expect(screen.queryByText('Saved')).toBeNull()
	})
	it('swipes toward the configured edge and respects pinned toasts', () => {
		Toast.show('Pinned', { dismissible: false })
		Toast.show('Swipe')
		render(<Toast.Provider swipeDirections={['right']} />)
		for (const item of screen.getAllByRole('listitem')) {
			fireEvent.pointerDown(item, { button: 0, pointerId: 1, clientX: 0, clientY: 0 })
			fireEvent.pointerMove(item, { pointerId: 1, clientX: 90, clientY: 0 })
			fireEvent.pointerUp(item, { pointerId: 1, clientX: 90, clientY: 0 })
		}
		advance(200)
		expect(screen.queryByText('Swipe')).toBeNull()
		expect(screen.getByText('Pinned')).toBeTruthy()
	})
	it('settles a promise on the original provider and returns the result', async () => {
		const result = Toast.show.promise(Promise.resolve(5), {
			loading: 'Loading',
			success: n => ({ message: `Saved ${n}`, description: 'Done' }),
			toasterId: 'jobs',
		})
		render(<Toast.Provider id='jobs' />)
		expect(screen.getByText('Loading')).toBeTruthy()
		await act(async () => {
			expect(await result.unwrap()).toBe(5)
		})
		expect(screen.getByText('Saved 5')).toBeTruthy()
		expect(screen.getByText('Done')).toBeTruthy()
	})
})
