import { act, render, renderHook } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { create } from './store'

describe('create', () => {
	it('copies initial values and notifies only changed keys with the complete assignment', () => {
		const initial = { noise: 0.2, circles: 83 }
		const store = create(initial)
		const listener = vi.fn((state, key) => ({ ...state, key }))
		const unsubscribe = store.subscribe(listener)
		store.assign({ noise: 0.4, circles: 20 })
		expect(initial.noise).toBe(0.2)
		expect(listener.mock.results.map(result => result.value)).toEqual([
			{ noise: 0.4, circles: 20, key: 'noise' },
			{ noise: 0.4, circles: 20, key: 'circles' },
		])
		store.assign({ noise: 0.4 })
		expect(listener).toHaveBeenCalledTimes(2)
		unsubscribe()
		store.setState('noise', 0.8)
		expect(listener).toHaveBeenCalledTimes(2)
		expect(store.getState().noise).toBe(0.8)
	})

	it('rerenders only consumers that have read the changed key', () => {
		const store = create({ noise: 0.2, circles: 83 })
		const noiseRender = vi.fn()
		const circlesRender = vi.fn()
		const Noise = () => {
			noiseRender()
			return <span>{store().noise}</span>
		}
		const Circles = () => {
			circlesRender()
			return <span>{store().circles}</span>
		}
		const { container } = render(
			<>
				<Noise />
				<Circles />
			</>,
		)
		const before = circlesRender.mock.calls.length
		act(() => store.setState('noise', 0.6))
		expect(container.textContent).toBe('0.683')
		expect(noiseRender).toHaveBeenCalledTimes(2)
		expect(circlesRender).toHaveBeenCalledTimes(before)
		act(() => store.setState('noise', 0.6))
		expect(noiseRender).toHaveBeenCalledTimes(2)
	})

	it('supports proxy writes, spreading and stable proxy identity', () => {
		const store = create({ noise: 0.2, circles: 83 })
		const { result } = renderHook(() => ({ state: store(), force: useState(0)[1] }))
		const proxy = result.current.state
		expect({ ...proxy }).toEqual({ noise: 0.2, circles: 83 })
		act(() => {
			proxy.noise = 0.9
		})
		expect(store.getState().noise).toBe(0.9)
		act(() => result.current.force(1))
		expect(result.current.state).toBe(proxy)
	})

	it('tracks keys first read on a later render', () => {
		const store = create({ noise: 0.2, circles: 83 })
		const { result, rerender } = renderHook(({ key }: { key: 'noise' | 'circles' }) => store()[key], {
			initialProps: { key: 'noise' },
		})
		act(() => store.setState('circles', 20))
		rerender({ key: 'circles' })
		expect(result.current).toBe(20)
		act(() => store.setState('circles', 30))
		expect(result.current).toBe(30)
	})

	it('unsubscribes React consumers on unmount', () => {
		const store = create({ noise: 0.2 })
		const renderState = vi.fn()
		const { unmount } = renderHook(() => {
			renderState()
			return store().noise
		})
		unmount()
		store.setState('noise', 0.5)
		expect(renderState).toHaveBeenCalledTimes(1)
	})
})
