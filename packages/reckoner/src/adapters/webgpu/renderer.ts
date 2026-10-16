/// <reference types="@webgpu/types" />
import type { Point } from '../../domain/pointer'
import { type DrawCall, type Primitive, SHADER_DEFAULTS, type Uniforms, type WgslShader } from '../../domain/shader'
import { packUniforms } from '../../domain/uniform-layout'
import type { SceneRenderer } from '../../ports'

const SAMPLES = 4

const TOPOLOGIES: Readonly<Record<Primitive, GPUPrimitiveTopology>> = {
	points: 'point-list',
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
): Promise<SceneRenderer | null> => {
	const { blend, antialias, maxPixelRatio } = { ...SHADER_DEFAULTS, ...shader }
	const device = await requestDevice()
	if (signal?.aborted) {
		device?.destroy()
		return null
	}
	const context = device ? canvas.getContext('webgpu') : null
	if (!device || !context) {
		device?.destroy()
		return null
	}

	const format = navigator.gpu.getPreferredCanvasFormat()
	context.configure({ device, format, alphaMode: 'premultiplied' })

	const module = device.createShaderModule({ code: shader.code })
	const samples = antialias ? SAMPLES : 1
	const makePipeline = (primitive: Primitive): GPURenderPipeline =>
		device.createRenderPipeline({
			layout: 'auto',
			vertex: { module, entryPoint: 'vs' },
			fragment: { module, entryPoint: 'fs', targets: [{ format, blend: blend ? PREMULTIPLIED : undefined }] },
			primitive: { topology: TOPOLOGIES[primitive] },
			multisample: { count: samples },
		})
	let pipeline = makePipeline(call.primitive)
	let currentCall = call
	let currentUniforms = uniforms

	const buffer = device.createBuffer({
		size: packUniforms(shader.layout, { ...uniforms, resolution: [0, 0], time: 0, pointer: [0, 0] }).byteLength,
		usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
	})
	const makeBindGroup = (): GPUBindGroup =>
		device.createBindGroup({
			layout: pipeline.getBindGroupLayout(0),
			entries: [{ binding: 0, resource: { buffer } }],
		})
	let bindGroup = makeBindGroup()
	const update = (nextUniforms: Uniforms, nextCall: DrawCall): void => {
		if (nextCall.primitive !== currentCall.primitive) {
			pipeline = makePipeline(nextCall.primitive)
			bindGroup = makeBindGroup()
		}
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
		device.queue.writeBuffer(buffer, 0, packUniforms(shader.layout, values))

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
		pass.draw(currentCall.vertices, currentCall.instances ?? 1)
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
