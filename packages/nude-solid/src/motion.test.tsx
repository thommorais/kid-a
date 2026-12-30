import { createRoot } from 'solid-js'
import { expect, it, onTestFinished, vi } from 'vitest'
import { createMotion, pop, sheet, type MotionPreset } from './motion.js'

const preset: MotionPreset = {
	enter: () => ({ opacity: [0, 1], duration: 120 }),
	exit: () => ({ opacity: [1, 0], duration: 90 }),
	backdrop: 200,
}

const attach = (element: HTMLElement, motion: MotionPreset) =>
	createRoot(dispose => {
		const bind = createMotion(motion)
		bind(element)
		return { bind, dispose }
	})

const change = (element: HTMLElement, state: 'open' | 'closed') =>
	new Promise<void>(resolve => {
		const observer = new MutationObserver(() => {
			observer.disconnect()
			resolve()
		})
		observer.observe(element, { attributes: true, attributeFilter: ['data-state'] })
		element.dataset.state = state
	})

const mockAnimation = () => {
	let abort!: () => void
	const finished = new Promise<Animation>((_, reject) => {
		abort = () => reject(new DOMException('Cancelled', 'AbortError'))
	})
	return { finished, cancel: vi.fn(abort) } as unknown as Animation
}

it('cancels interrupted content and backdrops and disconnects on disposal', async () => {
	const element = document.createElement('dialog')
	const animate = vi.fn(mockAnimation)
	element.animate = animate
	const { dispose } = attach(element, preset)
	await change(element, 'open')
	await change(element, 'closed')
	await change(element, 'open')
	expect(animate).toHaveBeenCalledTimes(6)
	for (const animation of animate.mock.results.slice(0, 4)) expect(animation.value.cancel).toHaveBeenCalledOnce()
	for (const animation of animate.mock.results.slice(4)) expect(animation.value.cancel).not.toHaveBeenCalled()
	dispose()
	for (const animation of animate.mock.results) expect(animation.value.cancel).toHaveBeenCalledOnce()
	await change(element, 'closed')
	expect(animate).toHaveBeenCalledTimes(6)
})

it('leaves content animated when the browser returns no backdrop animation', async () => {
	const element = document.createElement('dialog')
	const content = mockAnimation()
	element.animate = vi.fn<HTMLElement['animate']>().mockReturnValueOnce(content)
	const { dispose } = attach(element, preset)
	await change(element, 'open')
	expect(element.animate).toHaveBeenCalledTimes(2)
	expect(content.cancel).not.toHaveBeenCalled()
	dispose()
	expect(content.cancel).toHaveBeenCalledOnce()
})

it('stops observing and cancels motion when the ref moves to another element', async () => {
	const first = document.createElement('div')
	const second = document.createElement('div')
	const animation = mockAnimation()
	first.animate = vi.fn(() => animation)
	second.animate = vi.fn(mockAnimation)
	const { bind, dispose } = attach(first, pop)
	onTestFinished(dispose)
	await change(first, 'open')
	bind(second)
	expect(animation.cancel).toHaveBeenCalledOnce()
	await change(first, 'closed')
	expect(first.animate).toHaveBeenCalledOnce()
	await change(second, 'open')
	expect(second.animate).toHaveBeenCalledWith(
		{ opacity: [0, 1], scale: [0.96, 1] },
		expect.objectContaining({ duration: 200 }),
	)
})

it('leaves state changes alone without Web Animations', async () => {
	const element = document.createElement('div')
	Object.defineProperty(element, 'animate', { value: undefined })
	const { dispose } = attach(element, preset)
	onTestFinished(dispose)
	await change(element, 'open')
	expect(element.dataset.state).toBe('open')
})

it.each([
	['right', 'translate(100%, 0px)', 'translate(0%, 0px)'],
	['bottom', 'translate(0px, 100%)', 'translate(0px, 0%)'],
])('slides a %s drawer without overwriting its drag offset', async (side, from, to) => {
	const element = document.createElement('dialog')
	element.dataset.side = side
	element.style.translate = '0px 20px'
	const original = element.style.translate
	const animate = vi.fn<HTMLElement['animate']>(mockAnimation)
	element.animate = animate
	const { dispose } = attach(element, sheet)
	onTestFinished(dispose)
	await change(element, 'open')
	expect(animate).toHaveBeenNthCalledWith(
		1,
		{ transform: [from, to] },
		expect.objectContaining({ duration: 500, fill: 'backwards' }),
	)
	await change(element, 'closed')
	expect(animate).toHaveBeenNthCalledWith(
		3,
		{ transform: [to, from] },
		expect.objectContaining({ duration: 500, fill: 'both' }),
	)
	expect(element.style.translate).toBe(original)
})
