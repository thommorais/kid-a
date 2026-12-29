import { prefersReducedMotion } from '@journ/lift/prefers-reduced-motion'
import { act, render } from '@testing-library/react'
import { Profiler, StrictMode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ChaoticCircles } from './chaotic-circles'
import { create } from './store'

vi.mock('@journ/lift/prefers-reduced-motion', () => ({ prefersReducedMotion: vi.fn(() => false) }))

type Observer = {
	callback: ResizeObserverCallback
	observe: ReturnType<typeof vi.fn>
	disconnect: ReturnType<typeof vi.fn>
}

const observers: Observer[] = []

type Visibility = {
	callback: IntersectionObserverCallback
	observe: ReturnType<typeof vi.fn>
	disconnect: ReturnType<typeof vi.fn>
}

const visibility: Visibility[] = []

class IntersectionObserverStub {
	observe = vi.fn()
	disconnect = vi.fn()
	constructor(public callback: IntersectionObserverCallback) {
		visibility.push(this)
	}
}

const show = (isIntersecting: boolean): void => {
	visibility.at(-1)?.callback([{ isIntersecting } as IntersectionObserverEntry], visibility.at(-1) as never)
}

class ResizeObserverStub {
	observe = vi.fn()
	disconnect = vi.fn()
	constructor(public callback: ResizeObserverCallback) {
		observers.push(this)
	}
}

const makeGl = () => {
	let shaderCount = 0
	const locations = new Map<string, { name: string }>()
	const gl = {
		VERTEX_SHADER: 1,
		FRAGMENT_SHADER: 2,
		COMPILE_STATUS: 3,
		LINK_STATUS: 4,
		BLEND: 5,
		ONE: 6,
		ONE_MINUS_SRC_ALPHA: 7,
		LINE_STRIP: 8,
		COLOR_BUFFER_BIT: 9,
		createShader: vi.fn(() => ({ id: ++shaderCount })),
		shaderSource: vi.fn(),
		compileShader: vi.fn(),
		getShaderParameter: vi.fn(() => true),
		deleteShader: vi.fn(),
		createProgram: vi.fn(() => ({ id: 'program' })),
		attachShader: vi.fn(),
		linkProgram: vi.fn(),
		getProgramParameter: vi.fn(() => true),
		useProgram: vi.fn(),
		deleteProgram: vi.fn(),
		enable: vi.fn(),
		blendFunc: vi.fn(),
		getUniformLocation: vi.fn((_program: unknown, name: string) => {
			const location = locations.get(name) ?? { name }
			locations.set(name, location)
			return location
		}),
		viewport: vi.fn(),
		uniform1f: vi.fn(),
		uniform2f: vi.fn(),
		clearColor: vi.fn(),
		clear: vi.fn(),
		drawArraysInstanced: vi.fn(),
	}
	return gl
}

type FakeGl = ReturnType<typeof makeGl>

const uniform1f = (gl: FakeGl, name: string) => {
	const calls = gl.uniform1f.mock.calls.filter(([location]) => (location as { name: string }).name === name)
	return calls.at(-1)?.[1]
}

let gl: FakeGl
let getContext: ReturnType<typeof vi.spyOn>
let requestFrame: ReturnType<typeof vi.fn>
let cancelFrame: ReturnType<typeof vi.fn>

beforeEach(() => {
	vi.spyOn(performance, 'now').mockReturnValue(0)
	observers.length = 0
	visibility.length = 0
	gl = makeGl()
	getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(gl as never)
	Object.defineProperty(HTMLCanvasElement.prototype, 'clientWidth', { configurable: true, get: () => 300.4 })
	Object.defineProperty(HTMLCanvasElement.prototype, 'clientHeight', { configurable: true, get: () => 200.6 })
	requestFrame = vi.fn(() => 42)
	cancelFrame = vi.fn()
	vi.stubGlobal('ResizeObserver', ResizeObserverStub)
	vi.stubGlobal('IntersectionObserver', IntersectionObserverStub)
	vi.stubGlobal('requestAnimationFrame', requestFrame)
	vi.stubGlobal('cancelAnimationFrame', cancelFrame)
	vi.mocked(prefersReducedMotion).mockReturnValue(false)
})

afterEach(() => {
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
	Reflect.deleteProperty(HTMLCanvasElement.prototype, 'clientWidth')
	Reflect.deleteProperty(HTMLCanvasElement.prototype, 'clientHeight')
})

describe('ChaoticCircles element', () => {
	it('renders an aria-hidden canvas', () => {
		const { container } = render(<ChaoticCircles />)

		const canvas = container.querySelector('canvas')
		expect(canvas).not.toBeNull()
		expect(canvas?.getAttribute('aria-hidden')).toBe('true')
	})

	it('forwards className, style and other canvas props', () => {
		const { container } = render(<ChaoticCircles className='art' style={{ width: 10 }} data-testid='art' />)

		const canvas = container.querySelector('canvas')
		expect(canvas?.className).toBe('art')
		expect(canvas?.style.width).toBe('10px')
		expect(canvas?.getAttribute('data-testid')).toBe('art')
	})

	it('forwards refs without replacing the renderer ref', () => {
		const ref = { current: null }
		const { container } = render(<ChaoticCircles ref={ref} />)
		expect(ref.current).toBe(container.querySelector('canvas'))
		expect(gl.drawArraysInstanced).toHaveBeenCalledOnce()
	})

	it('adds no inline style or class of its own', () => {
		const { container } = render(<ChaoticCircles />)

		const canvas = container.querySelector('canvas')
		expect(canvas?.getAttribute('class')).toBeNull()
		expect(canvas?.getAttribute('style')).toBeNull()
	})
})

describe('ChaoticCircles without WebGL', () => {
	it('renders and draws nothing when the context is unavailable', () => {
		getContext.mockReturnValue(null)

		expect(() => render(<ChaoticCircles />)).not.toThrow()
		expect(requestFrame).not.toHaveBeenCalled()
		expect(observers).toHaveLength(0)
	})

	it('stops when the shaders do not compile', () => {
		gl.getShaderParameter.mockReturnValue(false)

		render(<ChaoticCircles />)

		expect(gl.drawArraysInstanced).not.toHaveBeenCalled()
		expect(requestFrame).not.toHaveBeenCalled()
	})
})

describe('ChaoticCircles drawing', () => {
	it('asks for a webgl2 context with alpha and antialiasing', () => {
		render(<ChaoticCircles />)

		expect(getContext).toHaveBeenCalledWith('webgl2', {
			alpha: true,
			antialias: true,
			depth: false,
			stencil: false,
			powerPreference: 'low-power',
			premultipliedAlpha: true,
		})
	})

	it('enables premultiplied alpha blending', () => {
		render(<ChaoticCircles />)

		expect(gl.enable).toHaveBeenCalledWith(gl.BLEND)
		expect(gl.blendFunc).toHaveBeenCalledWith(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
	})

	it('sizes the canvas to its rounded client size', () => {
		const { container } = render(<ChaoticCircles />)

		const canvas = container.querySelector('canvas')
		expect(canvas?.width).toBe(300)
		expect(canvas?.height).toBe(201)
		expect(gl.viewport).toHaveBeenCalledWith(0, 0, 300, 201)
		expect(gl.uniform2f).toHaveBeenCalledWith({ name: 'resolution' }, 300, 201)
	})

	it('never sizes the canvas below one pixel', () => {
		Object.defineProperty(HTMLCanvasElement.prototype, 'clientWidth', { configurable: true, get: () => 0 })
		Object.defineProperty(HTMLCanvasElement.prototype, 'clientHeight', { configurable: true, get: () => 0 })

		render(<ChaoticCircles />)

		expect(gl.viewport).toHaveBeenCalledWith(0, 0, 1, 1)
	})

	it('draws 83 circles of 257 vertices with the default props', () => {
		render(<ChaoticCircles />)

		expect(gl.drawArraysInstanced).toHaveBeenCalledWith(gl.LINE_STRIP, 0, 257, 83)
		expect(uniform1f(gl, 'noise')).toBe(0.205)
		expect(uniform1f(gl, 'seed')).toBe(1)
	})

	it('passes circles, noise and seed through', () => {
		render(<ChaoticCircles circles={12} noise={0.5} seed={9} />)

		expect(gl.drawArraysInstanced).toHaveBeenCalledWith(gl.LINE_STRIP, 0, 257, 12)
		expect(uniform1f(gl, 'noise')).toBe(0.5)
		expect(uniform1f(gl, 'seed')).toBe(9)
	})

	it('rounds a fractional circle count', () => {
		render(<ChaoticCircles circles={4.6} />)

		expect(gl.drawArraysInstanced).toHaveBeenCalledWith(gl.LINE_STRIP, 0, 257, 5)
	})

	it('draws no circles for a negative count', () => {
		render(<ChaoticCircles circles={-3} />)

		expect(gl.drawArraysInstanced).toHaveBeenCalledWith(gl.LINE_STRIP, 0, 257, 0)
	})

	it('clears to transparent before each draw', () => {
		render(<ChaoticCircles />)

		expect(gl.clearColor).toHaveBeenCalledWith(0, 0, 0, 0)
		expect(gl.clear).toHaveBeenCalledWith(gl.COLOR_BUFFER_BIT)
	})

	it('draws black ink for the light appearance', () => {
		render(<ChaoticCircles />)

		expect(uniform1f(gl, 'tone')).toBe(0)
	})

	it('draws white ink for the dark appearance', () => {
		render(<ChaoticCircles appearance='dark' />)

		expect(uniform1f(gl, 'tone')).toBe(1)
	})

	it('starts the first frame at time zero', () => {
		render(<ChaoticCircles />)

		expect(uniform1f(gl, 'time')).toBe(0)
	})
})

describe('ChaoticCircles animation', () => {
	it('schedules animation frames and advances time in seconds', () => {
		render(<ChaoticCircles />)
		expect(requestFrame).not.toHaveBeenCalled()
		show(true)
		expect(requestFrame).toHaveBeenCalledTimes(1)

		const tick = requestFrame.mock.calls[0]?.[0] as (now: number) => void
		tick(2500)

		expect(uniform1f(gl, 'time')).toBe(2.5)
		expect(requestFrame).toHaveBeenCalledTimes(2)
	})

	it('stops animating while scrolled out of view', () => {
		render(<ChaoticCircles />)
		show(true)

		show(false)

		expect(cancelFrame).toHaveBeenCalledWith(42)
	})

	it('draws one still frame and no animation when reduced motion is preferred', () => {
		vi.mocked(prefersReducedMotion).mockReturnValue(true)

		render(<ChaoticCircles />)
		show(true)

		expect(gl.drawArraysInstanced).toHaveBeenCalledTimes(1)
		expect(requestFrame).not.toHaveBeenCalled()
	})

	it('redraws when the canvas is resized', () => {
		vi.mocked(prefersReducedMotion).mockReturnValue(true)
		render(<ChaoticCircles />)
		expect(observers).toHaveLength(1)
		expect(observers[0]?.observe).toHaveBeenCalledTimes(1)

		observers[0]?.callback([], observers[0] as never)

		expect(gl.drawArraysInstanced).toHaveBeenCalledTimes(2)
	})
})

describe('ChaoticCircles lifecycle', () => {
	it('cancels the frame, disconnects and frees the program on unmount', () => {
		const { unmount } = render(<ChaoticCircles />)
		show(true)

		unmount()

		expect(cancelFrame).toHaveBeenCalledWith(42)
		expect(observers[0]?.disconnect).toHaveBeenCalledTimes(1)
		expect(visibility[0]?.disconnect).toHaveBeenCalledTimes(1)
		expect(gl.deleteProgram).toHaveBeenCalledTimes(1)
		expect(gl.deleteShader).toHaveBeenCalledTimes(2)
	})

	it('updates a prop without rebuilding the program', () => {
		const { rerender } = render(<ChaoticCircles circles={10} />)
		expect(gl.createProgram).toHaveBeenCalledTimes(1)

		rerender(<ChaoticCircles circles={20} />)

		const tick = requestFrame.mock.calls.at(-1)?.[0] as (now: number) => void
		tick(1000)
		expect(gl.createProgram).toHaveBeenCalledTimes(1)
		expect(gl.deleteProgram).not.toHaveBeenCalled()
		expect(gl.drawArraysInstanced).toHaveBeenLastCalledWith(gl.LINE_STRIP, 0, 257, 20)
	})

	it('keeps the same program when only unrelated props change', () => {
		const { rerender } = render(<ChaoticCircles className='a' />)

		rerender(<ChaoticCircles className='b' />)

		expect(gl.createProgram).toHaveBeenCalledTimes(1)
		expect(gl.deleteProgram).not.toHaveBeenCalled()
	})
})

describe('ChaoticCircles store', () => {
	const flushFrame = (time = 1000) => {
		const callback = requestFrame.mock.calls.at(-1)?.[0] as (now: number) => void
		act(() => callback(time))
	}

	it('eases store changes over animation frames without rebuilding the program', () => {
		const store = create({ noise: 0.2, circles: 10 })
		render(<ChaoticCircles store={store} />)
		show(true)
		vi.mocked(performance.now).mockReturnValue(100)
		act(() => store.assign({ noise: 0.8, circles: 21 }))
		flushFrame(100)
		expect(uniform1f(gl, 'noise')).toBe(0.2)
		flushFrame(300)
		expect(uniform1f(gl, 'noise')).toBeCloseTo(0.5)
		expect(uniform1f(gl, 'circles')).toBeCloseTo(15.5)
		expect(gl.drawArraysInstanced).toHaveBeenLastCalledWith(gl.LINE_STRIP, 0, 257, 16)
		flushFrame(500)
		expect(uniform1f(gl, 'noise')).toBe(0.8)
		expect(gl.drawArraysInstanced).toHaveBeenLastCalledWith(gl.LINE_STRIP, 0, 257, 21)
		expect(gl.createProgram).toHaveBeenCalledTimes(1)
	})

	it('updates uniforms and instance counts without rendering React or compiling again', () => {
		const store = create({ noise: 0.3, circles: 10 })
		const rendered = vi.fn()
		const committed = vi.fn()
		const Scene = () => {
			rendered()
			return <ChaoticCircles store={store} />
		}
		const { container } = render(
			<Profiler id='canvas' onRender={committed}>
				<Scene />
			</Profiler>,
		)
		expect(container.querySelector('canvas')?.hasAttribute('store')).toBe(false)
		expect(uniform1f(gl, 'noise')).toBe(0.3)
		act(() => store.assign({ noise: 0.7, circles: 25 }))
		expect(requestFrame).toHaveBeenCalledTimes(1)
		flushFrame()
		expect(uniform1f(gl, 'noise')).toBe(0.7)
		expect(gl.drawArraysInstanced).toHaveBeenLastCalledWith(gl.LINE_STRIP, 0, 257, 25)
		expect(rendered).toHaveBeenCalledTimes(1)
		expect(committed).toHaveBeenCalledTimes(1)
		expect(gl.createProgram).toHaveBeenCalledTimes(1)
		expect(gl.getUniformLocation.mock.calls.filter(([, name]) => name === 'noise')).toHaveLength(1)
	})

	it('uses store values over props and falls back when a setting becomes undefined', () => {
		const store = create<{ noise?: number }>({ noise: 0.8 })
		render(<ChaoticCircles store={store} noise={0.4} circles={12} />)
		expect(uniform1f(gl, 'noise')).toBe(0.8)
		act(() => store.setState('noise', undefined))
		flushFrame()
		expect(uniform1f(gl, 'noise')).toBe(0.4)
		expect(gl.drawArraysInstanced).toHaveBeenLastCalledWith(gl.LINE_STRIP, 0, 257, 12)
	})

	it('redraws a single frame for store updates with reduced motion', () => {
		vi.mocked(prefersReducedMotion).mockReturnValue(true)
		const store = create({ noise: 0.3 })
		render(<ChaoticCircles store={store} />)
		act(() => {
			store.setState('noise', 0.5)
			store.setState('noise', 0.6)
		})
		expect(requestFrame).toHaveBeenCalledTimes(1)
		flushFrame()
		expect(uniform1f(gl, 'noise')).toBe(0.6)
		expect(gl.drawArraysInstanced).toHaveBeenCalledTimes(2)
		expect(requestFrame).toHaveBeenCalledTimes(1)
	})

	it('defers hidden updates until visible again', () => {
		const store = create({ noise: 0.3 })
		render(<ChaoticCircles store={store} />)
		show(false)
		act(() => store.setState('noise', 0.9))
		expect(requestFrame).not.toHaveBeenCalled()
		show(true)
		flushFrame()
		expect(uniform1f(gl, 'noise')).toBe(0.9)
	})

	it('switches stores and removes the old subscription without recreating the renderer', () => {
		const first = create({ noise: 0.3 })
		const second = create({ noise: 0.6 })
		const { rerender, unmount } = render(<ChaoticCircles store={first} />)
		rerender(<ChaoticCircles store={second} />)
		flushFrame()
		expect(uniform1f(gl, 'noise')).toBe(0.6)
		expect(gl.createProgram).toHaveBeenCalledTimes(1)
		show(false)
		requestFrame.mockClear()
		first.setState('noise', 0.9)
		show(true)
		flushFrame()
		expect(uniform1f(gl, 'noise')).toBe(0.6)
		unmount()
		requestFrame.mockClear()
		second.setState('noise', 0.9)
		expect(requestFrame).not.toHaveBeenCalled()
	})

	it('survives StrictMode setup and cleanup', () => {
		const store = create({ noise: 0.3 })
		const { unmount } = render(
			<StrictMode>
				<ChaoticCircles store={store} />
			</StrictMode>,
		)
		act(() => store.setState('noise', 0.8))
		flushFrame()
		expect(uniform1f(gl, 'noise')).toBe(0.8)
		unmount()
		expect(gl.deleteProgram).toHaveBeenCalledTimes(gl.createProgram.mock.calls.length)
	})
})
