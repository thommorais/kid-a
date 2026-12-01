import { createSignal } from 'solid-js'
import { createDidUpdate } from './create-did-update'

export type DisclosureOptions = { onOpen?: () => void; onClose?: () => void }

export function createDisclosure(initial = false, options: DisclosureOptions = {}) {
	const [opened, set] = createSignal(initial)
	createDidUpdate(opened, open => {
		if (open) options.onOpen?.()
		else options.onClose?.()
	})
	return [
		opened,
		{ set, open: () => set(true), close: () => set(false), toggle: () => set(current => !current) },
	] as const
}
