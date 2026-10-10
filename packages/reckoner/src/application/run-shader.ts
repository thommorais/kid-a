import { frameAction, minGapOf } from '../domain/frame-policy'
import { type Playback, SHADER_DEFAULTS } from '../domain/shader'
import type { Environment, PointerSource } from '../ports'

const runShader = (shader: Playback, environment: Environment): (() => void) => {
	const { renderer, frames, now, reducedMotion, openPointer, watchResize, watchVisibility } = environment
	const { animated, frameRate } = { ...SHADER_DEFAULTS, ...shader }
	const minGap = minGapOf(frameRate)

	let handle = 0
	let lastTick = -Infinity
	let lastDraw = 0

	const draw = (at = 0): void => {
		const pointer = source?.read((at - lastDraw) / 1000) ?? null
		lastDraw = at
		renderer.draw(at / 1000, pointer)
	}

	const tick = (at: number): void => {
		const action = frameAction({
			animated,
			interactive: source?.active() ?? false,
			now: at,
			lastTick,
			minGap,
		})
		if (action === 'stop') {
			handle = 0
			return
		}
		handle = frames.request(tick)
		if (action === 'skip') return
		lastTick = at
		draw(at)
	}

	const start = (): void => {
		if (handle === 0 && !reducedMotion()) handle = frames.request(tick)
	}

	const stop = (): void => {
		frames.cancel(handle)
		handle = 0
	}

	const source: PointerSource | null = shader.pointer ? openPointer(start, shader.pointer === 'hold') : null

	draw()
	const unwatchResize = watchResize(() => draw(now()))
	const unwatchVisibility = watchVisibility(visible => (visible ? start() : stop()))

	return () => {
		stop()
		source?.dispose()
		unwatchResize()
		unwatchVisibility()
	}
}

export { runShader }
