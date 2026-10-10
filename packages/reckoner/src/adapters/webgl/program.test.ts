import { describe, expect, it, vi } from 'vitest'
import { createProgram } from './program'

type FakeOptions = {
	compiles?: boolean
	links?: boolean
	shaders?: boolean
	program?: boolean
}

const makeGl = ({ compiles = true, links = true, shaders = true, program = true }: FakeOptions = {}) => {
	let shaderCount = 0
	const gl = {
		VERTEX_SHADER: 1,
		FRAGMENT_SHADER: 2,
		COMPILE_STATUS: 3,
		LINK_STATUS: 4,
		createShader: vi.fn(() => (shaders ? { id: ++shaderCount } : null)),
		shaderSource: vi.fn(),
		compileShader: vi.fn(),
		getShaderParameter: vi.fn(() => compiles),
		deleteShader: vi.fn(),
		createProgram: vi.fn(() => (program ? { id: 'program' } : null)),
		attachShader: vi.fn(),
		linkProgram: vi.fn(),
		getProgramParameter: vi.fn(() => links),
		useProgram: vi.fn(),
		deleteProgram: vi.fn(),
	}
	return { gl, context: gl as unknown as WebGL2RenderingContext }
}

describe('createProgram', () => {
	it('compiles the vertex then the fragment shader', () => {
		const { gl, context } = makeGl()

		createProgram(context, 'vertex source', 'fragment source')

		expect(gl.createShader).toHaveBeenNthCalledWith(1, gl.VERTEX_SHADER)
		expect(gl.createShader).toHaveBeenNthCalledWith(2, gl.FRAGMENT_SHADER)
		expect(gl.shaderSource).toHaveBeenNthCalledWith(1, { id: 1 }, 'vertex source')
		expect(gl.shaderSource).toHaveBeenNthCalledWith(2, { id: 2 }, 'fragment source')
	})

	it('attaches both shaders, links and activates the program', () => {
		const { gl, context } = makeGl()

		const result = createProgram(context, 'v', 'f')

		expect(gl.attachShader).toHaveBeenCalledTimes(2)
		expect(gl.linkProgram).toHaveBeenCalledWith({ id: 'program' })
		expect(gl.useProgram).toHaveBeenCalledWith({ id: 'program' })
		expect(result?.program).toEqual({ id: 'program' })
	})

	it('deletes the program and both shaders on dispose', () => {
		const { gl, context } = makeGl()

		createProgram(context, 'v', 'f')?.dispose()

		expect(gl.deleteProgram).toHaveBeenCalledWith({ id: 'program' })
		expect(gl.deleteShader).toHaveBeenCalledWith({ id: 1 })
		expect(gl.deleteShader).toHaveBeenCalledWith({ id: 2 })
	})

	it('returns null and frees what it made when a shader fails to compile', () => {
		const { gl, context } = makeGl({ compiles: false })

		expect(createProgram(context, 'v', 'f')).toBeNull()
		expect(gl.deleteShader).toHaveBeenCalledTimes(2)
		expect(gl.deleteProgram).toHaveBeenCalledTimes(1)
		expect(gl.linkProgram).not.toHaveBeenCalled()
		expect(gl.useProgram).not.toHaveBeenCalled()
	})

	it('returns null when no shader can be created', () => {
		const { gl, context } = makeGl({ shaders: false })

		expect(createProgram(context, 'v', 'f')).toBeNull()
		expect(gl.deleteShader).not.toHaveBeenCalled()
		expect(gl.deleteProgram).toHaveBeenCalledTimes(1)
	})

	it('returns null and frees the shaders when no program can be created', () => {
		const { gl, context } = makeGl({ program: false })

		expect(createProgram(context, 'v', 'f')).toBeNull()
		expect(gl.deleteShader).toHaveBeenCalledTimes(2)
		expect(gl.attachShader).not.toHaveBeenCalled()
	})

	it('returns null and frees everything when linking fails', () => {
		const { gl, context } = makeGl({ links: false })

		expect(createProgram(context, 'v', 'f')).toBeNull()
		expect(gl.deleteProgram).toHaveBeenCalledWith({ id: 'program' })
		expect(gl.deleteShader).toHaveBeenCalledTimes(2)
		expect(gl.useProgram).not.toHaveBeenCalled()
	})
})
