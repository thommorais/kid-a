import { createEffect, type Accessor } from 'solid-js'
import { keybindings, type KeyBindingMap, type KeyBindingOptions } from '@journ/fitter-happier-dom/keybindings'

export function createKeybindings(
	bindings: KeyBindingMap | Accessor<KeyBindingMap>,
	target?: Window | HTMLElement | Accessor<Window | HTMLElement | undefined>,
	options: KeyBindingOptions = {},
) {
	createEffect(
		() => ({
			map: typeof bindings === 'function' ? bindings() : bindings,
			target: typeof target === 'function' ? target() : target,
			options: { event: options.event, capture: options.capture, timeout: options.timeout },
		}),
		current => keybindings(current.target ?? window, current.map, current.options),
	)
}
