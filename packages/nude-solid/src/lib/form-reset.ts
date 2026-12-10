import { onSettled } from 'solid-js'
import { makeEventListener } from './event-listener.js'

const createFormReset = (element: () => { form: HTMLFormElement | null } | undefined, reset: () => void): void => {
	onSettled(() => {
		const form = element()?.form
		if (!form) return
		let removed = false
		const stop = makeEventListener(form, 'reset', event => {
			queueMicrotask(() => {
				if (!event.defaultPrevented && !removed) reset()
			})
		})
		return () => {
			removed = true
			stop()
		}
	})
}

export { createFormReset }
