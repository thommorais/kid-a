import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createRef } from 'react'
import { expect, it, vi } from 'vitest'
import { ScrollArea } from './scroll-area'

it('enables only mounted axes and keeps the viewport ref and style nonce', () => {
	const ref = createRef<HTMLDivElement>()
	const view = (horizontal: boolean) => (
		<ScrollArea.Root type='always' dir='rtl' asChild>
			<section>
				<ScrollArea.Viewport ref={ref} nonce='abc'>
					Body
				</ScrollArea.Viewport>
				<ScrollArea.Scrollbar data-testid='bar' orientation={horizontal ? 'horizontal' : 'vertical'} />
			</section>
		</ScrollArea.Root>
	)
	const { container, rerender } = render(view(false))
	const viewport = ref.current!
	expect(viewport.dataset.slot).toBe('scroll-area-viewport')
	expect(container.querySelector('style')?.getAttribute('nonce')).toBe('abc')
	expect(viewport.style.overflowY).toBe('scroll')
	expect(viewport.style.overflowX).toBe('hidden')
	expect(screen.getByTestId('bar').style.left).toBe('0px')
	rerender(view(true))
	expect(viewport.style.overflowY).toBe('hidden')
	expect(viewport.style.overflowX).toBe('scroll')
	expect(screen.getByTestId('bar').dataset.orientation).toBe('horizontal')
})

it('shows a proportional thumb after resize and restores selection on pointer cancellation', async () => {
	const callbacks = new Set<() => void>()
	vi.stubGlobal(
		'ResizeObserver',
		class {
			constructor(private readonly callback: () => void) {}
			observe() {
				callbacks.add(this.callback)
			}
			unobserve() {
				callbacks.delete(this.callback)
			}
			disconnect() {
				callbacks.delete(this.callback)
			}
		},
	)
	const { unmount } = render(
		<ScrollArea.Root type='always'>
			<ScrollArea.Viewport data-testid='viewport'>Rows</ScrollArea.Viewport>
			<ScrollArea.Scrollbar classNames={{ thumb: 'handle' }} data-testid='bar'>
				Grip
			</ScrollArea.Scrollbar>
		</ScrollArea.Root>,
	)
	const viewport = screen.getByTestId('viewport')
	const bar = screen.getByTestId('bar')
	Object.defineProperties(viewport, { offsetHeight: { value: 100 }, scrollHeight: { value: 400 } })
	Object.defineProperty(bar, 'clientHeight', { value: 100 })
	bar.getBoundingClientRect = () => new DOMRect(0, 0, 10, 100)
	bar.setPointerCapture = vi.fn()
	act(() => {
		for (const resize of callbacks) resize()
	})
	await waitFor(() => expect(screen.getByText('Grip').className).toBe('handle'))
	expect(bar.style.getPropertyValue('--radix-scroll-area-thumb-height')).toBe('25px')
	fireEvent.wheel(bar, { deltaY: 30 })
	expect(viewport.scrollTop).toBe(30)
	const previous = document.body.style.webkitUserSelect
	viewport.style.scrollBehavior = 'smooth'
	fireEvent.pointerDown(bar, { pointerId: 7, button: 0, clientY: 50 })
	expect(viewport.scrollTop).toBe(150)
	fireEvent.pointerCancel(bar, { pointerId: 7 })
	expect(document.body.style.webkitUserSelect).toBe(previous)
	expect(viewport.style.scrollBehavior).toBe('smooth')
	unmount()
	expect(callbacks.size).toBe(0)
})

it('keeps a forced scrollbar mounted while idle and tracks scroll visibility', async () => {
	render(
		<ScrollArea.Root type='scroll' scrollHideDelay={5}>
			<ScrollArea.Viewport data-testid='viewport'>Rows</ScrollArea.Viewport>
			<ScrollArea.Scrollbar forceMount data-testid='bar' />
		</ScrollArea.Root>,
	)
	const bar = screen.getByTestId('bar')
	expect(bar.dataset.state).toBe('hidden')
	const viewport = screen.getByTestId('viewport')
	viewport.scrollTop = 12
	fireEvent.scroll(viewport)
	expect(bar.dataset.state).toBe('visible')
	await waitFor(() => expect(bar.dataset.state).toBe('hidden'))
})

it('retains a forced scrollbar between hover sessions', async () => {
	render(
		<ScrollArea.Root scrollHideDelay={5} data-testid='area'>
			<ScrollArea.Viewport>Rows</ScrollArea.Viewport>
			<ScrollArea.Scrollbar forceMount data-testid='bar' />
		</ScrollArea.Root>,
	)
	const area = screen.getByTestId('area')
	const bar = screen.getByTestId('bar')
	expect(bar.dataset.state).toBe('hidden')
	fireEvent.pointerEnter(area)
	expect(bar.dataset.state).toBe('visible')
	fireEvent.pointerLeave(area)
	await waitFor(() => expect(bar.dataset.state).toBe('hidden'))
	expect(screen.getByTestId('bar')).toBe(bar)
})
