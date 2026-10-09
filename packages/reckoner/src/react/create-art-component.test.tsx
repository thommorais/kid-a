import { render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { Art } from '../domain/art'
import { createArtComponent, splitProps } from './create-art-component'

const useShaderCanvas = vi.hoisted(() => vi.fn())

vi.mock('./use-shader-canvas', () => ({ useShaderCanvas }))

type Settings = { readonly amount: number; readonly wave: boolean; readonly appearance: 'light' | 'dark' }

const art: Art<Settings> = {
	name: 'Test',
	shader: { vertex: 'v', fragment: 'f' },
	defaults: { amount: 3, wave: true, appearance: 'light' },
	uniforms: ({ amount, wave }) => ({ amount, wave: wave ? 1 : 0 }),
	draw: ({ amount }) => ({ primitive: 'points', vertices: amount }),
}

describe('splitProps', () => {
	it('fills missing and undefined settings from the defaults', () => {
		const [settings] = splitProps(art.defaults, { amount: undefined })

		expect(settings).toEqual(art.defaults)
	})

	it('keeps a false value instead of falling back', () => {
		const [settings] = splitProps(art.defaults, { wave: false })

		expect(settings.wave).toBe(false)
	})

	it('leaves everything that is not a setting for the canvas', () => {
		const [, rest] = splitProps(art.defaults, { amount: 9, className: 'art' })

		expect(rest).toEqual({ className: 'art' })
	})
})

describe('createArtComponent', () => {
	it('renders an aria-hidden canvas and forwards canvas props', () => {
		const Test = createArtComponent(art)

		const { container } = render(<Test className='art' data-testid='art' />)

		const canvas = container.querySelector('canvas')
		expect(canvas?.getAttribute('aria-hidden')).toBe('true')
		expect(canvas?.className).toBe('art')
		expect(canvas?.getAttribute('data-testid')).toBe('art')
	})

	it('hands the shader, uniforms and draw call to the canvas hook', () => {
		const Test = createArtComponent(art)

		render(<Test amount={7} />)

		expect(useShaderCanvas).toHaveBeenLastCalledWith(
			art.shader,
			{ amount: 7, wave: 1 },
			{ primitive: 'points', vertices: 7 },
		)
	})

	it('names the component after the art', () => {
		expect(createArtComponent(art)).toHaveProperty('displayName', 'Test')
	})
})
