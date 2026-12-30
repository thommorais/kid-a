import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createToastTimer } from './toast-timer.js'

beforeEach(() => {
	vi.useFakeTimers()
})

afterEach(() => {
	vi.useRealTimers()
})

describe('createToastTimer', () => {
	it('expires after the duration once resumed', () => {
		const expire = vi.fn()
		const timer = createToastTimer(4000, expire)
		timer.resume()
		vi.advanceTimersByTime(3999)
		expect(expire).not.toHaveBeenCalled()
		vi.advanceTimersByTime(1)
		expect(expire).toHaveBeenCalledOnce()
	})

	it('keeps the remaining time across a pause', () => {
		const expire = vi.fn()
		const timer = createToastTimer(4000, expire)
		timer.resume()
		vi.advanceTimersByTime(3000)
		timer.pause()
		vi.advanceTimersByTime(10_000)
		expect(expire).not.toHaveBeenCalled()
		timer.resume()
		vi.advanceTimersByTime(1000)
		expect(expire).toHaveBeenCalledOnce()
	})

	it('ignores a second pause', () => {
		const expire = vi.fn()
		const timer = createToastTimer(4000, expire)
		timer.resume()
		vi.advanceTimersByTime(1000)
		timer.pause()
		vi.advanceTimersByTime(1000)
		timer.pause()
		timer.resume()
		vi.advanceTimersByTime(3000)
		expect(expire).toHaveBeenCalledOnce()
	})

	it('never expires with an infinite duration', () => {
		const expire = vi.fn()
		createToastTimer(Number.POSITIVE_INFINITY, expire).resume()
		vi.advanceTimersByTime(1e9)
		expect(expire).not.toHaveBeenCalled()
	})

	it('starts over when the duration changes', () => {
		const expire = vi.fn()
		const timer = createToastTimer(4000, expire)
		timer.resume()
		vi.advanceTimersByTime(3000)
		timer.restart(2000)
		vi.advanceTimersByTime(1999)
		expect(expire).not.toHaveBeenCalled()
		vi.advanceTimersByTime(1)
		expect(expire).toHaveBeenCalledOnce()
	})

	it('does nothing after stop', () => {
		const expire = vi.fn()
		const timer = createToastTimer(4000, expire)
		timer.resume()
		timer.stop()
		vi.advanceTimersByTime(5000)
		expect(expire).not.toHaveBeenCalled()
	})
})
