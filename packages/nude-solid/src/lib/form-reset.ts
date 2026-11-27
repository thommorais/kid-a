import { onSettled } from 'solid-js'

const createFormReset = (element: () => { form: HTMLFormElement | null } | undefined, reset: () => void): void => {
	onSettled(() => {
		const form = element()?.form
		if (!form) return
		const controller = new AbortController()
		form.addEventListener(
			'reset',
			event => {
				queueMicrotask(() => {
					if (!event.defaultPrevented && !controller.signal.aborted) reset()
				})
			},
			{ signal: controller.signal },
		)
		return () => controller.abort()
	})
}

export { createFormReset }
