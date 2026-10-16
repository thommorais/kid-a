import { describe, expect, it } from 'vitest'
import { chaoticCircles } from '../domain/arts/chaotic-circles'
import { chaoticCirclesWgsl } from '../domain/arts/chaotic-circles-wgsl'
import type { Scene } from '../ports'
import { createSceneTransition } from './scene-transition'

describe.each([chaoticCircles, chaoticCirclesWgsl])('$name transitions', art => {
	const scene = (noise: number, circles: number): Scene => {
		const settings = { ...art.defaults, noise, circles }
		return { uniforms: art.uniforms(settings), call: art.draw(settings) }
	}

	it('starts with the requested settings and eases to the exact target in 400ms', () => {
		const initial = scene(0.2, 10)
		const target = scene(0.8, 21)
		const transition = createSceneTransition(initial, art.transition)
		expect(transition.sample(0)).toBe(initial)
		transition.set(target, 1)
		expect(transition.sample(1)).toEqual(initial)
		const halfway = transition.sample(1.2)
		expect(halfway.uniforms.noise).toBeCloseTo(0.5)
		expect(halfway.uniforms.circles).toBeCloseTo(15.5)
		expect(halfway.call.instances).toBe(16)
		expect(transition.sample(1.4)).toBe(target)
	})

	it('retains outgoing circles until their opacity reaches zero', () => {
		const transition = createSceneTransition(scene(0.2, 10), art.transition)
		const empty = scene(0.2, 0)
		transition.set(empty, 1)
		expect(transition.sample(1).call.instances).toBe(10)
		expect(transition.sample(1.2).call.instances).toBeGreaterThan(0)
		expect(transition.sample(1.4)).toBe(empty)
	})

	it('reverses an in-progress update from its current values without jumping', () => {
		const transition = createSceneTransition(scene(0.2, 10), art.transition)
		transition.set(scene(0.8, 30), 1)
		const before = transition.sample(1.1)
		const target = scene(0, 0)
		transition.set(target, 1.1)
		expect(transition.sample(1.1)).toEqual(before)
		expect(transition.sample(1.6)).toBe(target)
	})

	it('applies reduced-motion updates immediately and keeps them settled', () => {
		const transition = createSceneTransition(scene(0.2, 10), art.transition)
		const target = scene(0.8, 30)
		transition.set(target, 1)
		expect(transition.sample(1.1, true)).toBe(target)
		expect(transition.sample(1.2)).toEqual(target)
	})
})
