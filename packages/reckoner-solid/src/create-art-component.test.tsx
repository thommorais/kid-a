import { mountArt } from '@journ/reckoner-core'
import { render, type JSX } from '@solidjs/web'
import { createSignal, flush } from 'solid-js'
import { afterEach, expect, it, vi } from 'vitest'
import {
	ChaoticCircles,
	MeshWave,
	MolnarInterruptions,
	NoiseCircle,
	Orrery,
	Sticks,
	Topographic,
	Triangles,
} from './index.js'

vi.mock('@journ/reckoner-core', async importOriginal => ({
	...(await importOriginal<typeof import('@journ/reckoner-core')>()),
	mountArt: vi.fn(() => vi.fn()),
}))

const mount = vi.mocked(mountArt)
let dispose: () => void
const renderArt = (component: () => JSX.Element) => {
	const host = document.createElement('div')
	dispose = render(component, host)
	flush()
	return host
}

afterEach(() => {
	dispose()
	flush()
	mount.mockClear()
})

it.each([ChaoticCircles, MeshWave, MolnarInterruptions, NoiseCircle, Orrery, Sticks, Topographic, Triangles])(
	'mounts $displayName with both shaders and releases it',
	Art => {
		const host = renderArt(() => <Art />)
		const [canvas, shader] = mount.mock.calls[0]!
		expect(canvas).toBe(host.querySelector('canvas'))
		expect(canvas.getAttribute('aria-hidden')).toBe('true')
		expect(shader.wgsl.code).toContain('@vertex')
		expect(shader.vertex).toContain('#version 300 es')
		dispose()
		flush()
		expect(mount.mock.results[0]?.value).toHaveBeenCalledOnce()
	},
)

it('updates settings and canvas attributes without remounting the renderer', () => {
	const [noise, setNoise] = createSignal<number | undefined>(0)
	const ref = vi.fn()
	const host = renderArt(() => <ChaoticCircles noise={noise()} class={noise() === 0 ? 'still' : 'moving'} ref={ref} />)
	const [, , source] = mount.mock.calls[0]!
	const canvas = host.querySelector('canvas')!
	expect(ref).toHaveBeenCalledWith(canvas)
	expect(canvas.hasAttribute('noise')).toBe(false)
	expect(canvas.className).toBe('still')
	expect(source.getScene().uniforms.noise).toBe(0)
	setNoise(undefined)
	flush()
	expect(source.getScene().uniforms.noise).toBe(0.205)
	expect(canvas.className).toBe('moving')
	expect(mount).toHaveBeenCalledOnce()
})

it('keeps the current scene and props on a fresh WebGL canvas after GPU failure', () => {
	const host = renderArt(() => <Orrery particles={42} data-testid='sky' />)
	const [first, , source, , fallback] = mount.mock.calls[0]!
	fallback!()
	flush()
	const [second, , next, , retry] = mount.mock.calls[1]!
	expect(second).not.toBe(first)
	expect(second).toBe(host.querySelector('[data-testid=sky]'))
	expect(next).toBe(source)
	expect(next.getScene().call.vertices).toBe(44)
	expect(retry).toBeUndefined()
	expect(mount.mock.results[0]?.value).toHaveBeenCalledOnce()
})

it('releases the old store and restores prop values when disconnected', () => {
	const unsubscribe = vi.fn()
	const store = { getState: () => ({ noise: 0.8 }), subscribe: vi.fn(() => unsubscribe) }
	const [active, setActive] = createSignal(true)
	renderArt(() => <NoiseCircle noise={0.3} store={active() ? store : undefined} />)
	const [, , source] = mount.mock.calls[0]!
	expect(source.getScene().uniforms.noise).toBe(0.8)
	setActive(false)
	flush()
	expect(unsubscribe).toHaveBeenCalledOnce()
	expect(source.getScene().uniforms.noise).toBe(0.3)
})
