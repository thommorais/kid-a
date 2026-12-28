import { render } from '@testing-library/react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { Art } from '@journ/reckoner-core'

const useShaderCanvas = vi.fn()

// isolate is off, so another test file may have cached the real module graph. Reset it so the mock applies.
let createArtComponent: typeof import('./create-art-component').createArtComponent
let splitProps: typeof import('./create-art-component').splitProps

beforeAll(async () => {
	vi.resetModules()
	vi.doMock('./use-shader-canvas', () => ({ useShaderCanvas }))
	;({ createArtComponent, splitProps } = await import('./create-art-component'))
})

afterAll(() => {
	vi.doUnmock('./use-shader-canvas')
	vi.resetModules()
})

type Settings = { readonly amount: number; readonly wave: boolean; readonly appearance: 'light' | 'dark' }

const art: Art<Settings> = {
	name: 'Test',
	shader: { vertex: 'v', fragment: 'f', wgsl: { code: '', layout: [] } },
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

	it('hands the shader and the committed scene source to the canvas hook', () => {
		const Test = createArtComponent(art)

		render(<Test amount={7} />)

		const [shader, source] = useShaderCanvas.mock.calls.at(-1) ?? []
		expect(shader).toBe(art.shader)
		expect(source.getScene()).toEqual({ uniforms: { amount: 7, wave: 1 }, call: { primitive: 'points', vertices: 7 } })
	})

	it('names the component after the art', () => {
		expect(createArtComponent(art)).toHaveProperty('displayName', 'Test')
	})
})
