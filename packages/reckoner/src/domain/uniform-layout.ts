import type { Uniform, Uniforms } from './shader'

type Placed = { readonly end: number; readonly fields: readonly (readonly [number, Uniform])[] }

const alignTo = (offset: number, alignment: number): number => Math.ceil(offset / alignment) * alignment

const valueOf = (values: Uniforms, name: string): Uniform => {
	const value = values[name]
	if (value === undefined) throw new Error(`Uniform ${name} has no value`)
	return value
}

const packUniforms = (layout: readonly string[], values: Uniforms): Float32Array => {
	const { end, fields } = layout.reduce<Placed>(
		(placed, name) => {
			const value = valueOf(values, name)
			const size = typeof value === 'number' ? 1 : 2
			const offset = alignTo(placed.end, size)
			return { end: offset + size, fields: [...placed.fields, [offset, value]] }
		},
		{ end: 0, fields: [] },
	)
	const packed = new Float32Array(alignTo(end, 4))
	for (const [offset, value] of fields) packed.set(typeof value === 'number' ? [value] : value, offset)
	return packed
}

export { packUniforms }
