import { onSettled } from 'solid-js'

export function createPageLeave(onLeave: () => void) {
	onSettled(() => {
		const target = document.documentElement
		target.addEventListener('mouseleave', onLeave)
		return () => target.removeEventListener('mouseleave', onLeave)
	})
}
