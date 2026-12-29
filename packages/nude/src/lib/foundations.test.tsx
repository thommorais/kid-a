import { act, fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { expect, it, vi } from 'vitest'
import { useDismiss } from './dismiss'
import { HiddenInput } from './hidden-input'
import { usePresence } from './presence'
import { Slot } from './slot'

it('merges Slot props, runs child handlers first, and cleans up both refs', () => {
	const ref = createRef<HTMLElement>()
	const cleanup = vi.fn()
	const order: string[] = []
	const { unmount } = render(
		<Slot ref={ref} className='outer' style={{ color: 'red', margin: '3px' }} onClick={() => order.push('outer')}>
			<button ref={() => cleanup} className='inner' style={{ color: 'blue' }} onClick={() => order.push('inner')}>
				Action
			</button>
		</Slot>,
	)
	const button = screen.getByRole('button')
	fireEvent.click(button)
	expect(order).toEqual(['inner', 'outer'])
	expect(ref.current).toBe(button)
	expect(button.className).toBe('outer inner')
	expect(button.style.color).toBe('blue')
	expect(button.style.margin).toBe('3px')
	unmount()
	expect(ref.current).toBeNull()
	expect(cleanup).toHaveBeenCalledOnce()
})

it('dismisses only the top layer on Escape and ignores events inside or on its trigger', () => {
	const outer = vi.fn()
	const inner = vi.fn()
	const Layer = ({ name, onDismiss }: { name: string; onDismiss: () => void }) => {
		const content = createRef<HTMLDivElement>()
		const trigger = createRef<HTMLButtonElement>()
		useDismiss({ open: true, content, trigger, onDismiss })
		return (
			<>
				<button ref={trigger}>{name} trigger</button>
				<div ref={content}>
					<button>{name} item</button>
				</div>
			</>
		)
	}
	render(
		<>
			<Layer name='outer' onDismiss={outer} />
			<Layer name='inner' onDismiss={inner} />
			<button>Outside</button>
		</>,
	)
	fireEvent.pointerDown(screen.getByText('inner item'), { button: 0 })
	fireEvent.pointerDown(screen.getByText('inner trigger'), { button: 0 })
	fireEvent.keyDown(document, { key: 'Escape' })
	expect(outer).not.toHaveBeenCalled()
	expect(inner).toHaveBeenCalledExactlyOnceWith('escape')
	fireEvent.pointerDown(screen.getByText('Outside'), { button: 0 })
	fireEvent.focusIn(screen.getByText('Outside'))
	expect(inner.mock.calls).toEqual([['escape'], ['pointer-outside'], ['focus-outside']])
})

it('keeps exiting content mounted until its animation finishes', async () => {
	let finish!: () => void
	const finished = new Promise<void>(resolve => {
		finish = resolve
	})
	const Fixture = ({ open }: { open: boolean }) => {
		const ref = createRef<HTMLDivElement>()
		const { present, state } = usePresence(open, ref)
		return present ? (
			<div ref={ref} data-state={state}>
				Content
			</div>
		) : null
	}
	const { rerender } = render(<Fixture open />)
	const content = screen.getByText('Content')
	let running = true
	content.getAnimations = () =>
		running ? [{ finished, playState: 'running', playbackRate: 1 } as unknown as Animation] : []
	rerender(<Fixture open={false} />)
	expect(content.dataset.state).toBe('closed')
	await act(async () => {
		await new Promise(requestAnimationFrame)
	})
	expect(screen.getByText('Content')).toBe(content)
	await act(async () => {
		running = false
		finish()
	})
	expect(screen.queryByText('Content')).toBeNull()
})

it('submits only enabled hidden inputs to their associated native form', () => {
	render(
		<>
			<form id='filters' aria-label='Filters' />
			<HiddenInput form='filters' name='range' value='10' />
			<HiddenInput form='filters' name='range' value='30' />
			<HiddenInput form='filters' name='range' value='50' disabled />
		</>,
	)
	expect(new FormData(screen.getByRole<HTMLFormElement>('form')).getAll('range')).toEqual(['10', '30'])
})

it('keeps the Slot handler when the child handler is undefined', () => {
	const click = vi.fn()
	render(
		<Slot onClick={click}>
			<button onClick={undefined}>Action</button>
		</Slot>,
	)
	fireEvent.click(screen.getByRole('button'))
	expect(click).toHaveBeenCalledOnce()
})
