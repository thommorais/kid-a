type GlProgram = {
	program: WebGLProgram
	dispose: () => void
}

const compileShader = (gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null => {
	const shader = gl.createShader(type)
	if (!shader) return null

	gl.shaderSource(shader, source)
	gl.compileShader(shader)
	if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader

	gl.deleteShader(shader)
	return null
}

const createProgram = (gl: WebGL2RenderingContext, vertexSource: string, fragmentSource: string): GlProgram | null => {
	const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexSource)
	const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource)
	const program = gl.createProgram()

	const dispose = (): void => {
		gl.deleteProgram(program)
		if (vertexShader) gl.deleteShader(vertexShader)
		if (fragmentShader) gl.deleteShader(fragmentShader)
	}

	if (!vertexShader || !fragmentShader || !program) {
		dispose()
		return null
	}

	gl.attachShader(program, vertexShader)
	gl.attachShader(program, fragmentShader)
	gl.linkProgram(program)

	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		dispose()
		return null
	}

	gl.useProgram(program)
	return { program, dispose }
}

export { createProgram }

export type { GlProgram }
