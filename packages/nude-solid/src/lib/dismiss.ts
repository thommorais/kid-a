import { createEffect, onCleanup, untrack, type Accessor } from 'solid-js'
import { makeEventListener } from './event-listener.js'
import { closeDescendants, findLayer, pushLayer, refreshCloseWatcher, type Layer } from './layers.js'

type DismissInput = {
	open: Accessor<boolean>
	present: Accessor<boolean>
	exiting: Accessor<boolean>
	element: () => HTMLElement | undefined
	anchor?: Accessor<HTMLElement | undefined>
	onDismiss: () => void
	escape?: Accessor<'dismiss' | 'native' | 'pass'>
	outsidePress?: boolean
	replaces?: Accessor<boolean>
	replaceable?: boolean
	syncNativeClose?: boolean
}

const createDismissLayer = (input: DismissInput): void => {
	let layer: Layer | undefined
	let pop: (() => void) | undefined
	const anchor = () => (input.anchor ? untrack(input.anchor) : undefined)

	const dismissKeepingFocus = () => {
		const active = document.activeElement
		input.onDismiss()
		if (!active || active === document.body) anchor()?.focus({ preventScroll: true })
	}

	const returnFocusAfterPress = () => {
		const active = document.activeElement
		const restore = !active || active === document.body || !!input.element()?.contains(active)
		input.onDismiss()
		if (!restore) return
		setTimeout(() => {
			const now = document.activeElement
			if (!now || now === document.body) anchor()?.focus({ preventScroll: true })
		})
	}

	const push = () => {
		pop?.()
		const element = input.element()
		const from = anchor() ?? element?.parentElement ?? undefined
		const escape = input.escape ? untrack(input.escape) : 'dismiss'
		layer = {
			el: element,
			parent: from ? findLayer(from) : undefined,
			replaces: input.replaces ? untrack(input.replaces) : true,
			contains: target => !!input.element()?.contains(target) || !!anchor()?.contains(target),
			active: () => untrack(input.open),
			exiting: () => untrack(input.exiting),
			onEscape:
				escape === 'pass'
					? undefined
					: event => {
							if (escape === 'native') return
							event.preventDefault()
							dismissKeepingFocus()
						},
			onCloseRequest: escape === 'dismiss' ? dismissKeepingFocus : undefined,
			onOutsidePress: input.outsidePress === false ? undefined : returnFocusAfterPress,
			onReplace: input.replaceable === false ? undefined : () => queueMicrotask(input.onDismiss),
			onParentClose: () => queueMicrotask(input.onDismiss),
		}
		const popLayer = pushLayer(layer)
		const stopToggle =
			input.syncNativeClose === false
				? () => {}
				: makeEventListener(element, 'toggle', event => {
						if ((event as ToggleEvent).newState === 'closed' && untrack(input.open)) dismissKeepingFocus()
					})
		pop = () => {
			stopToggle()
			popLayer()
		}
	}

	createEffect(
		() => (input.open() ? 'open' : input.present() ? 'exiting' : 'gone'),
		phase => {
			if (phase === 'open') return push()
			if (layer) closeDescendants(layer)
			refreshCloseWatcher()
			if (phase === 'gone') {
				pop?.()
				pop = undefined
				layer = undefined
			}
		},
	)
	onCleanup(() => pop?.())
}

export { createDismissLayer }
export type { DismissInput }
