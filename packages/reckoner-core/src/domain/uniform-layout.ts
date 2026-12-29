import type { Uniform, Uniforms } from './shader'

const alignTo = (offset: number, alignment: number): number => Math.ceil(offset / alignment) * alignment

const valueOf = (values: Uniforms, name: string): Uniform => {
	const value = values[name]
	if (value === undefined) throw new Error(`Uniform ${name} has no value`)
	return value
}

// The declaration and field sizes are fixed for the lifetime of a pipeline.
// Reuse the offsets and staging array instead of allocating them every frame.
const createUniformWriter = (layout: readonly string[], initial: Uniforms): ((values: Uniforms) => Float32Array) => {
	let end = 0
	const fields = layout.map(name => {
		const size = typeof valueOf(initial, name) === 'number' ? 1 : 2
		const offset = alignTo(end, size)
		end = offset + size
		return { name, offset }
	})
	const packed = new Float32Array(alignTo(end, 4))
	return values => {
		for (const { name, offset } of fields) {
			const value = valueOf(values, name)
			if (typeof value === 'number') packed[offset] = value
			else packed.set(value, offset)
		}
		return packed
	}
}

export { createUniformWriter }
