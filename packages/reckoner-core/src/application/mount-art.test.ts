import { afterEach, describe, expect, it, vi } from 'vitest'
import { createRenderer } from '../adapters/webgl/renderer'
import { createGpuRenderer } from '../adapters/webgpu/renderer'
import { chaoticCircles } from '../domain/arts/chaotic-circles'
import { orrery } from '../domain/arts/orrery'
import { topographic } from '../domain/arts/topographic'
import type { SceneRenderer } from '../ports'
import { createArtScene } from './art-scene'
import { mountArt } from './mount-art'

vi.mock('../adapters/webgl/renderer', () => ({ createRenderer: vi.fn() }))
vi.mock('../adapters/webgpu/renderer', () => ({ createGpuRenderer: vi.fn() }))

const setup = () => {
	const canvas = document.createElement('canvas')
	const source = createArtScene(chaoticCircles)
	const fallback = vi.fn()
	const renderer = { draw: vi.fn(), dispose: vi.fn(), update: vi.fn() }
	vi.mocked(createRenderer).mockReturnValue(renderer)
	const mount = () => mountArt(canvas, chaoticCircles.shader, source, () => true, fallback)
	return { canvas, renderer, source, fallback, mount }
}

afterEach(() => {
	vi.clearAllMocks()
})

describe('mountArt', () => {
	it('keeps the Topographic hill at the last hover position when the pointer leaves', () => {
		const { canvas, renderer } = setup()
		vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, canvas.width, canvas.height))
		const frames: FrameRequestCallback[] = []
		vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => frames.push(callback))
		const stop = mountArt(canvas, topographic.shader, createArtScene(topographic), () => false)
		const move = (clientX: number) => window.dispatchEvent(new PointerEvent('pointermove', { clientX, clientY: 60 }))
		try {
			move(120)
			frames.shift()!(1000)
			expect(renderer.draw).toHaveBeenLastCalledWith(1, { x: 120, y: 60 })

			move(canvas.width + 10)
			frames.shift()!(1100)
			expect(renderer.draw).toHaveBeenLastCalledWith(1.1, { x: 120, y: 60 })

			move(200)
			frames.shift()!(1200)
			expect(renderer.draw).toHaveBeenLastCalledWith(1.2, { x: expect.any(Number), y: 60 })
			expect(renderer.draw.mock.lastCall?.[1].x).toBeGreaterThan(120)
		} finally {
			stop()
		}
	})

	it('moves the Orrery camera only during primary drags and resumes from the saved angle', () => {
		const { canvas, renderer } = setup()
		vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 400, 200))
		const frames: FrameRequestCallback[] = []
		vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => frames.push(callback))
		const stop = mountArt(canvas, orrery.shader, createArtScene(orrery), () => false)
		const down = (clientX: number, clientY: number) =>
			canvas.dispatchEvent(new PointerEvent('pointerdown', { clientX, clientY, button: 0, buttons: 1 }))
		const move = (clientX: number, clientY: number, buttons: number) =>
			window.dispatchEvent(new PointerEvent('pointermove', { clientX, clientY, buttons }))
		try {
			move(240, 45, 0)
			expect(frames).toHaveLength(0)
			expect(renderer.draw).toHaveBeenLastCalledWith(0, { x: 0, y: 0 })

			down(100, 100)
			move(200, 50, 1)
			frames.shift()!(1000)
			expect(renderer.draw).toHaveBeenLastCalledWith(1, { x: 0.25, y: -0.25 })

			window.dispatchEvent(new PointerEvent('pointerup'))
			move(320, 140, 0)
			frames.shift()!(1100)
			expect(renderer.draw).toHaveBeenLastCalledWith(1.1, { x: 0.25, y: -0.25 })

			down(320, 140)
			move(270, 190, 1)
			frames.shift()!(1200)
			expect(renderer.draw).toHaveBeenLastCalledWith(1.2, { x: 0.125, y: 0 })

			window.dispatchEvent(new PointerEvent('pointercancel'))
			move(100, 100, 1)
			frames.shift()!(1300)
			expect(renderer.draw).toHaveBeenLastCalledWith(1.3, { x: 0.125, y: 0 })
		} finally {
			stop()
		}
	})

	it('starts WebGL synchronously when WebGPU is absent', () => {
		vi.stubGlobal('navigator', {})
		const { mount, renderer } = setup()
		const stop = mount()
		expect(createGpuRenderer).not.toHaveBeenCalled()
		expect(renderer.draw).toHaveBeenCalledOnce()
		stop()
		expect(renderer.dispose).toHaveBeenCalledOnce()
	})

	it('uses WebGPU with the latest settings when initialization finishes', async () => {
		vi.stubGlobal('navigator', { gpu: {} })
		const { source, renderer, mount, fallback } = setup()
		vi.mocked(createGpuRenderer).mockResolvedValue(renderer)
		const stop = mount()
		source.connect({ ...chaoticCircles.defaults, noise: 0.6 })
		await Promise.resolve()
		expect(renderer.update).toHaveBeenCalledWith(expect.objectContaining({ noise: 0.6 }), expect.anything())
		expect(renderer.draw).toHaveBeenCalledOnce()
		expect(createRenderer).not.toHaveBeenCalled()
		expect(fallback).not.toHaveBeenCalled()
		stop()
		expect(renderer.dispose).toHaveBeenCalledOnce()
	})

	it.each(['unavailable', 'rejected'])('requests a fresh canvas when WebGPU is %s', async reason => {
		vi.stubGlobal('navigator', { gpu: {} })
		const { mount, fallback } = setup()
		if (reason === 'unavailable') vi.mocked(createGpuRenderer).mockResolvedValue(null)
		else vi.mocked(createGpuRenderer).mockRejectedValue(new Error('no device'))
		const stop = mount()
		await vi.waitFor(() => expect(fallback).toHaveBeenCalledOnce())
		stop()
	})

	it('cancels initialization and disposes a late renderer without starting playback', async () => {
		vi.stubGlobal('navigator', { gpu: {} })
		const { renderer, mount, fallback } = setup()
		let resolve!: (value: SceneRenderer) => void
		vi.mocked(createGpuRenderer).mockReturnValue(
			new Promise(done => {
				resolve = done
			}),
		)
		const stop = mount()
		stop()
		expect(vi.mocked(createGpuRenderer).mock.calls[0]?.[4]?.aborted).toBe(true)
		resolve(renderer)
		await Promise.resolve()
		expect(renderer.dispose).toHaveBeenCalledOnce()
		expect(renderer.draw).not.toHaveBeenCalled()
		expect(fallback).not.toHaveBeenCalled()
	})
})
