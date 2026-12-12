import { createRoot } from 'solid-js'
import { expect, it, onTestFinished, vi } from 'vitest'
import { createMotion, type MotionPreset } from './motion.js'

const animate = vi.hoisted(() => vi.fn())
vi.mock('animejs', () => ({ waapi: { animate } }))

const preset: MotionPreset = {
	enter: () => ({ opacity: [0, 1] }),
	exit: () => ({ opacity: [1, 0] }),
	backdrop: 200,
}

const observed = (element: HTMLElement) =>
	new Promise<void>(resolve => {
		const observer = new MutationObserver(() => {
			observer.disconnect()
			resolve()
		})
		observer.observe(element, { attributes: true, attributeFilter: ['data-state'] })
	})

it('still runs the content animation when the element returns no backdrop animation', async () => {
	const element = document.createElement('div')
	element.dataset.state = 'closed'
	element.animate = vi.fn(() => undefined as unknown as Animation)
	const then = vi.fn(() => ({ catch: vi.fn() }))
	animate.mockReturnValue({ then, animations: [], revert: vi.fn() })
	createRoot(dispose => {
		onTestFinished(dispose)
		createMotion(preset)(element)
	})

	const delivered = observed(element)
	element.dataset.state = 'open'
	await delivered
	await Promise.resolve()

	expect(element.animate).toHaveBeenCalledOnce()
	expect(then).toHaveBeenCalledOnce()
})
