import { act, render, waitFor } from '@testing-library/react'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Environment, Scene, SceneRenderer, SceneSource } from '../ports'
import type { WgslShader } from '../domain/shader'

const createGpuRenderer = vi.fn()
const browserEnvironment = vi.fn()
let useGpuCanvas: typeof import('./use-gpu-canvas').useGpuCanvas

beforeAll(async () => {
	vi.resetModules()
	vi.doMock('../adapters/webgpu/renderer', () => ({ createGpuRenderer }))
	vi.doMock('../adapters/dom/environment', () => ({ browserEnvironment }))
	;({ useGpuCanvas } = await import('./use-gpu-canvas'))
})

afterAll(() => {
	vi.doUnmock('../adapters/webgpu/renderer')
	vi.doUnmock('../adapters/dom/environment')
	vi.resetModules()
})

beforeEach(() => {
	createGpuRenderer.mockReset()
	browserEnvironment.mockReset()
})

const shader: WgslShader = { code: 'wgsl', layout: ['amount'], animated: false }

const setup = () => {
	let current: Scene = { uniforms: { amount: 1 }, call: { primitive: 'points', vertices: 1 } }
	const listeners = new Set<() => void>()
	const source: SceneSource = {
		getScene: () => current,
		subscribe: listener => {
			listeners.add(listener)
			return () => {
				listeners.delete(listener)
			}
		},
	}
	const change = (amount: number) => {
		current = { uniforms: { amount }, call: { primitive: 'points', vertices: amount } }
		for (const listener of listeners) listener()
	}
	const renderer: SceneRenderer = { update: vi.fn(), draw: vi.fn(), dispose: vi.fn() }
	const callbacks: ((now: number) => void)[] = []
	const environment: Omit<Environment, 'renderer'> = {
		frames: { request: callback => callbacks.push(callback), cancel: vi.fn() },
		now: () => 1000,
		reducedMotion: () => true,
		openPointer: () => {
			throw new Error('No pointer expected')
		},
		watchResize: () => () => undefined,
		watchVisibility: () => () => undefined,
	}
	browserEnvironment.mockReturnValue(environment)
	return { source, change, renderer, listeners, callbacks }
}

describe('useGpuCanvas', () => {
	it('applies updates made while the device is initializing without recreating it', async () => {
		const { source, change, renderer, listeners, callbacks } = setup()
		let resolve: ((value: SceneRenderer) => void) | undefined
		createGpuRenderer.mockReturnValue(
			new Promise<SceneRenderer>(done => {
				resolve = done
			}),
		)
		const Canvas = () => <canvas ref={useGpuCanvas(shader, source)} />
		const { unmount } = render(<Canvas />)
		change(8)
		await act(async () => {
			resolve?.(renderer)
		})
		expect(renderer.update).toHaveBeenLastCalledWith({ amount: 8 }, { primitive: 'points', vertices: 8 })
		expect(renderer.draw).toHaveBeenCalledTimes(1)
		change(12)
		act(() => callbacks.at(-1)?.(1000))
		expect(renderer.update).toHaveBeenLastCalledWith({ amount: 12 }, { primitive: 'points', vertices: 12 })
		expect(createGpuRenderer).toHaveBeenCalledTimes(1)
		unmount()
		expect(listeners.size).toBe(0)
		expect(renderer.dispose).toHaveBeenCalledTimes(1)
	})

	it('disposes a late renderer after unmount without starting playback', async () => {
		const { source, renderer, listeners } = setup()
		let resolve: ((value: SceneRenderer) => void) | undefined
		createGpuRenderer.mockReturnValue(
			new Promise<SceneRenderer>(done => {
				resolve = done
			}),
		)
		const Canvas = () => <canvas ref={useGpuCanvas(shader, source)} />
		const { unmount } = render(<Canvas />)
		unmount()
		resolve?.(renderer)
		await waitFor(() => expect(renderer.dispose).toHaveBeenCalledTimes(1))
		expect(renderer.draw).not.toHaveBeenCalled()
		expect(listeners.size).toBe(0)
	})
})
