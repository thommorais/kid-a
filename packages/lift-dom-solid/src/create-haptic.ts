import { logger } from './lib/logger'
import { tryCatchSync } from '@journ/fitter-happier/try-catch'
import { isServerSide } from './lib/env'
import { onCleanup } from 'solid-js'

type Duration = number | number[]

const supportsVibrate = (): boolean => typeof navigator !== 'undefined' && 'vibrate' in navigator

const supportsIOSSwitch = (): boolean => {
	if (typeof document === 'undefined') {
		return false
	}

	const result = tryCatchSync(() => {
		const input = document.createElement('input')
		input.setAttribute('switch', '')
		return input.getAttribute('switch') !== null
	})

	return result.success && result.data
}

const supportsHaptics: boolean = !isServerSide() && (supportsVibrate() || supportsIOSSwitch())

const logFailure = (label: string, fn: () => void): void => {
	const result = tryCatchSync(fn)
	if (!result.success) {
		logger.error(label, result.error)
	}
}

const appendHidden = <K extends keyof HTMLElementTagNameMap>(tag: K): HTMLElementTagNameMap[K] => {
	const element = document.createElement(tag)
	Object.assign(element.style, { position: 'absolute', opacity: '0', pointerEvents: 'none' })
	document.body.appendChild(element)
	return element
}

const triggerIOSHaptic = (): void =>
	logFailure('Error triggering iOS haptic:', () => {
		const id = `_h${Math.random().toString(36).slice(2)}`

		const input = appendHidden('input')
		input.type = 'checkbox'
		input.id = id
		input.setAttribute('switch', '')

		const label = appendHidden('label')
		label.htmlFor = id

		label.click()

		label.remove()
		input.remove()
	})

export function createHaptic() {
	const timers = new Set<ReturnType<typeof setTimeout>>()
	onCleanup(() => {
		for (const timer of timers) clearTimeout(timer)
	})
	return (duration: Duration = 50) => {
		if (isServerSide()) return
		if (supportsVibrate()) {
			navigator.vibrate(duration)
		} else if (Array.isArray(duration)) {
			for (const delay of duration) {
				const timer = setTimeout(
					() => {
						timers.delete(timer)
						triggerIOSHaptic()
					},
					Math.max(delay, 101),
				)
				timers.add(timer)
			}
		} else triggerIOSHaptic()
	}
}

export function createHapticsError() {
	const trigger = createHaptic()
	return () =>
		logFailure('Error triggering error haptic:', () => {
			if (supportsVibrate()) trigger([40, 60, 40, 60, 40, 60, 40])
			else {
				trigger()
				trigger([101, 200, 300])
			}
		})
}

export function createHapticsConfirm() {
	const trigger = createHaptic()
	return () => logFailure('Error triggering confirm haptic:', () => trigger([100]))
}
export { supportsHaptics }
