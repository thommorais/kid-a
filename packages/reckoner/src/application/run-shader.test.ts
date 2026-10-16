import { describe, expect, it, vi } from 'vitest'
import type { Shader } from '../domain/shader'
import type { Environment, PointerSource } from '../ports'
import { runShader } from './run-shader'

const shader: Shader = { vertex: 'v', fragment: 'f' }

const setup = (options: { reduced?: boolean; pointer?: PointerSource } = {}) => {
	const callbacks: ((now: number) => void)[] = []
	const state: {
		change: () => void
		resize: () => void
		visible: (visible: boolean) => void
		wake: () => void
		hold: boolean | null
	} = {
		change: () => undefined,
		resize: () => undefined,
		visible: () => undefined,
		wake: () => undefined,
		hold: null,
	}
	const unwatchResize = vi.fn()
	const unwatchVisibility = vi.fn()
	const unwatchChanges = vi.fn()
	const environment: Environment = {
		renderer: { draw: vi.fn(), dispose: vi.fn() },
		frames: {
			request: vi.fn(callback => callbacks.push(callback)),
			cancel: vi.fn(),
		},
		now: () => 5000,
		reducedMotion: () => options.reduced ?? false,
		openPointer: vi.fn((wake, hold) => {
			state.wake = wake
			state.hold = hold
			return options.pointer as PointerSource
		}),
		watchResize: listener => {
			state.resize = listener
			return unwatchResize
		},
		watchVisibility: listener => {
			state.visible = listener
			return unwatchVisibility
		},
		watchChanges: listener => {
			state.change = listener
			return unwatchChanges
		},
	}
	return { environment, callbacks, state, unwatchResize, unwatchVisibility, unwatchChanges }
}

describe('runShader', () => {
	it('draws one frame at time zero straight away', () => {
		const { environment } = setup()

		runShader(shader, environment)

		expect(environment.renderer.draw).toHaveBeenCalledExactlyOnceWith(0, null)
	})

	it('redraws at the current time when the canvas is resized', () => {
		const { environment, state } = setup()
		runShader(shader, environment)

		state.resize()

		expect(environment.renderer.draw).toHaveBeenLastCalledWith(5, null)
	})

	it('waits for the canvas to be visible before animating', () => {
		const { environment, callbacks, state } = setup()
		runShader(shader, environment)
		expect(callbacks).toHaveLength(0)

		state.visible(true)

		expect(callbacks).toHaveLength(1)
	})

	it('does not animate when reduced motion is preferred', () => {
		const { environment, callbacks, state } = setup({ reduced: true })
		runShader(shader, environment)

		state.visible(true)

		expect(callbacks).toHaveLength(0)
	})

	it('draws each frame in seconds and asks for the next one', () => {
		const { environment, callbacks, state } = setup()
		runShader(shader, environment)
		state.visible(true)

		callbacks[0]?.(2500)

		expect(environment.renderer.draw).toHaveBeenLastCalledWith(2.5, null)
		expect(callbacks).toHaveLength(2)
	})

	it('skips frames that come faster than the frame rate', () => {
		const { environment, callbacks, state } = setup()
		runShader(shader, environment)
		state.visible(true)
		callbacks[0]?.(1000)

		callbacks[1]?.(1010)

		expect(environment.renderer.draw).toHaveBeenCalledTimes(2)
		expect(callbacks).toHaveLength(3)
	})

	it('cancels the frame when it scrolls out of view', () => {
		const { environment, state } = setup()
		runShader(shader, environment)
		state.visible(true)

		state.visible(false)

		expect(environment.frames.cancel).toHaveBeenCalledWith(1)
	})

	it('stops asking for frames when nothing animates and the pointer is idle', () => {
		const { environment, callbacks, state } = setup()
		runShader({ ...shader, animated: false }, environment)
		state.visible(true)

		callbacks[0]?.(100)

		expect(callbacks).toHaveLength(1)
		expect(environment.renderer.draw).toHaveBeenCalledTimes(1)
	})

	it('opens the pointer only for shaders that follow it and passes the hold mode', () => {
		const pointer: PointerSource = { read: () => ({ x: 3, y: 4 }), active: () => true, dispose: vi.fn() }
		const none = setup()
		runShader(shader, none.environment)
		expect(none.environment.openPointer).not.toHaveBeenCalled()

		const held = setup({ pointer })
		runShader({ ...shader, pointer: 'hold' }, held.environment)
		expect(held.state.hold).toBe(true)
		expect(held.environment.renderer.draw).toHaveBeenCalledWith(0, { x: 3, y: 4 })

		const followed = setup({ pointer })
		runShader({ ...shader, pointer: 'follow' }, followed.environment)
		expect(followed.state.hold).toBe(false)
	})

	it('keeps drawing a still picture while the pointer is active, and starts when it wakes', () => {
		const pointer: PointerSource = { read: () => ({ x: 1, y: 1 }), active: () => true, dispose: vi.fn() }
		const { environment, callbacks, state } = setup({ pointer })
		runShader({ ...shader, animated: false, pointer: 'hold' }, environment)

		state.wake()
		callbacks[0]?.(100)

		expect(environment.renderer.draw).toHaveBeenCalledTimes(2)
		expect(callbacks).toHaveLength(2)
	})

	it('releases everything on dispose', () => {
		const pointer: PointerSource = { read: () => ({ x: 0, y: 0 }), active: () => false, dispose: vi.fn() }
		const { environment, state, unwatchResize, unwatchVisibility, unwatchChanges } = setup({ pointer })
		const dispose = runShader({ ...shader, pointer: 'follow' }, environment)
		state.visible(true)

		dispose()

		expect(environment.frames.cancel).toHaveBeenCalledWith(1)
		expect(pointer.dispose).toHaveBeenCalledTimes(1)
		expect(unwatchResize).toHaveBeenCalledTimes(1)
		expect(unwatchVisibility).toHaveBeenCalledTimes(1)
		expect(unwatchChanges).toHaveBeenCalledTimes(1)
	})

	it('coalesces static scene changes into one draw without starting animation', () => {
		const { environment, callbacks, state } = setup()
		runShader({ ...shader, animated: false }, environment)
		state.change()
		state.change()
		expect(callbacks).toHaveLength(1)
		callbacks[0]?.(1000)
		expect(environment.renderer.draw).toHaveBeenCalledTimes(2)
		expect(callbacks).toHaveLength(1)
	})
})
