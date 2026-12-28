import { frameAction, minGapOf } from '../domain/frame-policy'
import { type Playback, SHADER_DEFAULTS } from '../domain/shader'
import type { Environment, PointerSource } from '../ports'

const runShader = (shader: Playback, environment: Environment): (() => void) => {
	const { renderer, frames, now, reducedMotion, openPointer, watchResize, watchVisibility, watchChanges } = environment
	const { animated, frameRate } = { ...SHADER_DEFAULTS, ...shader }
	const minGap = minGapOf(frameRate)

	let handle = 0
	let lastTick = -Infinity
	let lastDraw = 0
	let visible = true
	let dirty = false

	const draw = (at = 0): void => {
		const pointer = source?.read((at - lastDraw) / 1000) ?? null
		lastDraw = at
		renderer.draw(at / 1000, pointer)
	}

	const tick = (at: number): void => {
		handle = 0
		if (!visible) return
		const action = reducedMotion()
			? 'stop'
			: frameAction({
					animated,
					interactive: source?.active() ?? false,
					now: at,
					lastTick,
					minGap,
				})
		if (action !== 'stop') handle = frames.request(tick)
		if (dirty || action === 'draw') {
			dirty = false
			lastTick = at
			draw(at)
		}
	}

	const start = (): void => {
		if (visible && handle === 0 && !reducedMotion()) handle = frames.request(tick)
	}

	const stop = (): void => {
		frames.cancel(handle)
		handle = 0
	}

	const invalidate = (): void => {
		dirty = true
		if (visible && handle === 0) handle = frames.request(tick)
	}
	const source: PointerSource | null = shader.pointer
		? openPointer(shader.pointer === 'drag' ? invalidate : start, shader.pointer)
		: null

	draw()
	const unwatchResize = watchResize(() => draw(now()))
	const unwatchChanges = watchChanges?.(invalidate)
	const unwatchVisibility = watchVisibility(next => {
		visible = next
		if (!visible) stop()
		else if (dirty) invalidate()
		else start()
	})

	return () => {
		stop()
		source?.dispose()
		unwatchResize()
		unwatchVisibility()
		unwatchChanges?.()
	}
}

export { runShader }
