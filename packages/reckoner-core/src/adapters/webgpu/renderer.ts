/// <reference types="@webgpu/types" />
import type { Point } from '../../domain/pointer'
import { type DrawCall, type Primitive, SHADER_DEFAULTS, type Uniforms, type WgslShader } from '../../domain/shader'
import { createUniformWriter } from '../../domain/uniform-layout'
import type { SceneRenderer } from '../../ports'

const SAMPLES = 4

const TOPOLOGIES: Readonly<Record<Primitive, GPUPrimitiveTopology>> = {
	// WebGPU points have a fixed size. Expand each sprite into a quad.
	points: 'triangle-strip',
	triangles: 'triangle-list',
	'triangle-strip': 'triangle-strip',
	'line-strip': 'line-strip',
}

const PREMULTIPLIED: GPUBlendState = {
	color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' },
	alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' },
}

const requestDevice = async (): Promise<GPUDevice | null> => {
	if (!('gpu' in navigator)) return null
	const adapter = await navigator.gpu.requestAdapter()
	return adapter ? adapter.requestDevice() : null
}

const createGpuRenderer = async (
	canvas: HTMLCanvasElement,
	shader: WgslShader,
	uniforms: Uniforms,
	call: DrawCall,
	signal?: AbortSignal,
	onLost?: () => void,
): Promise<SceneRenderer | null> => {
	const { blend, antialias } = { ...SHADER_DEFAULTS, ...shader }
	const device = await requestDevice()
	if (!device) return null
	if (signal?.aborted) {
		device.destroy()
		return null
	}

	let context: GPUCanvasContext | null = null
	try {
		const format = navigator.gpu.getPreferredCanvasFormat()
		const module = device.createShaderModule({ code: shader.code })
		const samples = antialias ? SAMPLES : 1
		const pipeline = await device.createRenderPipelineAsync({
			layout: 'auto',
			vertex: { module, entryPoint: 'vs' },
			fragment: { module, entryPoint: 'fs', targets: [{ format, blend: blend ? PREMULTIPLIED : undefined }] },
			primitive: { topology: TOPOLOGIES[call.primitive] },
			multisample: { count: samples },
		})
		if (signal?.aborted) {
			device.destroy()
			return null
		}
		context = canvas.getContext('webgpu')
		if (!context) {
			device.destroy()
			return null
		}
		context.configure({ device, format, alphaMode: 'premultiplied' })
		if (onLost)
			void device.lost.then(info => {
				if (info.reason !== 'destroyed' && !signal?.aborted) onLost()
			})
		return bindRenderer(canvas, context, device, format, pipeline, samples, shader, uniforms, call)
	} catch (error) {
		context?.unconfigure()
		device.destroy()
		throw error
	}
}

const bindRenderer = (
	canvas: HTMLCanvasElement,
	context: GPUCanvasContext,
	device: GPUDevice,
	format: GPUTextureFormat,
	pipeline: GPURenderPipeline,
	samples: number,
	shader: WgslShader,
	uniforms: Uniforms,
	call: DrawCall,
): SceneRenderer => {
	const { maxPixelRatio } = { ...SHADER_DEFAULTS, ...shader }
	const initial: Uniforms = { ...uniforms, resolution: [0, 0], time: 0, pointer: [0, 0] }
	const write = createUniformWriter(shader.layout, initial)
	const buffer = device.createBuffer({
		size: write(initial).byteLength,
		usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
	})
	const bindGroup = device.createBindGroup({
		layout: pipeline.getBindGroupLayout(0),
		entries: [{ binding: 0, resource: { buffer } }],
	})
	let currentCall = call
	let currentUniforms = uniforms
	const update = (nextUniforms: Uniforms, nextCall: DrawCall): void => {
		currentUniforms = nextUniforms
		currentCall = nextCall
	}

	let width = 0
	let height = 0
	let multisampled: GPUTexture | null = null

	const fit = (): void => {
		const ratio = Math.min(window.devicePixelRatio || 1, maxPixelRatio)
		const nextWidth = Math.max(1, Math.round(canvas.clientWidth * ratio))
		const nextHeight = Math.max(1, Math.round(canvas.clientHeight * ratio))
		if (nextWidth === width && nextHeight === height) return
		width = nextWidth
		height = nextHeight
		canvas.width = width
		canvas.height = height
		multisampled?.destroy()
		multisampled =
			samples > 1
				? device.createTexture({
						size: [width, height],
						sampleCount: samples,
						format,
						usage: GPUTextureUsage.RENDER_ATTACHMENT,
					})
				: null
	}

	const draw = (seconds: number, pointer: Point | null): void => {
		fit()
		const values: Uniforms = {
			...currentUniforms,
			resolution: [width, height],
			time: seconds,
			pointer: pointer ? [pointer.x, pointer.y] : [0, 0],
		}
		device.queue.writeBuffer(buffer, 0, write(values))

		const target = context.getCurrentTexture().createView()
		const clearValue = { r: 0, g: 0, b: 0, a: 0 }
		const encoder = device.createCommandEncoder()
		const pass = encoder.beginRenderPass({
			colorAttachments: [
				multisampled
					? { view: multisampled.createView(), resolveTarget: target, clearValue, loadOp: 'clear', storeOp: 'discard' }
					: { view: target, clearValue, loadOp: 'clear', storeOp: 'store' },
			],
		})
		pass.setPipeline(pipeline)
		pass.setBindGroup(0, bindGroup)
		if (currentCall.primitive === 'points') pass.draw(4, currentCall.vertices)
		else pass.draw(currentCall.vertices, currentCall.instances ?? 1)
		pass.end()
		device.queue.submit([encoder.finish()])
	}

	const dispose = (): void => {
		multisampled?.destroy()
		buffer.destroy()
		context.unconfigure()
		device.destroy()
	}

	return { draw, update, dispose }
}

export { createGpuRenderer }
