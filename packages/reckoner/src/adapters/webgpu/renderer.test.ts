/// <reference types="@webgpu/types" />
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { WgslShader } from '../../domain/shader'
import { createGpuRenderer } from './renderer'

const shader: WgslShader = {
	code: 'wgsl',
	layout: ['resolution', 'time', 'k'],
	blend: true,
	antialias: true,
	maxPixelRatio: 1,
}
const call = { primitive: 'line-strip', vertices: 257, instances: 12 } as const

const makeGpu = () => {
	const pass = { setPipeline: vi.fn(), setBindGroup: vi.fn(), draw: vi.fn(), end: vi.fn() }
	const texture = { createView: vi.fn(() => ({ id: 'view' })), destroy: vi.fn() }
	const buffer = { destroy: vi.fn() }
	const device = {
		createShaderModule: vi.fn(() => ({ id: 'module' })),
		createRenderPipeline: vi.fn((_descriptor: GPURenderPipelineDescriptor) => ({
			getBindGroupLayout: vi.fn(() => ({ id: 'layout' })),
		})),
		createBuffer: vi.fn(() => buffer),
		createBindGroup: vi.fn(() => ({ id: 'group' })),
		createTexture: vi.fn(() => texture),
		createCommandEncoder: vi.fn(() => ({
			beginRenderPass: vi.fn(() => pass),
			finish: vi.fn(() => ({ id: 'commands' })),
		})),
		queue: {
			writeBuffer: vi.fn((_buffer: unknown, _offset: number, _data: Float32Array) => undefined),
			submit: vi.fn(),
		},
		destroy: vi.fn(),
	}
	const context = {
		configure: vi.fn(),
		unconfigure: vi.fn(),
		getCurrentTexture: vi.fn(() => ({ createView: vi.fn(() => ({ id: 'target' })) })),
	}
	const gpu = {
		requestAdapter: vi.fn(async () => ({ requestDevice: async () => device })),
		getPreferredCanvasFormat: vi.fn(() => 'bgra8unorm'),
	}
	return { pass, texture, buffer, device, context, gpu }
}

const canvasWith = (context: unknown): HTMLCanvasElement => {
	const canvas = document.createElement('canvas')
	vi.spyOn(canvas, 'getContext').mockReturnValue(context as never)
	Object.defineProperty(canvas, 'clientWidth', { configurable: true, get: () => 300.4 })
	Object.defineProperty(canvas, 'clientHeight', { configurable: true, get: () => 200.6 })
	return canvas
}

beforeEach(() => {
	vi.stubGlobal('GPUBufferUsage', { UNIFORM: 1, COPY_DST: 2 })
	vi.stubGlobal('GPUTextureUsage', { RENDER_ATTACHMENT: 4 })
})

afterEach(() => {
	Reflect.deleteProperty(navigator, 'gpu')
})

describe('createGpuRenderer', () => {
	it('returns null when WebGPU is unavailable', async () => {
		expect(await createGpuRenderer(canvasWith(null), shader, { k: 1 }, call)).toBeNull()
	})

	it('returns null when no adapter is available', async () => {
		const { gpu, context } = makeGpu()
		gpu.requestAdapter.mockResolvedValue(null as never)
		vi.stubGlobal('navigator', { gpu })

		expect(await createGpuRenderer(canvasWith(context), shader, { k: 1 }, call)).toBeNull()
	})

	it('returns null when the canvas has no webgpu context', async () => {
		vi.stubGlobal('navigator', { gpu: makeGpu().gpu })

		expect(await createGpuRenderer(canvasWith(null), shader, { k: 1 }, call)).toBeNull()
	})

	it('releases an aborted device without configuring a canvas that may have been reused', async () => {
		const { gpu, context, device } = makeGpu()
		vi.stubGlobal('navigator', { gpu })
		const controller = new AbortController()
		const pending = createGpuRenderer(canvasWith(context), shader, { k: 1 }, call, controller.signal)
		controller.abort()
		expect(await pending).toBeNull()
		expect(device.destroy).toHaveBeenCalledTimes(1)
		expect(context.configure).not.toHaveBeenCalled()
		expect(context.unconfigure).not.toHaveBeenCalled()
	})

	it('builds a premultiplied, multisampled pipeline for the draw primitive', async () => {
		const { gpu, context, device } = makeGpu()
		vi.stubGlobal('navigator', { gpu })

		await createGpuRenderer(canvasWith(context), shader, { k: 1 }, call)

		expect(context.configure).toHaveBeenCalledWith({ device, format: 'bgra8unorm', alphaMode: 'premultiplied' })
		const descriptor = device.createRenderPipeline.mock.calls[0]?.[0]
		expect(descriptor?.primitive?.topology).toBe('line-strip')
		expect(descriptor?.multisample?.count).toBe(4)
		expect(descriptor?.fragment?.targets).toEqual([
			expect.objectContaining({ format: 'bgra8unorm', blend: expect.anything() }),
		])
	})

	it('sizes the canvas, writes the packed uniforms and draws every instance', async () => {
		const { gpu, context, device, pass } = makeGpu()
		vi.stubGlobal('navigator', { gpu })
		const canvas = canvasWith(context)
		const renderer = await createGpuRenderer(canvas, shader, { k: 7 }, call)

		renderer?.draw(2.5, null)

		expect(canvas.width).toBe(300)
		expect(canvas.height).toBe(201)
		const written = device.queue.writeBuffer.mock.calls[0]?.[2]
		expect([...(written ?? [])]).toEqual([300, 201, 2.5, 7])
		expect(pass.draw).toHaveBeenCalledWith(257, 12)
		expect(device.queue.submit).toHaveBeenCalledTimes(1)
	})

	it('rebuilds the multisample texture only when the size changes', async () => {
		const { gpu, context, device } = makeGpu()
		vi.stubGlobal('navigator', { gpu })
		const renderer = await createGpuRenderer(canvasWith(context), shader, { k: 1 }, call)

		renderer?.draw(0, null)
		renderer?.draw(1, null)

		expect(device.createTexture).toHaveBeenCalledTimes(1)
	})

	it('updates uniforms and counts while retaining the pipeline, buffer and bind group', async () => {
		const { gpu, context, device, pass } = makeGpu()
		vi.stubGlobal('navigator', { gpu })
		const renderer = await createGpuRenderer(canvasWith(context), shader, { k: 1 }, call)
		renderer?.update({ k: 9 }, { ...call, vertices: 128, instances: 30 })
		renderer?.draw(3, null)
		expect([...(device.queue.writeBuffer.mock.calls.at(-1)?.[2] ?? [])]).toEqual([300, 201, 3, 9])
		expect(pass.draw).toHaveBeenLastCalledWith(128, 30)
		expect(device.createRenderPipeline).toHaveBeenCalledTimes(1)
		expect(device.createBuffer).toHaveBeenCalledTimes(1)
		expect(device.createBindGroup).toHaveBeenCalledTimes(1)
	})

	it('frees the texture, buffer, context and device on dispose', async () => {
		const { gpu, context, device, texture, buffer } = makeGpu()
		vi.stubGlobal('navigator', { gpu })
		const renderer = await createGpuRenderer(canvasWith(context), shader, { k: 1 }, call)
		renderer?.draw(0, null)

		renderer?.dispose()

		expect(texture.destroy).toHaveBeenCalled()
		expect(buffer.destroy).toHaveBeenCalled()
		expect(context.unconfigure).toHaveBeenCalled()
		expect(device.destroy).toHaveBeenCalled()
	})
})
